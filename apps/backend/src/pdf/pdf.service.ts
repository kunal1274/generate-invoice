import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as PDFDocument from 'pdfkit';
import * as ExcelJS from 'exceljs';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PdfService {
  constructor(private prisma: PrismaService) {}

  private toNumber(value: any): number {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return value;
    if (typeof value?.toNumber === 'function') return value.toNumber();
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  private formatDateDDMMYYYY(date: Date): string {
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = String(date.getFullYear());
    return `${dd}/${mm}/${yyyy}`;
  }

  private amountInWordsINR(amount: number): string {
    const ones = [
      '',
      'One',
      'Two',
      'Three',
      'Four',
      'Five',
      'Six',
      'Seven',
      'Eight',
      'Nine',
      'Ten',
      'Eleven',
      'Twelve',
      'Thirteen',
      'Fourteen',
      'Fifteen',
      'Sixteen',
      'Seventeen',
      'Eighteen',
      'Nineteen',
    ];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function twoDigits(n: number) {
      if (n < 20) return ones[n];
      const t = Math.floor(n / 10);
      const o = n % 10;
      return `${tens[t]}${o ? ' ' + ones[o] : ''}`.trim();
    }

    function threeDigits(n: number) {
      const h = Math.floor(n / 100);
      const r = n % 100;
      const head = h ? `${ones[h]} Hundred` : '';
      const tail = r ? twoDigits(r) : '';
      return `${head}${head && tail ? ' ' : ''}${tail}`.trim();
    }

    const rupees = Math.round(amount);
    if (rupees === 0) return 'Zero Rupees';

    const crore = Math.floor(rupees / 10000000);
    const lakh = Math.floor((rupees % 10000000) / 100000);
    const thousand = Math.floor((rupees % 100000) / 1000);
    const rest = rupees % 1000;

    const parts: string[] = [];
    if (crore) parts.push(`${threeDigits(crore)} Crore`);
    if (lakh) parts.push(`${threeDigits(lakh)} Lakh`);
    if (thousand) parts.push(`${threeDigits(thousand)} Thousand`);
    if (rest) parts.push(threeDigits(rest));

    return `${parts.join(' ')} Rupees`;
  }

  private shiftCellAddress(addr: string, shiftRows: number): string {
    const m = addr.match(/^([A-Z]+)(\d+)$/);
    if (!m) return addr;
    const col = m[1];
    const row = parseInt(m[2], 10);
    return `${col}${row + shiftRows}`;
  }

  private copyRowStyle(ws: ExcelJS.Worksheet, fromRowNumber: number, toRowNumber: number, colStart = 1, colEnd = 12) {
    const fromRow = ws.getRow(fromRowNumber);
    const toRow = ws.getRow(toRowNumber);
    toRow.height = fromRow.height;

    for (let c = colStart; c <= colEnd; c++) {
      const fromCell = fromRow.getCell(c);
      const toCell = toRow.getCell(c);
      toCell.style = { ...fromCell.style };
      toCell.numFmt = fromCell.numFmt;
      toCell.alignment = fromCell.alignment;
      toCell.font = fromCell.font;
      toCell.border = fromCell.border;
      toCell.fill = fromCell.fill;
    }
  }

  async generateInvoiceXlsx(invoiceId: string): Promise<{ buffer: Buffer; fileName: string }> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        customer: true,
        lineItems: { orderBy: { sortOrder: 'asc' } },
        contract: true,
        template: true,
      },
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const mappingRules = (invoice.template?.mappingRules as any) || {};
    const templateFile = mappingRules.templateFile as string | undefined;
    if (!templateFile) {
      throw new Error('No XLSX template configured for this invoice');
    }

    const candidatePaths = path.isAbsolute(templateFile)
      ? [templateFile]
      : [
          path.resolve(process.cwd(), templateFile),
          path.resolve(process.cwd(), '..', templateFile),
          path.resolve(process.cwd(), '..', '..', templateFile),
        ];

    const templatePath = candidatePaths.find((p) => fs.existsSync(p));
    if (!templatePath) {
      throw new Error(`XLSX template file not found. Tried: ${candidatePaths.join(', ')}`);
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(templatePath);
    const ws = workbook.worksheets[0];
    if (!ws) {
      throw new Error('Template workbook has no worksheets');
    }

    const md: any = (invoice.metadata as any) || {};

    const setText = (addr: string, value?: string) => {
      if (value === undefined || value === null || value === '') return;
      ws.getCell(addr).value = value;
    };

    const setValue = (addr: string, value: any) => {
      if (value === undefined || value === null || value === '') return;
      ws.getCell(addr).value = value;
    };

    setText('G2', invoice.invoiceNumber);
    setText('G3', md.refVoucherNo);
    setText('G4', md.refPoNo);
    setValue('G5', invoice.invoiceDate);
    setText('G6', md.paymentTerms ?? `Net ${invoice.customer.paymentTerms || 30} days`);
    setText('G7', md.servicePeriod);
    setText('G8', md.salesOrderNo);
    setText('G9', md.internalNum);
    setText('C11', md.placeOfSupply ? `Place of Supply : ${md.placeOfSupply}` : undefined);

    setText('C3', md.billToName ?? invoice.customer.legalName);
    setText('C4', md.billToAddressLine1);
    setText('C5', md.billToAddressLine2);
    setText('C6', md.billToAddressLine3);
    setText('C7', md.billToAddressLine4);
    if (md.billToGstin) setText('C8', `GSTIN/UIN : ${md.billToGstin}`);
    if (md.billToCin) setText('C9', `CIN : ${md.billToCin}`);

    if (md.sellerGstin) setText('B8', `GST : ${md.sellerGstin}`);
    if (md.sellerEmail) setText('B9', md.sellerEmail);

    const startRow = Number(mappingRules.lineItemsStartRow || 15);
    const taxTemplateRow = Number(mappingRules.taxRow || startRow + 1);
    const currency = invoice.currency || 'INR';
    const gstType = (invoice.contract as any)?.gstType || md.gstType || 'INTER_STATE';

    const serviceItems = invoice.lineItems || [];

    const subtotal = this.toNumber(invoice.subtotal);
    const taxAmount = this.toNumber(invoice.taxAmount);
    const total = this.toNumber(invoice.totalAmount);

    const gstRate = subtotal > 0 ? Math.round((taxAmount / subtotal) * 10000) / 100 : 0;

    const serviceRowsToInsert = Math.max(0, serviceItems.length - 1);
    if (serviceRowsToInsert > 0) {
      for (let i = 0; i < serviceRowsToInsert; i++) {
        ws.spliceRows(taxTemplateRow, 0, []);
        this.copyRowStyle(ws, startRow, taxTemplateRow, 1, 12);
        try {
          ws.mergeCells(`B${taxTemplateRow}:C${taxTemplateRow}`);
        } catch {}
      }
    }

    const rowsShift = serviceRowsToInsert;
    const taxRow = taxTemplateRow + rowsShift;
    const wordsCell = this.shiftCellAddress(String(mappingRules.amountWordsCell || 'G20'), rowsShift);
    const paymentDueCell = this.shiftCellAddress(String(mappingRules.paymentDueCell || 'B20'), rowsShift);
    const totalCell = this.shiftCellAddress(String(mappingRules.totalAmountCell || 'I19'), rowsShift);

    setText(paymentDueCell, `PAYMENT DUE BY: ${this.formatDateDDMMYYYY(invoice.dueDate)}`);

    serviceItems.forEach((it: any, idx: number) => {
      const row = startRow + idx;
      try {
        ws.mergeCells(`B${row}:C${row}`);
      } catch {}

      ws.getCell(`A${row}`).value = idx + 1;
      ws.getCell(`B${row}`).value = it.description;
      if (it.hsnSac) ws.getCell(`D${row}`).value = it.hsnSac;

      ws.getCell(`E${row}`).value = this.toNumber(it.quantity);

      const uom = (it.metadata as any)?.uom || md.defaultUom || 'Month';
      ws.getCell(`F${row}`).value = uom;

      ws.getCell(`G${row}`).value = this.toNumber(it.rate);
      ws.getCell(`H${row}`).value = currency;
      ws.getCell(`I${row}`).value = this.toNumber(it.taxableAmount ?? it.amount);
    });

    const taxableBase = subtotal;

    if (gstType === 'INTRA_STATE') {
      const halfRate = gstRate / 2;
      const halfTax = taxAmount / 2;

      const row1 = taxRow;
      const row2 = taxRow + 1;

      ws.spliceRows(row2, 0, []);
      this.copyRowStyle(ws, row1, row2, 1, 12);
      try { ws.mergeCells(`B${row1}:C${row1}`); } catch {}
      try { ws.mergeCells(`B${row2}:C${row2}`); } catch {}

      ws.getCell(`A${row1}`).value = serviceItems.length + 1;
      ws.getCell(`B${row1}`).value = `ADD CGST ( ${halfRate}% on Taxable Value )`;
      ws.getCell(`E${row1}`).value = halfRate;
      ws.getCell(`F${row1}`).value = '%';
      ws.getCell(`G${row1}`).value = taxableBase;
      ws.getCell(`H${row1}`).value = currency;
      ws.getCell(`I${row1}`).value = halfTax;

      ws.getCell(`A${row2}`).value = serviceItems.length + 2;
      ws.getCell(`B${row2}`).value = `ADD SGST ( ${halfRate}% on Taxable Value )`;
      ws.getCell(`E${row2}`).value = halfRate;
      ws.getCell(`F${row2}`).value = '%';
      ws.getCell(`G${row2}`).value = taxableBase;
      ws.getCell(`H${row2}`).value = currency;
      ws.getCell(`I${row2}`).value = halfTax;
    } else {
      const row = taxRow;
      try { ws.mergeCells(`B${row}:C${row}`); } catch {}

      ws.getCell(`A${row}`).value = serviceItems.length + 1;
      ws.getCell(`B${row}`).value = `ADD IGST ( ${gstRate}% on Taxable Value )`;
      ws.getCell(`E${row}`).value = gstRate;
      ws.getCell(`F${row}`).value = '%';
      ws.getCell(`G${row}`).value = taxableBase;
      ws.getCell(`H${row}`).value = currency;
      ws.getCell(`I${row}`).value = taxAmount;
    }

    ws.getCell(totalCell).value = total;
    ws.getCell(wordsCell).value = `${this.amountInWordsINR(total)} Only`;

    const buffer = (await workbook.xlsx.writeBuffer()) as Buffer;
    const fileName = `invoice-${invoice.invoiceNumber}.xlsx`;

    return { buffer, fileName };
  }

  async getInvoiceJson(invoiceId: string): Promise<any> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        customer: true,
        lineItems: { orderBy: { sortOrder: 'asc' } },
        contract: true,
        template: true,
        payments: true,
        auditLogs: { orderBy: { timestamp: 'desc' } },
      },
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    return {
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      status: invoice.status,
      invoiceDate: invoice.invoiceDate,
      dueDate: invoice.dueDate,
      billingPeriod: invoice.billingPeriod,
      currency: invoice.currency,
      subtotal: this.toNumber(invoice.subtotal),
      taxAmount: this.toNumber(invoice.taxAmount),
      totalAmount: this.toNumber(invoice.totalAmount),
      paidAmount: this.toNumber(invoice.paidAmount),
      balanceAmount: this.toNumber(invoice.balanceAmount),
      notes: invoice.notes,
      termsConditions: invoice.termsConditions,
      metadata: invoice.metadata,
      customer: {
        id: invoice.customer.id,
        legalName: invoice.customer.legalName,
        displayName: invoice.customer.displayName,
        gstin: invoice.customer.gstin,
        pan: invoice.customer.pan,
        billingAddress: invoice.customer.billingAddress,
        shippingAddress: invoice.customer.shippingAddress,
        email: invoice.customer.email,
        phone: invoice.customer.phone,
        contactPerson: invoice.customer.contactPerson,
      },
      contract: invoice.contract ? {
        id: invoice.contract.id,
        billingFrequency: invoice.contract.billingFrequency,
        invoicePrefix: invoice.contract.invoicePrefix,
        currency: invoice.contract.currency,
        taxProfile: invoice.contract.taxProfile,
        gstType: invoice.contract.gstType,
      } : null,
      template: invoice.template ? {
        id: invoice.template.id,
        name: invoice.template.name,
        templateType: invoice.template.templateType,
      } : null,
      lineItems: invoice.lineItems.map((item) => ({
        id: item.id,
        description: item.description,
        hsnSac: item.hsnSac,
        quantity: this.toNumber(item.quantity),
        rate: this.toNumber(item.rate),
        amount: this.toNumber(item.amount),
        discount: this.toNumber(item.discount),
        discountType: item.discountType,
        taxableAmount: this.toNumber(item.taxableAmount),
        cgst: this.toNumber(item.cgst),
        sgst: this.toNumber(item.sgst),
        igst: this.toNumber(item.igst),
        cgstRate: this.toNumber(item.cgstRate),
        sgstRate: this.toNumber(item.sgstRate),
        igstRate: this.toNumber(item.igstRate),
        totalAmount: this.toNumber(item.totalAmount),
        sortOrder: item.sortOrder,
        metadata: item.metadata,
      })),
      payments: invoice.payments?.map((p) => ({
        id: p.id,
        amount: this.toNumber(p.amount),
        paymentDate: p.paymentDate,
        paymentMethod: p.paymentMethod,
        referenceNumber: p.referenceNumber,
        notes: p.notes,
      })) || [],
      auditLogs: invoice.auditLogs?.map((log) => ({
        id: log.id,
        action: log.action,
        timestamp: log.timestamp,
        userId: log.userId,
        changes: log.changes,
      })) || [],
      createdAt: invoice.createdAt,
      updatedAt: invoice.updatedAt,
    };
  }

  async generateInvoiceMhtml(invoiceId: string): Promise<{ content: string; fileName: string }> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        customer: true,
        lineItems: { orderBy: { sortOrder: 'asc' } },
        contract: true,
      },
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const md: any = (invoice.metadata as any) || {};
    const gstType = (invoice.contract as any)?.gstType || md.gstType || 'INTER_STATE';

    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice ${invoice.invoiceNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    .invoice-header { text-align: center; margin-bottom: 20px; }
    .invoice-header h1 { margin: 0; color: #333; }
    .info-section { margin: 20px 0; }
    .info-row { display: flex; justify-content: space-between; margin: 5px 0; }
    .label { font-weight: bold; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f2f2f2; }
    .text-right { text-align: right; }
    .totals { margin-top: 20px; }
    .totals-row { display: flex; justify-content: flex-end; margin: 5px 0; }
    .totals-label { width: 150px; text-align: right; padding-right: 20px; font-weight: bold; }
    .totals-value { width: 150px; text-align: right; }
    .grand-total { font-size: 1.2em; font-weight: bold; }
  </style>
</head>
<body>
  <div class="invoice-header">
    <h1>TAX INVOICE</h1>
    <p>Invoice Number: ${invoice.invoiceNumber}</p>
  </div>

  <div class="info-section">
    <div class="info-row"><span class="label">Invoice Date:</span> <span>${this.formatDateDDMMYYYY(new Date(invoice.invoiceDate))}</span></div>
    <div class="info-row"><span class="label">Due Date:</span> <span>${this.formatDateDDMMYYYY(new Date(invoice.dueDate))}</span></div>
    <div class="info-row"><span class="label">Billing Period:</span> <span>${invoice.billingPeriod}</span></div>
    ${md.servicePeriod ? `<div class="info-row"><span class="label">Service Period:</span> <span>${md.servicePeriod}</span></div>` : ''}
    ${md.refVoucherNo ? `<div class="info-row"><span class="label">Ref. Voucher No:</span> <span>${md.refVoucherNo}</span></div>` : ''}
    ${md.refPoNo ? `<div class="info-row"><span class="label">Ref. PO No:</span> <span>${md.refPoNo}</span></div>` : ''}
    ${md.salesOrderNo ? `<div class="info-row"><span class="label">Sales Order No:</span> <span>${md.salesOrderNo}</span></div>` : ''}
  </div>

  <div class="info-section">
    <h3>Bill To:</h3>
    <p><strong>${md.billToName || invoice.customer.legalName}</strong></p>
    ${md.billToAddressLine1 ? `<p>${md.billToAddressLine1}</p>` : ''}
    ${md.billToAddressLine2 ? `<p>${md.billToAddressLine2}</p>` : ''}
    ${md.billToAddressLine3 ? `<p>${md.billToAddressLine3}</p>` : ''}
    ${md.billToAddressLine4 ? `<p>${md.billToAddressLine4}</p>` : ''}
    ${md.billToGstin ? `<p>GSTIN: ${md.billToGstin}</p>` : invoice.customer.gstin ? `<p>GSTIN: ${invoice.customer.gstin}</p>` : ''}
    ${md.billToCin ? `<p>CIN: ${md.billToCin}</p>` : ''}
  </div>

  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Description</th>
        <th>HSN/SAC</th>
        <th class="text-right">Qty</th>
        <th>UOM</th>
        <th class="text-right">Rate</th>
        <th class="text-right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${invoice.lineItems.map((item, idx) => {
        const uom = (item.metadata as any)?.uom || md.defaultUom || 'Month';
        return `<tr>
          <td>${idx + 1}</td>
          <td>${item.description}</td>
          <td>${item.hsnSac || ''}</td>
          <td class="text-right">${this.toNumber(item.quantity)}</td>
          <td>${uom}</td>
          <td class="text-right">${invoice.currency} ${this.toNumber(item.rate).toFixed(2)}</td>
          <td class="text-right">${invoice.currency} ${this.toNumber(item.taxableAmount || item.amount).toFixed(2)}</td>
        </tr>`;
      }).join('')}
      <tr>
        <td>${invoice.lineItems.length + 1}</td>
        <td colspan="6">ADD ${gstType === 'INTRA_STATE' ? 'CGST + SGST' : 'IGST'} (${this.toNumber(invoice.subtotal) > 0 ? Math.round((this.toNumber(invoice.taxAmount) / this.toNumber(invoice.subtotal)) * 10000) / 100 : 0}% on Taxable Value)</td>
      </tr>
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row">
      <div class="totals-label">Subtotal:</div>
      <div class="totals-value">${invoice.currency} ${this.toNumber(invoice.subtotal).toFixed(2)}</div>
    </div>
    <div class="totals-row">
      <div class="totals-label">Tax Amount:</div>
      <div class="totals-value">${invoice.currency} ${this.toNumber(invoice.taxAmount).toFixed(2)}</div>
    </div>
    <div class="totals-row grand-total">
      <div class="totals-label">Total Amount:</div>
      <div class="totals-value">${invoice.currency} ${this.toNumber(invoice.totalAmount).toFixed(2)}</div>
    </div>
    <div class="totals-row">
      <div class="totals-label">Amount in Words:</div>
      <div class="totals-value">${this.amountInWordsINR(this.toNumber(invoice.totalAmount))} Only</div>
    </div>
  </div>

  ${invoice.notes ? `<div class="info-section"><h3>Notes:</h3><p>${invoice.notes}</p></div>` : ''}
  ${invoice.termsConditions ? `<div class="info-section"><h3>Terms & Conditions:</h3><p>${invoice.termsConditions}</p></div>` : ''}
</body>
</html>`;

    const boundary = '----=_NextPart_' + Date.now();
    const mhtmlContent = `MIME-Version: 1.0
Content-Type: multipart/related; boundary="${boundary}"

--${boundary}
Content-Type: text/html; charset="UTF-8"
Content-Transfer-Encoding: quoted-printable
Content-Location: invoice.html

${htmlContent}

--${boundary}--`;

    const fileName = `invoice-${invoice.invoiceNumber}.mhtml`;
    return { content: mhtmlContent, fileName };
  }

  async generateInvoicePdfFromXlsx(invoiceId: string): Promise<string> {
    const { buffer, fileName } = await this.generateInvoiceXlsx(invoiceId);

    const uploadsDir = path.join(process.cwd(), 'uploads', 'invoices');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const xlsxPath = path.join(uploadsDir, fileName);
    const pdfPath = path.join(uploadsDir, fileName.replace('.xlsx', '.pdf'));

    fs.writeFileSync(xlsxPath, buffer);

    return new Promise((resolve, reject) => {
      const { exec } = require('child_process');
      const command = `libreoffice --headless --convert-to pdf --outdir "${uploadsDir}" "${xlsxPath}"`;

      exec(command, (error: any, stdout: any, stderr: any) => {
        if (error) {
          console.error('LibreOffice conversion error:', error);
          console.error('stderr:', stderr);
          reject(new Error('PDF conversion failed. Ensure LibreOffice is installed and available in PATH.'));
          return;
        }

        if (fs.existsSync(pdfPath)) {
          resolve(pdfPath);
        } else {
          reject(new Error('PDF file was not created'));
        }
      });
    });
  }

  async generateInvoicePDF(invoiceId: string): Promise<string> {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id: invoiceId },
      include: {
        customer: true,
        lineItems: { orderBy: { sortOrder: 'asc' } },
        contract: true,
      },
    });

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    const uploadsDir = path.join(process.cwd(), 'uploads', 'invoices');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const filename = `invoice-${invoice.invoiceNumber}.pdf`;
    const filepath = path.join(uploadsDir, filename);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(filepath);

      doc.pipe(stream);

      doc.fontSize(20).text('TAX INVOICE', { align: 'center' });
      doc.moveDown();

      doc.fontSize(12).text(`Invoice Number: ${invoice.invoiceNumber}`);
      doc.text(`Invoice Date: ${new Date(invoice.invoiceDate).toLocaleDateString('en-IN')}`);
      doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString('en-IN')}`);
      doc.text(`Billing Period: ${invoice.billingPeriod}`);
      doc.moveDown();

      doc.fontSize(14).text('Bill To:', { underline: true });
      doc.fontSize(10).text(invoice.customer.legalName);
      if (invoice.customer.gstin) {
        doc.text(`GSTIN: ${invoice.customer.gstin}`);
      }
      const billingAddr = invoice.customer.billingAddress as any;
      doc.text(`${billingAddr.line1}${billingAddr.line2 ? ', ' + billingAddr.line2 : ''}`);
      doc.text(`${billingAddr.city}, ${billingAddr.state} - ${billingAddr.pincode}`);
      doc.moveDown();

      const tableTop = doc.y;
      const itemX = 50;
      const qtyX = 250;
      const rateX = 300;
      const amountX = 350;
      const taxX = 420;
      const totalX = 480;

      doc.fontSize(10).text('Description', itemX, tableTop);
      doc.text('Qty', qtyX, tableTop);
      doc.text('Rate', rateX, tableTop);
      doc.text('Amount', amountX, tableTop);
      doc.text('Tax', taxX, tableTop);
      doc.text('Total', totalX, tableTop);

      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

      let y = tableTop + 25;
      invoice.lineItems.forEach((item) => {
        doc.fontSize(9);
        doc.text(item.description, itemX, y, { width: 180 });
        doc.text(item.quantity.toString(), qtyX, y);
        doc.text(`₹${item.rate.toFixed(2)}`, rateX, y);
        doc.text(`₹${item.taxableAmount.toFixed(2)}`, amountX, y);
        
        const tax = (Number(item.cgst) || 0) + (Number(item.sgst) || 0) + (Number(item.igst) || 0);
        doc.text(`₹${tax.toFixed(2)}`, taxX, y);
        doc.text(`₹${item.totalAmount.toFixed(2)}`, totalX, y);
        
        y += 30;
      });

      doc.moveTo(50, y).lineTo(550, y).stroke();
      y += 10;

      doc.fontSize(10);
      doc.text('Subtotal:', 400, y);
      doc.text(`₹${invoice.subtotal.toFixed(2)}`, totalX, y);
      y += 20;

      doc.text('Tax Amount:', 400, y);
      doc.text(`₹${invoice.taxAmount.toFixed(2)}`, totalX, y);
      y += 20;

      doc.fontSize(12).text('Total Amount:', 400, y, { bold: true });
      doc.text(`₹${invoice.totalAmount.toFixed(2)}`, totalX, y);

      doc.moveDown(3);
      doc.fontSize(10).text('Terms & Conditions:', { underline: true });
      doc.fontSize(9).text('Payment is due within the specified due date.');
      doc.text('Please make payment to the account details provided.');

      doc.end();

      stream.on('finish', () => {
        this.prisma.invoice.update({
          where: { id: invoiceId },
          data: { pdfPath: filepath },
        }).then(() => resolve(filepath));
      });

      stream.on('error', reject);
    });
  }
}
