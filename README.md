# Retail Billing SaaS

A comprehensive, multi-tenant retail billing and POS system built with Next.js, Prisma, and PostgreSQL.

## Features

### 🎯 Core Functionality

- **Point of Sale (POS)** - Fast checkout with product search, cart management, and multiple payment methods
- **Invoice Management** - Generate, view, print, email, and download PDF invoices
- **Product Catalog** - Manage inventory with stock tracking, categories, and barcode support
- **Customer Management** - Track customer data, purchase history, and spending analytics
- **Team Management** - Multi-user support with role-based access (Admin/Cashier)
- **Business Settings** - Customize business details, logo, and currency

### 🔐 Security & Multi-Tenancy

- **JWT Authentication** - Secure session management with HttpOnly cookies
- **Role-Based Access Control** - Admin and Cashier roles with different permissions
- **Business Isolation** - Complete data separation between businesses
- **Middleware Protection** - All routes secured with authentication checks

### 📊 Analytics & Reporting

- **Dashboard Overview** - Real-time sales metrics and key performance indicators
- **Advanced Analytics** - Sales, product, customer, tax, and profit analysis
- **Multiple Report Types** - Comprehensive business insights with date filtering
- **Visual Charts** - Interactive data visualization with Recharts
- **Export Capabilities** - Download reports in various formats

### 🤖 AI-Powered Features

- **AI Assistant** - Context-aware chatbot for business insights and queries
- **RAG Integration** - Real-time data retrieval for accurate AI responses

### 💳 Payment & Subscriptions

- **Razorpay Integration** - Accept online payments for plan upgrades
- **Subscription Management** - Free, Pro, and Enterprise tiers
- **Webhook Handling** - Automated subscription activation

### 📧 Communication

- **Email Invoices** - Send professional invoices via SMTP
- **PDF Generation** - Professional invoice PDFs with company branding
- **Customizable Templates** - Branded email and PDF templates

### 📦 Inventory Management

- **Stock Tracking** - Real-time inventory monitoring
- **Low Stock Alerts** - Automatic notifications for reorder points
- **Stock Logs** - Complete audit trail of inventory movements
- **Supplier Management** - Track vendors and product sources
- **Barcode Support** - EAN-13 barcode generation and scanning

### 💰 Tax & Compliance

- **GST Configuration** - Full GST/tax setup and management
- **Tax Calculations** - Automatic tax computation per product
- **Tax Reports** - Detailed tax collection and compliance reports
- **Multi-rate Support** - CGST, SGST, IGST configuration

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with jose library
- **Styling**: Tailwind CSS 4
- **UI Components**: Custom components with Lucide icons
- **Charts**: Recharts
- **Payments**: Razorpay
- **AI**: Google Gemini
- **Email**: Nodemailer

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd retail-billing-saas
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure:
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `JWT_SECRET` - A strong random secret for JWT signing
   - (Optional) `GEMINI_API_KEY` - For AI features
   - (Optional) `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` - For payments
   - (Optional) SMTP credentials - For email invoices

4. **Set up the database**

   ```bash
   npx prisma db push
   npx prisma db seed
   ```

5. **Run the development server**

   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Default Credentials

After seeding, use these credentials to log in:

- **Email**: admin@example.com
- **Password**: password123

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Authentication pages
│   ├── (dashboard)/         # Protected dashboard pages
│   └── api/                 # API routes
├── components/
│   ├── common/              # Reusable UI components
│   ├── customers/           # Customer-specific components
│   ├── layout/              # Layout components
│   └── subscription/        # Subscription modals
├── context/                 # React context providers
├── lib/                     # Utility functions and configs
└── validations/             # Zod schemas
```

## API Routes

### Authentication

- `POST /api/auth/register` - Register new business
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Business

- `GET /api/business` - Get business settings
- `PUT /api/business` - Update business settings

### Products

- `GET /api/products` - List all products
- `POST /api/products` - Create product
- `GET /api/products/[id]` - Get product details
- `PUT /api/products/[id]` - Update product
- `DELETE /api/products/[id]` - Delete product

### Customers

- `GET /api/customers` - List all customers
- `POST /api/customers` - Create customer
- `GET /api/customers/[id]` - Get customer details
- `PUT /api/customers/[id]` - Update customer
- `DELETE /api/customers/[id]` - Delete customer

### Invoices

- `GET /api/invoices` - List all invoices
- `POST /api/invoices` - Create invoice
- `GET /api/invoices/[id]` - Get invoice details
- `POST /api/invoices/[id]/email` - Email invoice

### Users (Team)

- `GET /api/users` - List team members (Admin only)
- `POST /api/users` - Add team member (Admin only)
- `PUT /api/users/[id]` - Update team member (Admin only)
- `DELETE /api/users/[id]` - Delete team member (Admin only)

### Analytics

- `GET /api/stats` - Get dashboard statistics

### AI

- `POST /api/ai/chat` - Chat with AI assistant

### Payments

- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/webhooks/razorpay` - Razorpay webhook handler

## Deployment

### Database Migration

```bash
npx prisma migrate deploy
```

### Build for Production

```bash
npm run build
npm start
```

### Environment Variables for Production

Ensure all environment variables are set in your hosting platform:

- Set `NODE_ENV=production`
- Use strong `JWT_SECRET`
- Configure production database URL
- Set up SMTP for emails
- Configure Razorpay webhook URL

## Features Roadmap

### ✅ Completed

- [x] PDF invoice generation
- [x] Barcode scanning and generation
- [x] Tax calculations (GST/CGST/SGST/IGST)
- [x] Inventory tracking and alerts
- [x] Supplier management
- [x] Advanced analytics and reports
- [x] Stock movement logs

### 🚧 In Progress

- [ ] Multi-currency support
- [ ] Expense tracking
- [ ] Mobile app (React Native)
- [ ] WhatsApp integration for invoices

### 📋 Planned

- [ ] Multi-store/branch management
- [ ] Employee attendance tracking
- [ ] Customer loyalty programs
- [ ] Purchase order management
- [ ] Accounting integration (QuickBooks, Tally)
- [ ] Automated backup and restore

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License.

## Support

For support, email support@yourdomain.com or open an issue in the repository.
