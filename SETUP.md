# Invoice Generation System - Complete Setup Guide

## 🚀 Production-Ready Monthly Invoice Generation Software

### Tech Stack
- **Frontend**: Next.js 14 (App Router, TypeScript, Tailwind CSS)
- **Backend**: NestJS (TypeScript)
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: JWT (Role-based)
- **Infrastructure**: Docker + Docker Compose
- **File Handling**: Excel import (xlsx), PDF export
- **Timezone**: Asia/Kolkata
- **Currency**: INR (GST Compliant)

---

## 📋 Prerequisites

- Node.js 18+ installed
- Docker & Docker Compose installed
- Git installed

---

## 🛠️ Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd apps/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ../..
```

### 2. Environment Setup

```bash
# Copy environment files
cp .env.example .env
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env

# Edit .env files with your configuration
```

### 3. Database Setup with Docker

```bash
# Start PostgreSQL container
docker-compose up -d postgres

# Wait for PostgreSQL to be ready (10-15 seconds)
sleep 15

# Generate Prisma Client
cd apps/backend
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Seed database with sample data
npm run seed
```

### 4. Start Development Servers

**Option A: Start All Services with Docker**
```bash
docker-compose up -d
```

**Option B: Start Services Individually (Development)**
```bash
# Terminal 1: Backend
cd apps/backend
npm run start:dev

# Terminal 2: Frontend
cd apps/frontend
npm run dev
```

---

## 🌐 Access Applications

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Prisma Studio**: `cd apps/backend && npx prisma studio`

---

## 👤 Default Login Credentials

After seeding the database:

**Admin User:**
- Email: `admin@invoice.com`
- Password: `admin123`

**Accounts User:**
- Email: `accounts@invoice.com`
- Password: `accounts123`

---

## 📁 Project Structure

```
generate-invoice/
├── apps/
│   ├── backend/              # NestJS Backend
│   │   ├── prisma/
│   │   │   ├── schema.prisma # Database schema
│   │   │   └── seed.ts       # Seed data
│   │   ├── src/
│   │   │   ├── auth/         # Authentication module
│   │   │   ├── users/        # User management
│   │   │   ├── customers/    # Customer CRUD
│   │   │   ├── contracts/    # Contract management
│   │   │   ├── invoices/     # Invoice generation
│   │   │   ├── templates/    # Invoice templates
│   │   │   ├── excel/        # Excel import
│   │   │   ├── pdf/          # PDF generation
│   │   │   ├── dashboard/    # Dashboard metrics
│   │   │   ├── cron/         # Monthly auto-generation
│   │   │   └── prisma/       # Prisma service
│   │   └── Dockerfile
│   └── frontend/             # Next.js Frontend
│       ├── app/              # App Router
│       ├── components/       # React components
│       ├── lib/              # Utilities
│       └── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 🔑 Key Features

### 1. Customer & Contract Setup
- Customer master with GSTIN, addresses
- Contract/Subscription management
- Auto-generate invoice configuration
- Tax profile (GST/Non-GST)

### 2. Invoice Template Configuration
- Configurable invoice structure
- Multiple invoice formats
- Excel column → DB field mapping
- JSON-based template storage

### 3. Line Items Engine
- Fixed monthly charges
- Usage-based (from Excel)
- Custom ad-hoc items
- GST breakup (CGST, SGST, IGST)
- HSN/SAC codes

### 4. Tax Engine (India GST)
- Intra-state / Inter-state
- Automatic GST calculation
- Tax breakup per line item

### 5. Monthly Auto Generation (CRON)
- Monthly scheduler for active contracts
- Manual "Generate Invoice Now" button
- Duplicate prevention

### 6. Invoice Lifecycle
- Draft → Approved → Sent → Paid → Cancelled
- Credit note support

### 7. PDF & Export
- GST-compliant PDF invoices
- Excel export
- Sequential numbering

### 8. Dashboard
- Invoice list with filters
- Invoice preview
- Quick/Bulk generate
- Download/Email invoice

### 9. Auth & Roles
- Admin, Accounts, Viewer roles
- Role-based permissions

---

## 🔄 Monthly Invoice Generation Workflow

### Automatic (CRON)
```
1. Cron runs on 1st of every month at 00:00 IST
2. Finds all active contracts with autoGenerate=true
3. Generates draft invoices
4. Sends notification to accounts team
```

### Manual (1-Click)
```
1. Navigate to Dashboard
2. Click "Generate Invoice Now"
3. Select customer/contract
4. Review draft
5. Approve & send
```

---

## 📊 Excel Import Workflow

```
1. Upload Excel file
2. Map columns to invoice fields
3. Preview parsed data
4. Save mapping config for reuse
5. Generate invoice from data
```

---

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# Remove all data (including database)
docker-compose down -v
```

---

## 🗄️ Database Commands

```bash
cd apps/backend

# Create new migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset

# Open Prisma Studio
npx prisma studio

# Seed database
npm run seed
```

---

## 🧪 Testing

```bash
# Backend tests
cd apps/backend
npm run test

# Frontend tests
cd apps/frontend
npm run test
```

---

## 📝 API Endpoints

### Authentication
- `POST /auth/login` - Login
- `GET /auth/profile` - Get profile
- `POST /auth/validate` - Validate token

### Users
- `GET /users` - List users
- `POST /users` - Create user
- `GET /users/:id` - Get user
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Customers
- `GET /customers` - List customers
- `POST /customers` - Create customer
- `GET /customers/:id` - Get customer
- `PATCH /customers/:id` - Update customer
- `DELETE /customers/:id` - Delete customer

### Contracts
- `GET /contracts` - List contracts
- `POST /contracts` - Create contract
- `GET /contracts/:id` - Get contract
- `PATCH /contracts/:id` - Update contract
- `DELETE /contracts/:id` - Delete contract

### Invoices
- `GET /invoices` - List invoices
- `POST /invoices` - Create invoice
- `GET /invoices/:id` - Get invoice
- `POST /invoices/generate` - Generate invoice
- `POST /invoices/:id/approve` - Approve invoice
- `POST /invoices/:id/send` - Send invoice
- `GET /invoices/:id/pdf` - Download PDF
- `GET /invoices/:id/preview` - Preview invoice

### Excel
- `POST /excel/upload` - Upload Excel
- `POST /excel/parse` - Parse Excel
- `GET /excel/mappings` - Get mappings
- `POST /excel/mappings` - Save mapping

### Dashboard
- `GET /dashboard/metrics` - Get metrics
- `GET /dashboard/recent-invoices` - Recent invoices

---

## 🚨 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Restart PostgreSQL
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

### Port Already in Use
```bash
# Find process using port 3000
lsof -ti:3000 | xargs kill -9

# Find process using port 3001
lsof -ti:3001 | xargs kill -9

# Find process using port 5432
lsof -ti:5432 | xargs kill -9
```

### Prisma Client Issues
```bash
cd apps/backend
npx prisma generate
```

---

## 📚 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Docker Documentation](https://docs.docker.com/)

---

## 🤝 Support

For issues or questions, please check the documentation or create an issue in the repository.

---

## 📄 License

This project is proprietary and confidential.
