import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create Users
  console.log('Creating users...');
  const adminPassword = await bcrypt.hash('admin123', 10);
  const accountsPassword = await bcrypt.hash('accounts123', 10);
  const viewerPassword = await bcrypt.hash('viewer123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@invoice.com' },
    update: {},
    create: {
      email: 'admin@invoice.com',
      password: adminPassword,
      name: 'Admin User',
      role: 'ADMIN',
      isActive: true,
    },
  });

  const accounts = await prisma.user.upsert({
    where: { email: 'accounts@invoice.com' },
    update: {},
    create: {
      email: 'accounts@invoice.com',
      password: accountsPassword,
      name: 'Accounts User',
      role: 'ACCOUNTS',
      isActive: true,
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@invoice.com' },
    update: {},
    create: {
      email: 'viewer@invoice.com',
      password: viewerPassword,
      name: 'Viewer User',
      role: 'VIEWER',
      isActive: true,
    },
  });

  console.log('✅ Users created');

  const upsertTemplateByName = async (data: any) => {
    const existing = await prisma.invoiceTemplate.findFirst({ where: { name: data.name } });
    if (existing) {
      return prisma.invoiceTemplate.update({ where: { id: existing.id }, data });
    }
    return prisma.invoiceTemplate.create({ data });
  };

  const templates = await Promise.all([
    upsertTemplateByName({
      name: 'Hyundai AutoEver (Excel Template)',
      description: 'Pixel-perfect template based on provided XLSX',
      templateType: 'SERVICE',
      headerConfig: {},
      lineItemRules: {},
      taxRules: {},
      footerConfig: {},
      mappingRules: {
        templateFile: '83. HSPI_GEN_Oct2025_RX.2024-25_Oct_Inv001_SO025.xlsx',
        lineItemsStartRow: 15,
        taxRow: 16,
        totalsRow: 19,
        amountWordsCell: 'G20',
        paymentDueCell: 'B20',
        totalAmountCell: 'I19',
      },
      isDefault: false,
    }),
    upsertTemplateByName({
      name: 'Hyundai Steel Pipe India (Excel Template)',
      description: 'Pixel-perfect template based on provided XLSX',
      templateType: 'SERVICE',
      headerConfig: {},
      lineItemRules: {},
      taxRules: {},
      footerConfig: {},
      mappingRules: {
        templateFile: '84. HSPI_GST_Oct2025_RX.2024-25_Oct_Inv002_SO026.xlsx',
        lineItemsStartRow: 15,
        taxRow: 16,
        totalsRow: 19,
        amountWordsCell: 'G20',
        paymentDueCell: 'B20',
        totalAmountCell: 'I19',
      },
      isDefault: false,
    }),
    upsertTemplateByName({
      name: 'PureEco (Excel Template)',
      description: 'Pixel-perfect template based on provided XLSX',
      templateType: 'SERVICE',
      headerConfig: {},
      lineItemRules: {},
      taxRules: {},
      footerConfig: {},
      mappingRules: {
        templateFile: '85. Purecosoft_Canon_AugSep2025_RX.2024-25_Oct_Inv003_SO027.xlsx',
        lineItemsStartRow: 15,
        taxRow: 16,
        totalsRow: 19,
        amountWordsCell: 'G20',
        paymentDueCell: 'B20',
        totalAmountCell: 'I19',
      },
      isDefault: false,
    }),
  ]);

  // Create Customers
  console.log('Creating customers...');
  const customer1 = await prisma.customer.upsert({
    where: { gstin: '33AAFCA8177N1Z7' },
    update: {
      legalName: 'Hyundai Autoever India Private Limited',
      displayName: 'Hyundai AutoEver',
      billingAddress: {
        line1: 'Plot No : 2 C (S P), "Ocean Square"',
        line2: 'Thiru -Vi-Ka Industrial Estate',
        city: 'Guindy',
        state: 'Tamilnadu',
        pincode: '600032',
        country: 'India',
      },
      email: ['billing@hyundai-autoever.com'],
      paymentTerms: 45,
      isActive: true,
    },
    create: {
      legalName: 'Hyundai Autoever India Private Limited',
      displayName: 'Hyundai AutoEver',
      gstin: '33AAFCA8177N1Z7',
      billingAddress: {
        line1: 'Plot No : 2 C (S P), "Ocean Square"',
        line2: 'Thiru -Vi-Ka Industrial Estate',
        city: 'Guindy',
        state: 'Tamilnadu',
        pincode: '600032',
        country: 'India',
      },
      email: ['billing@hyundai-autoever.com'],
      paymentTerms: 45,
      isActive: true,
    },
  });

  const customer2 = await prisma.customer.upsert({
    where: { gstin: '33AAJCA6139N1ZD' },
    update: {
      legalName: 'Hyundai Steel Pipe India Private Limited',
      displayName: 'Hyundai Steel Pipe India',
      billingAddress: {
        line1: 'No.49,Sengadu Village,Sriperumbudur',
        line2: 'Manavala Nagar via Kancheepuram District',
        city: 'Sriperumbudur',
        state: 'Tamilnadu',
        pincode: '602002',
        country: 'India',
      },
      email: ['billing@hyundai-steelpipe.com'],
      paymentTerms: 45,
      isActive: true,
    },
    create: {
      legalName: 'Hyundai Steel Pipe India Private Limited',
      displayName: 'Hyundai Steel Pipe India',
      gstin: '33AAJCA6139N1ZD',
      billingAddress: {
        line1: 'No.49,Sengadu Village,Sriperumbudur',
        line2: 'Manavala Nagar via Kancheepuram District',
        city: 'Sriperumbudur',
        state: 'Tamilnadu',
        pincode: '602002',
        country: 'India',
      },
      email: ['billing@hyundai-steelpipe.com'],
      paymentTerms: 45,
      isActive: true,
    },
  });

  const customer3 = await prisma.customer.upsert({
    where: { gstin: '27BGPPJ4822D1ZE' },
    update: {
      legalName: 'PureEco Tech Solution',
      displayName: 'PureEco',
      billingAddress: {
        line1: '3rd Floor, Above Yamaha Showroom,',
        line2: 'Hinjewadi IT Park Road, Near Pandit Petrol Pump',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411033',
        country: 'India',
      },
      email: ['finance@pureeco.com'],
      paymentTerms: 15,
      isActive: true,
    },
    create: {
      legalName: 'PureEco Tech Solution',
      displayName: 'PureEco',
      gstin: '27BGPPJ4822D1ZE',
      billingAddress: {
        line1: '3rd Floor, Above Yamaha Showroom,',
        line2: 'Hinjewadi IT Park Road, Near Pandit Petrol Pump',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411033',
        country: 'India',
      },
      email: ['finance@pureeco.com'],
      paymentTerms: 15,
      isActive: true,
    },
  });

  console.log('✅ Customers created');

  // Create Contracts
  console.log('Creating contracts...');
  const contract1 = await prisma.contract.create({
    data: {
      customerId: customer1.id,
      billingFrequency: 'MONTHLY',
      startDate: new Date('2024-01-01'),
      autoGenerate: true,
      invoicePrefix: 'RX/',
      invoiceNumberStart: 1,
      currency: 'INR',
      taxProfile: 'GST',
      gstType: 'INTER_STATE',
      templateId: templates[0].id,
      isActive: true,
    },
  });

  const contract2 = await prisma.contract.create({
    data: {
      customerId: customer2.id,
      billingFrequency: 'MONTHLY',
      startDate: new Date('2024-01-01'),
      autoGenerate: true,
      invoicePrefix: 'RX/',
      invoiceNumberStart: 1,
      currency: 'INR',
      taxProfile: 'GST',
      gstType: 'INTER_STATE',
      templateId: templates[1].id,
      isActive: true,
    },
  });

  const contract3 = await prisma.contract.create({
    data: {
      customerId: customer3.id,
      billingFrequency: 'MONTHLY',
      startDate: new Date('2024-01-01'),
      autoGenerate: true,
      invoicePrefix: 'RX/',
      invoiceNumberStart: 1,
      currency: 'INR',
      taxProfile: 'GST',
      gstType: 'INTER_STATE',
      templateId: templates[2].id,
      isActive: true,
    },
  });

  console.log('✅ Contracts created');

  // Create Sample Invoice
  console.log('Creating sample invoice...');
  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber: 'RX/24-25/Oct/I01',
      customerId: customer1.id,
      contractId: contract1.id,
      templateId: templates[0].id,
      status: 'DRAFT',
      invoiceDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      billingPeriod: '2024-12',
      subtotal: 100000,
      taxAmount: 18000,
      totalAmount: 118000,
      currency: 'INR',
      notes: 'Monthly service charges for December 2024',
      termsConditions: 'Payment due within 30 days',
      metadata: {
        sellerGstin: '07AAICR8091F1Z2',
        sellerEmail: 'team@ratxen.com',
        refVoucherNo: 'HSPI/H/003/25-26',
        refPoNo: 'PO/242511707',
        salesOrderNo: 'RX/2024-25/Oct/SO-025',
        internalNum: 'RX/24-25/Oct/INV-001/SO-025',
        servicePeriod: '01/10/2025-31/10/2025',
        placeOfSupply: 'Tamilnadu',
        billToGstin: '33AAFCA8177N1Z7',
        billToCin: 'U72300TN2006PTC060752',
      },
      generatedBy: admin.id,
      lineItems: {
        create: [
          {
            description: 'Software Development Services',
            hsnSac: '998314',
            quantity: 1,
            rate: 100000,
            amount: 100000,
            discount: 0,
            discountType: 'FLAT',
            taxableAmount: 100000,
            cgst: 9000,
            sgst: 9000,
            cgstRate: 9,
            sgstRate: 9,
            totalAmount: 118000,
            sortOrder: 0,
          },
        ],
      },
    },
  });

  console.log('✅ Sample invoice created');

  // Create Excel Mapping
  console.log('Creating Excel mapping...');
  await prisma.excelMapping.create({
    data: {
      name: 'Standard Invoice Mapping',
      description: 'Standard mapping for invoice line items from Excel',
      mappingConfig: {
        description: 'Description',
        hsnSac: 'HSN/SAC',
        quantity: 'Quantity',
        rate: 'Rate',
        discount: 'Discount',
        gstRate: 'GST %',
      },
      isActive: true,
    },
  });

  console.log('✅ Excel mapping created');

  console.log('');
  console.log('🎉 Database seeding completed successfully!');
  console.log('');
  console.log('📝 Login Credentials:');
  console.log('-----------------------------------');
  console.log('Admin:');
  console.log('  Email: admin@invoice.com');
  console.log('  Password: admin123');
  console.log('');
  console.log('Accounts:');
  console.log('  Email: accounts@invoice.com');
  console.log('  Password: accounts123');
  console.log('');
  console.log('Viewer:');
  console.log('  Email: viewer@invoice.com');
  console.log('  Password: viewer123');
  console.log('-----------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
