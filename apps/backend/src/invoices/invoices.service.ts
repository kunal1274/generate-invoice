import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { GenerateInvoiceDto } from './dto/generate-invoice.dto';
import * as moment from 'moment-timezone';

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService) {}

  async create(createInvoiceDto: CreateInvoiceDto, userId: string) {
    const { lineItems, ...invoiceData } = createInvoiceDto;

    const invoice = await this.prisma.invoice.create({
      data: {
        ...invoiceData,
        generatedBy: userId,
        lineItems: {
          create: lineItems,
        },
      },
      include: {
        lineItems: true,
        customer: true,
        contract: true,
      },
    });

    await this.createAuditLog(invoice.id, userId, 'CREATE', 'Invoice created');

    return invoice;
  }

  async generateInvoice(generateDto: GenerateInvoiceDto, userId: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id: generateDto.contractId },
      include: { customer: true, template: true },
    });

    if (!contract) {
      throw new NotFoundException('Contract not found');
    }

    const billingPeriod = generateDto.billingPeriod || moment().tz('Asia/Kolkata').format('YYYY-MM');
    const templateId = generateDto.templateId ?? contract.templateId;
    
    const existingInvoice = await this.prisma.invoice.findFirst({
      where: {
        contractId: contract.id,
        billingPeriod,
      },
    });

    if (existingInvoice) {
      throw new BadRequestException('Invoice already exists for this period');
    }

    const lastInvoice = await this.prisma.invoice.findFirst({
      where: { contractId: contract.id },
      orderBy: { createdAt: 'desc' },
    });

    const invoiceDate = generateDto.invoiceDate
      ? moment.tz(generateDto.invoiceDate, 'YYYY-MM-DD', 'Asia/Kolkata').toDate()
      : moment().tz('Asia/Kolkata').toDate();

    const dueDate = generateDto.dueDate
      ? moment.tz(generateDto.dueDate, 'YYYY-MM-DD', 'Asia/Kolkata').toDate()
      : moment(invoiceDate).add(contract.customer.paymentTerms || 30, 'days').toDate();

    let invoiceNumber = generateDto.invoiceNumber;
    if (invoiceNumber) {
      const existingInvoiceNumber = await this.prisma.invoice.findUnique({
        where: { invoiceNumber },
        select: { id: true },
      });

      if (existingInvoiceNumber) {
        throw new BadRequestException('Invoice number already exists');
      }
    } else {
      const lastNumberMatch = lastInvoice?.invoiceNumber?.match(/(\d+)$/);
      const lastNumber = lastNumberMatch ? parseInt(lastNumberMatch[1], 10) : null;
      const nextNumber = typeof lastNumber === 'number' && !Number.isNaN(lastNumber)
        ? lastNumber + 1
        : contract.invoiceNumberStart;

      invoiceNumber = this.generateInvoiceNumber(contract.invoicePrefix, nextNumber);
    }

    let subtotal = 0;
    let taxAmount = 0;

    const lineItems = generateDto.lineItems.map((item, index) => {
      const amount = item.quantity * item.rate;
      const discountType = item.discountType || 'FLAT';
      const discountValue = item.discount ?? 0;
      const discountAmount = discountType === 'PERCENTAGE'
        ? (amount * discountValue) / 100
        : discountValue;
      const taxableAmount = amount - discountAmount;

      let cgst = 0, sgst = 0, igst = 0;
      let cgstRate = 0, sgstRate = 0, igstRate = 0;

      if (contract.taxProfile === 'GST') {
        const gstRate = item.gstRate || 18;
        if (contract.gstType === 'INTRA_STATE') {
          cgstRate = gstRate / 2;
          sgstRate = gstRate / 2;
          cgst = (taxableAmount * cgstRate) / 100;
          sgst = (taxableAmount * sgstRate) / 100;
        } else {
          igstRate = gstRate;
          igst = (taxableAmount * igstRate) / 100;
        }
      }

      const totalAmount = taxableAmount + cgst + sgst + igst;

      subtotal += taxableAmount;
      taxAmount += cgst + sgst + igst;

      return {
        description: item.description,
        hsnSac: item.hsnSac,
        quantity: item.quantity,
        rate: item.rate,
        amount,
        discount: discountAmount,
        discountType,
        taxableAmount,
        cgst,
        sgst,
        igst,
        cgstRate,
        sgstRate,
        igstRate,
        totalAmount,
        sortOrder: index,
        metadata: item.uom ? { uom: item.uom } : undefined,
      };
    });

    const totalAmount = subtotal + taxAmount;

    const invoice = await this.prisma.invoice.create({
      data: {
        invoiceNumber,
        customerId: contract.customerId,
        contractId: contract.id,
        templateId,
        status: 'DRAFT',
        invoiceDate,
        dueDate,
        billingPeriod,
        subtotal,
        taxAmount,
        totalAmount,
        currency: contract.currency,
        notes: generateDto.notes,
        termsConditions: generateDto.termsConditions,
        metadata: generateDto.metadata,
        generatedBy: userId,
        lineItems: {
          create: lineItems,
        },
      },
      include: {
        lineItems: true,
        customer: true,
        contract: true,
      },
    });

    await this.createAuditLog(invoice.id, userId, 'GENERATE', 'Invoice generated');

    return invoice;
  }

  async findAll(filters?: {
    customerId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const where: any = {};

    if (filters?.customerId) {
      where.customerId = filters.customerId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.startDate || filters?.endDate) {
      where.invoiceDate = {};
      if (filters.startDate) {
        where.invoiceDate.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.invoiceDate.lte = new Date(filters.endDate);
      }
    }

    return this.prisma.invoice.findMany({
      where,
      include: {
        customer: true,
        contract: true,
        _count: {
          select: { lineItems: true, payments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: true,
        contract: true,
        lineItems: {
          orderBy: { sortOrder: 'asc' },
        },
        payments: true,
        auditLogs: {
          include: { user: { select: { name: true, email: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  async approve(id: string, userId: string) {
    const invoice = await this.findOne(id);

    if (invoice.status !== 'DRAFT') {
      throw new BadRequestException('Only draft invoices can be approved');
    }

    const updated = await this.prisma.invoice.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedBy: userId,
        approvedAt: new Date(),
      },
      include: {
        customer: true,
        lineItems: true,
      },
    });

    await this.createAuditLog(id, userId, 'APPROVE', 'Invoice approved');

    return updated;
  }

  async send(id: string, userId: string) {
    const invoice = await this.findOne(id);

    if (invoice.status !== 'APPROVED') {
      throw new BadRequestException('Only approved invoices can be sent');
    }

    const updated = await this.prisma.invoice.update({
      where: { id },
      data: {
        status: 'SENT',
        sentAt: new Date(),
      },
    });

    await this.createAuditLog(id, userId, 'SEND', 'Invoice sent to customer');

    return updated;
  }

  async markPaid(id: string, userId: string, paymentData: any) {
    const invoice = await this.findOne(id);

    const [updated] = await this.prisma.$transaction([
      this.prisma.invoice.update({
        where: { id },
        data: {
          status: 'PAID',
          paidAt: new Date(),
        },
      }),
      this.prisma.payment.create({
        data: {
          invoiceId: id,
          amount: paymentData.amount || invoice.totalAmount,
          paymentDate: paymentData.paymentDate || new Date(),
          paymentMethod: paymentData.paymentMethod,
          referenceNumber: paymentData.referenceNumber,
          notes: paymentData.notes,
        },
      }),
    ]);

    await this.createAuditLog(id, userId, 'MARK_PAID', 'Invoice marked as paid');

    return updated;
  }

  async cancel(id: string, userId: string, reason: string) {
    const invoice = await this.findOne(id);

    if (invoice.status === 'PAID') {
      throw new BadRequestException('Paid invoices cannot be cancelled');
    }

    const updated = await this.prisma.invoice.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancellationNote: reason,
      },
    });

    await this.createAuditLog(id, userId, 'CANCEL', `Invoice cancelled: ${reason}`);

    return updated;
  }

  private generateInvoiceNumber(prefix: string, number: number): string {
    return `${prefix}${String(number).padStart(4, '0')}`;
  }

  private async createAuditLog(invoiceId: string, userId: string, action: string, notes: string) {
    await this.prisma.auditLog.create({
      data: {
        userId,
        invoiceId,
        action,
        entityType: 'INVOICE',
        entityId: invoiceId,
        changes: { notes },
      },
    });
  }
}
