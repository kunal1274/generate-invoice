# 🚀 Production-Ready Invoice Generation System

**Complete, configurable monthly invoice generation software built with Next.js, NestJS, PostgreSQL, and Docker.**

## 📋 Overview

This is a **production-grade, end-to-end invoice generation system** designed for fast, automated monthly invoicing with GST compliance for Indian businesses.

### Key Highlights
- ⚡ **1-2 Click Invoice Generation** - Fastest invoice raising workflow
- 🔄 **Automated Monthly Generation** - CRON-based auto-generation
- 📊 **Excel Import** - Map Excel columns to invoice fields
- 📄 **GST-Compliant PDFs** - Professional invoice generation
- 🎯 **Config-Driven** - Template-based invoice customization
- 🔐 **Role-Based Access** - Admin, Accounts, Viewer roles
- 🐳 **Docker Ready** - Complete containerization

---

## 🏗️ Architecture

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   Next.js 14    │ ───▶ │   NestJS API    │ ───▶ │   PostgreSQL    │
│   (Frontend)    │      │   (Backend)     │      │   (Database)    │
└─────────────────┘      └─────────────────┘      └─────────────────┘
        │                         │                         │
        │                         │                         │
    Tailwind CSS            Prisma ORM              Docker Container
    React Components        JWT Auth                 
    Server Actions          CRON Jobs
```

---

## 🎯 Core Features

### 1. Customer & Contract Management
- Complete customer master with GSTIN, PAN, addresses
- Contract/subscription setup with billing frequency
- Auto-generate invoice configuration
- Tax profile management (GST/Non-GST, Intra/Inter-state)

### 2. Configurable Invoice Templates
- JSON-based template configuration
- Multiple invoice formats (Service, Product, Mixed)
- Excel column → Database field mapping
- Reusable mapping configurations

### 3. Smart Line Items Engine
- Fixed monthly charges
- Usage-based billing (from Excel import)
- Custom ad-hoc line items
- Automatic GST calculation (CGST, SGST, IGST)
- HSN/SAC code support

### 4. India GST Tax Engine
- Automatic intra-state (CGST + SGST) calculation
- Automatic inter-state (IGST) calculation
- Tax breakup per line item
- GST-compliant invoice format

### 5. Monthly Auto-Generation (CRON)
- Scheduled generation on 1st of every month
- Finds all active contracts with autoGenerate=true
- Creates draft invoices automatically
- Prevents duplicate invoices for same period

### 6. Complete Invoice Lifecycle
- **Draft** → **Approved** → **Sent** → **Paid** → **Cancelled**
- Credit note support
- Audit trail for all changes
- Payment tracking

### 7. Multi-Format Export (XLSX, PDF, MHTML, JSON)
- **XLSX**: Pixel-perfect Excel output using original templates (preserves all formatting/colors/merges)
- **PDF**: Converted from XLSX via LibreOffice for exact match
- **MHTML**: Web archive format for email/browser viewing
- **JSON**: Structured data export for integrations
- Sequential invoice numbering (immutable)
- Email delivery integration

### 8. Powerful Dashboard
- Invoice list with advanced filters
- Real-time metrics and analytics
- Invoice preview before approval
- Quick generate & bulk generate
- Download/Email invoices

### 9. Role-Based Access Control
- **Admin**: Full system access
- **Accounts**: Invoice & customer management
- **Viewer**: Read-only access

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| **Backend** | NestJS, TypeScript, Passport JWT |
| **Database** | PostgreSQL 15 |
| **ORM** | Prisma |
| **File Processing** | xlsx, ExcelJS (Excel), LibreOffice (PDF conversion), MHTML generation |
| **Scheduling** | node-cron |
| **Infrastructure** | Docker, Docker Compose |
| **Timezone** | Asia/Kolkata (IST) |
| **Currency** | INR (₹) |

---

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- Docker & Docker Compose
- Git
- **LibreOffice** (for PDF conversion from XLSX)
  - macOS: `brew install --cask libreoffice`
  - Ubuntu/Debian: `sudo apt-get install libreoffice`
  - Windows: Download from https://www.libreoffice.org/

### Quick Start

```bash
# 1. Clone repository
cd /Users/ratxensolutionspvtltd/Desktop/4_LiveClients/generate-invoice

# 2. Install dependencies
npm install
cd apps/backend && npm install
cd ../frontend && npm install
cd ../..

# 3. Setup environment
cp .env.example .env
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env

# 4. Start PostgreSQL
docker-compose up -d postgres

# 5. Setup database
cd apps/backend
npx prisma generate
npx prisma migrate dev --name init
npm run seed

# 6. Start development servers
# Terminal 1 - Backend
cd apps/backend
npm run start:dev

# Terminal 2 - Frontend  
cd apps/frontend
npm run dev
```

### Access URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Prisma Studio**: `cd apps/backend && npx prisma studio`

### Default Login
```
Admin:
  Email: admin@invoice.com
  Password: admin123

Accounts:
  Email: accounts@invoice.com
  Password: accounts123
```

---

## 🐳 Docker Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild
docker-compose up -d --build
```

---

## 📊 Database Schema

### Core Tables
- **users** - User authentication & roles
- **customers** - Customer master data
- **contracts** - Billing contracts & subscriptions
- **invoice_templates** - Configurable templates
- **invoices** - Invoice headers
- **invoice_line_items** - Invoice line items with tax
- **payments** - Payment tracking
- **audit_logs** - Complete audit trail
- **excel_mappings** - Excel import configurations

---

## 🔄 Invoice Generation Workflow

### Automatic (CRON)
```
1. CRON runs at 00:00 IST on 1st of month
2. Finds active contracts with autoGenerate=true
3. Checks for existing invoices for the period
4. Generates draft invoices
5. Sends notification to accounts team
```

### Manual (1-Click)
```
1. Dashboard → "Generate Invoice Now"
2. Select customer/contract
3. System auto-populates data
4. Review draft invoice
5. Click "Approve" → Invoice ready
```

### Excel Import Workflow
```
1. Upload Excel file
2. Map columns to invoice fields
3. Preview parsed data
4. Save mapping for reuse
5. Generate invoice from data
```

---

## 📁 Project Structure

```
generate-invoice/
├── apps/
│   ├── backend/                 # NestJS Backend
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # Database schema
│   │   │   ├── migrations/     # DB migrations
│   │   │   └── seed.ts         # Seed data
│   │   ├── src/
│   │   │   ├── auth/           # JWT authentication
│   │   │   ├── users/          # User management
│   │   │   ├── customers/      # Customer CRUD
│   │   │   ├── contracts/      # Contract management
│   │   │   ├── invoices/       # Invoice generation
│   │   │   ├── templates/      # Template management
│   │   │   ├── excel/          # Excel import
│   │   │   ├── pdf/            # PDF generation
│   │   │   ├── dashboard/      # Dashboard APIs
│   │   │   ├── cron/           # CRON jobs
│   │   │   └── prisma/         # Prisma service
│   │   ├── uploads/            # File uploads
│   │   ├── Dockerfile
│   │   └── package.json
│   └── frontend/               # Next.js Frontend
│       ├── app/                # App Router
│       │   ├── (auth)/         # Auth pages
│       │   ├── dashboard/      # Dashboard
│       │   ├── customers/      # Customer pages
│       │   ├── contracts/      # Contract pages
│       │   └── invoices/       # Invoice pages
│       ├── components/         # React components
│       ├── lib/                # Utilities
│       ├── Dockerfile
│       └── package.json
├── docker-compose.yml
├── package.json
├── README.md
└── SETUP.md
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /auth/login              # Login
GET    /auth/profile            # Get profile
POST   /auth/validate           # Validate token
```

### Customers
```
GET    /customers               # List customers
POST   /customers               # Create customer
GET    /customers/:id           # Get customer
PATCH  /customers/:id           # Update customer
DELETE /customers/:id           # Delete customer
```

### Contracts
```
GET    /contracts               # List contracts
POST   /contracts               # Create contract
GET    /contracts/active        # Get active contracts
GET    /contracts/:id           # Get contract
PATCH  /contracts/:id           # Update contract
DELETE /contracts/:id           # Delete contract
```

### Invoices
```
GET    /invoices                      # List invoices
POST   /invoices                      # Create invoice
POST   /invoices/generate             # Generate invoice
GET    /invoices/:id                  # Get invoice
GET    /invoices/:id/preview          # Preview invoice
GET    /pdf/invoice/:id/xlsx          # Download XLSX (pixel-perfect)
GET    /pdf/invoice/:id/pdf-from-xlsx # Download PDF (converted from XLSX)
GET    /pdf/invoice/:id/mhtml         # Download MHTML (web archive)
GET    /pdf/invoice/:id/json          # Download JSON (structured data)
POST   /invoices/:id/approve          # Approve invoice
POST   /invoices/:id/send             # Send invoice
PATCH  /invoices/:id                  # Update invoice
DELETE /invoices/:id                  # Delete invoice
```

### Excel Import
```
POST   /excel/upload            # Upload Excel
POST   /excel/parse             # Parse Excel
GET    /excel/mappings          # Get mappings
POST   /excel/mappings          # Save mapping
```

### Dashboard
```
GET    /dashboard/metrics       # Get metrics
GET    /dashboard/recent        # Recent invoices
```

---

## 🧪 Testing

The system follows a **test-driven approach** with real database integration:

```bash
# Backend tests
cd apps/backend
npm run test

# Frontend tests
cd apps/frontend
npm run test

# E2E tests
npm run test:e2e
```

### Test Hierarchy
- **Test Suite (TS-#####)**: Grouped test scenarios
- **Test Case (TC-#####)**: Individual test cases
- **Test Run (TR-#####)**: Execution results with logs

Results stored in `test-results/` folder.

---

## 🔒 Security

- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- SQL injection protection (Prisma ORM)
- CORS configuration
- Environment variable protection

---

## 📈 Performance

- Optimized database queries with Prisma
- Indexed columns for fast lookups
- Pagination for large datasets
- Lazy loading for frontend
- Docker multi-stage builds

---

## 🐛 Troubleshooting

### Database Connection Issues
```bash
docker ps | grep postgres
docker-compose restart postgres
docker-compose logs postgres
```

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

### LibreOffice PDF Conversion Issues
```bash
# Test LibreOffice installation
libreoffice --version

# If command not found, install LibreOffice:
# macOS:
brew install --cask libreoffice

# Ubuntu/Debian:
sudo apt-get update
sudo apt-get install libreoffice

# Verify headless mode works:
libreoffice --headless --convert-to pdf --outdir /tmp test.xlsx
```

### Prisma Issues
```bash
cd apps/backend
npx prisma generate
npx prisma migrate reset
```

---

## 📚 Documentation

- **SETUP.md** - Detailed setup instructions
- **API Documentation** - Swagger/OpenAPI (coming soon)
- **User Guide** - End-user documentation (coming soon)

---

## 🤝 Contributing

This is a proprietary project. For internal development only.

---

## 📄 License

Proprietary and Confidential

---

## 📞 Support

For issues or questions, contact the development team.

---

## 🎉 Next Steps

1. ✅ **Install dependencies** - `npm install`
2. ✅ **Setup database** - Follow installation guide
3. ✅ **Run migrations** - `npx prisma migrate dev`
4. ✅ **Seed data** - `npm run seed`
5. ✅ **Start servers** - `npm run dev`
6. 🎯 **Create your first invoice!**

---

**Built with ❤️ for fast, reliable invoice generation**
