# 🚀 Quick Start Guide - Invoice Generation System

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies
```bash
# Root dependencies
npm install

# Backend dependencies
cd apps/backend
npm install

# Return to root
cd ../..
```

### Step 2: Setup Environment
```bash
# Copy environment file
cp .env.example .env
cp apps/backend/.env.example apps/backend/.env
```

### Step 3: Start PostgreSQL
```bash
# Start PostgreSQL with Docker
docker-compose up -d postgres

# Wait 10 seconds for PostgreSQL to be ready
sleep 10
```

### Step 4: Setup Database
```bash
cd apps/backend

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Seed database with sample data
npx ts-node prisma/seed.ts

cd ../..
```

### Step 5: Start Development Servers
```bash
# Terminal 1 - Backend
cd apps/backend
npm run start:dev

# Terminal 2 - Frontend (when ready)
cd apps/frontend
npm run dev
```

---

## 🌐 Access Points

- **Backend API**: http://localhost:3001
- **Frontend**: http://localhost:3000 (when implemented)
- **Prisma Studio**: `cd apps/backend && npx prisma studio`

---

## 👤 Default Login

**Admin Account:**
- Email: `admin@invoice.com`
- Password: `admin123`

**Accounts Account:**
- Email: `accounts@invoice.com`
- Password: `accounts123`

---

## 📊 Test the API

### 1. Login
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@invoice.com","password":"admin123"}'
```

### 2. Get Customers (use token from login)
```bash
curl http://localhost:3001/customers \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 3. Get Dashboard Metrics
```bash
curl http://localhost:3001/dashboard/metrics \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 4. Generate Invoice
```bash
curl -X POST http://localhost:3001/invoices/generate \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "contractId": "CONTRACT_ID_HERE",
    "lineItems": [
      {
        "description": "Monthly Service",
        "hsnSac": "998314",
        "quantity": 1,
        "rate": 50000,
        "discount": 0,
        "gstRate": 18
      }
    ]
  }'
```

---

## 🐳 Docker Deployment

### Full Stack with Docker
```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

---

## 🔧 Common Commands

```bash
# View Prisma Studio (Database GUI)
cd apps/backend && npx prisma studio

# Reset database
cd apps/backend && npx prisma migrate reset

# Generate new migration
cd apps/backend && npx prisma migrate dev --name your_migration_name

# Re-seed database
cd apps/backend && npx ts-node prisma/seed.ts

# Check backend logs
cd apps/backend && npm run start:dev

# Format code
npx prettier --write .
```

---

## 📁 Key Files

- **Database Schema**: `apps/backend/prisma/schema.prisma`
- **Seed Data**: `apps/backend/prisma/seed.ts`
- **Environment**: `apps/backend/.env`
- **Docker Config**: `docker-compose.yml`

---

## 🎯 Next Steps

1. ✅ **Backend is ready** - All APIs are functional
2. 🔨 **Frontend** - Build Next.js UI (coming next)
3. 📧 **Email Integration** - Add email sending
4. 📱 **Mobile App** - Optional mobile interface
5. 🔐 **SSO** - Add single sign-on

---

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

### Database Connection Failed
```bash
# Restart PostgreSQL
docker-compose restart postgres

# Check if running
docker ps | grep postgres
```

### Prisma Client Issues
```bash
cd apps/backend
rm -rf node_modules
npm install
npx prisma generate
```

---

## 📚 Documentation

- **Full Setup**: See `SETUP.md`
- **README**: See `README.md`
- **API Docs**: Coming soon

---

**🎉 You're all set! Start generating invoices!**
