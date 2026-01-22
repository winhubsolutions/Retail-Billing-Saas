# 📡 API Documentation

Complete API reference for the Retail Billing SaaS application.

---

## 🔐 Authentication

All API routes (except auth endpoints) require a valid JWT token in cookies.

### **Headers Required:**

```
Cookie: token=<jwt-token>
```

---

## 🔑 Auth Endpoints

### **POST /api/auth/register**

Register a new business and admin user.

**Request Body:**

```json
{
  "businessName": "My Store",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (201):**

```json
{
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "ADMIN",
    "businessId": "business-id"
  }
}
```

---

### **POST /api/auth/login**

Login with email and password.

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response (200):**

```json
{
  "user": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "ADMIN",
    "businessId": "business-id"
  }
}
```

---

### **POST /api/auth/logout**

Logout current user.

**Response (200):**

```json
{
  "message": "Logged out successfully"
}
```

---

### **GET /api/auth/me**

Get current user information.

**Response (200):**

```json
{
  "id": "user-id",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "ADMIN",
  "businessId": "business-id"
}
```

---

## 📦 Products

### **GET /api/products**

Get all products for the current business.

**Response (200):**

```json
[
  {
    "id": "product-id",
    "name": "Coffee Beans",
    "description": "Premium arabica beans",
    "price": 599,
    "costPrice": 350,
    "stock": 100,
    "minStock": 20,
    "category": "Beverages",
    "sku": "COF-001",
    "barcode": "8901234567890",
    "taxRate": 5,
    "image": "https://...",
    "supplierId": "supplier-id",
    "businessId": "business-id",
    "createdAt": "2026-01-21T00:00:00.000Z",
    "updatedAt": "2026-01-21T00:00:00.000Z"
  }
]
```

---

### **POST /api/products**

Create a new product.

**Request Body:**

```json
{
  "name": "Coffee Beans",
  "description": "Premium arabica beans",
  "price": 599,
  "costPrice": 350,
  "stock": 100,
  "minStock": 20,
  "category": "Beverages",
  "sku": "COF-001",
  "barcode": "8901234567890",
  "taxRate": 5,
  "image": "https://...",
  "supplierId": "supplier-id"
}
```

**Response (200):**

```json
{
  "id": "product-id",
  "name": "Coffee Beans",
  ...
}
```

---

### **GET /api/products/[id]**

Get a specific product.

**Response (200):**

```json
{
  "id": "product-id",
  "name": "Coffee Beans",
  ...
}
```

---

### **PUT /api/products/[id]**

Update a product.

**Request Body:** (Same as POST, all fields optional)

**Response (200):**

```json
{
  "id": "product-id",
  "name": "Updated Coffee Beans",
  ...
}
```

---

### **DELETE /api/products/[id]**

Delete a product.

**Response (200):**

```json
{
  "message": "Product deleted"
}
```

---

## 🏢 Suppliers

### **GET /api/suppliers**

Get all suppliers.

**Response (200):**

```json
[
  {
    "id": "supplier-id",
    "name": "ABC Suppliers Ltd",
    "email": "contact@abc.com",
    "phone": "+91 98765 43210",
    "address": "123 Business St, City",
    "businessId": "business-id",
    "_count": {
      "products": 15
    },
    "createdAt": "2026-01-21T00:00:00.000Z",
    "updatedAt": "2026-01-21T00:00:00.000Z"
  }
]
```

---

### **POST /api/suppliers**

Create a new supplier.

**Request Body:**

```json
{
  "name": "ABC Suppliers Ltd",
  "email": "contact@abc.com",
  "phone": "+91 98765 43210",
  "address": "123 Business St, City"
}
```

**Response (200):**

```json
{
  "id": "supplier-id",
  "name": "ABC Suppliers Ltd",
  ...
}
```

---

### **GET /api/suppliers/[id]**

Get a specific supplier with products.

**Response (200):**

```json
{
  "id": "supplier-id",
  "name": "ABC Suppliers Ltd",
  "products": [
    {
      "id": "product-id",
      "name": "Coffee Beans",
      ...
    }
  ],
  ...
}
```

---

### **PUT /api/suppliers/[id]**

Update a supplier.

**Request Body:** (Same as POST, all fields optional)

---

### **DELETE /api/suppliers/[id]**

Delete a supplier.

**Response (200):**

```json
{
  "message": "Supplier deleted"
}
```

---

## 📊 Stock Logs

### **GET /api/stock-logs**

Get stock movement logs.

**Query Parameters:**

- `productId` (optional): Filter by product

**Response (200):**

```json
[
  {
    "id": "log-id",
    "productId": "product-id",
    "type": "PURCHASE",
    "quantity": 50,
    "reason": "Monthly restock",
    "userId": "user-id",
    "createdAt": "2026-01-21T00:00:00.000Z",
    "product": {
      "id": "product-id",
      "name": "Coffee Beans",
      "sku": "COF-001"
    }
  }
]
```

**Stock Log Types:**

- `PURCHASE` - Stock added
- `SALE` - Stock sold
- `ADJUSTMENT` - Manual adjustment
- `RETURN` - Customer return
- `DAMAGE` - Damaged goods

---

### **POST /api/stock-logs**

Create a stock log (automatically updates product stock).

**Request Body:**

```json
{
  "productId": "product-id",
  "type": "PURCHASE",
  "quantity": 50,
  "reason": "Monthly restock"
}
```

**Response (200):**

```json
{
  "id": "log-id",
  "productId": "product-id",
  "type": "PURCHASE",
  "quantity": 50,
  ...
}
```

---

## 💰 Tax Configuration

### **GET /api/tax**

Get tax configuration for current business.

**Response (200):**

```json
{
  "id": "tax-config-id",
  "businessId": "business-id",
  "gstEnabled": true,
  "gstNumber": "22AAAAA0000A1Z5",
  "defaultTax": 5,
  "cgst": 9,
  "sgst": 9,
  "igst": 18,
  "createdAt": "2026-01-21T00:00:00.000Z",
  "updatedAt": "2026-01-21T00:00:00.000Z"
}
```

---

### **PUT /api/tax**

Update tax configuration (Admin only).

**Request Body:**

```json
{
  "gstEnabled": true,
  "gstNumber": "22AAAAA0000A1Z5",
  "defaultTax": 5,
  "cgst": 9,
  "sgst": 9,
  "igst": 18
}
```

**Response (200):**

```json
{
  "id": "tax-config-id",
  "businessId": "business-id",
  ...
}
```

---

## 👥 Customers

### **GET /api/customers**

Get all customers.

**Response (200):**

```json
[
  {
    "id": "customer-id",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "+91 98765 43210",
    "address": "456 Customer Ave",
    "businessId": "business-id",
    "_count": {
      "invoices": 5
    },
    "createdAt": "2026-01-21T00:00:00.000Z",
    "updatedAt": "2026-01-21T00:00:00.000Z"
  }
]
```

---

### **POST /api/customers**

Create a new customer.

**Request Body:**

```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+91 98765 43210",
  "address": "456 Customer Ave"
}
```

---

### **GET /api/customers/[id]**

Get customer details with invoices.

---

### **PUT /api/customers/[id]**

Update customer.

---

### **DELETE /api/customers/[id]**

Delete customer.

---

## 🧾 Invoices

### **GET /api/invoices**

Get all invoices.

**Response (200):**

```json
[
  {
    "id": "invoice-id",
    "invoiceNumber": "INV-2026-0001",
    "totalAmount": 1198,
    "taxAmount": 57,
    "discount": 0,
    "status": "PAID",
    "paymentMethod": "CASH",
    "businessId": "business-id",
    "customerId": "customer-id",
    "createdAt": "2026-01-21T00:00:00.000Z",
    "items": [
      {
        "id": "item-id",
        "productId": "product-id",
        "quantity": 2,
        "price": 599,
        "taxAmount": 28.5
      }
    ],
    "customer": {
      "id": "customer-id",
      "name": "Jane Smith"
    }
  }
]
```

---

### **POST /api/invoices**

Create a new invoice.

**Request Body:**

```json
{
  "customerId": "customer-id",
  "items": [
    {
      "productId": "product-id",
      "quantity": 2,
      "price": 599
    }
  ],
  "taxAmount": 57,
  "discount": 0,
  "paymentMethod": "CASH"
}
```

---

### **GET /api/invoices/[id]**

Get invoice details.

---

### **POST /api/invoices/[id]/email**

Email invoice to customer.

**Request Body:**

```json
{
  "email": "customer@example.com"
}
```

---

### **GET /api/invoices/[id]/pdf**

Download invoice as PDF.

**Response:** PDF file download

---

## 📈 Analytics & Reports

### **GET /api/reports/analytics**

Generate various reports.

**Query Parameters:**

- `type` (required): `sales` | `products` | `customers` | `tax` | `profit`
- `startDate` (optional): ISO date string
- `endDate` (optional): ISO date string

**Example:** `/api/reports/analytics?type=sales&startDate=2026-01-01&endDate=2026-01-31`

---

### **Sales Report Response:**

```json
{
  "totalRevenue": 50000,
  "totalTax": 2500,
  "totalDiscount": 500,
  "totalInvoices": 100,
  "averageOrderValue": 500,
  "salesByPaymentMethod": {
    "CASH": 30000,
    "CARD": 15000,
    "UPI": 5000
  },
  "salesByDay": {
    "2026-01-21": 2000,
    "2026-01-22": 2500
  }
}
```

---

### **Product Report Response:**

```json
{
  "topProducts": [
    {
      "product": {
        "id": "product-id",
        "name": "Coffee Beans"
      },
      "quantitySold": 150,
      "revenue": 89850
    }
  ],
  "totalProductsSold": 25
}
```

---

### **Customer Report Response:**

```json
{
  "topCustomers": [
    {
      "id": "customer-id",
      "name": "Jane Smith",
      "email": "jane@example.com",
      "totalOrders": 15,
      "totalSpent": 25000
    }
  ],
  "totalCustomers": 50
}
```

---

### **Tax Report Response:**

```json
{
  "totalTaxCollected": 5000,
  "totalItemTax": 4800,
  "invoiceCount": 100,
  "averageTaxPerInvoice": 50
}
```

---

### **Profit Report Response:**

```json
{
  "totalRevenue": 100000,
  "totalCost": 60000,
  "grossProfit": 40000,
  "profitMargin": "40.00"
}
```

---

## 👥 Users (Team)

### **GET /api/users**

Get all team members (Admin only).

**Response (200):**

```json
[
  {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "ADMIN",
    "businessId": "business-id",
    "createdAt": "2026-01-21T00:00:00.000Z"
  }
]
```

---

### **POST /api/users**

Create a new team member (Admin only).

**Request Body:**

```json
{
  "name": "Jane Cashier",
  "email": "jane.cashier@example.com",
  "password": "securePassword123",
  "role": "CASHIER"
}
```

**Roles:** `ADMIN` | `CASHIER`

---

### **PUT /api/users/[id]**

Update team member (Admin only).

---

### **DELETE /api/users/[id]**

Delete team member (Admin only).

---

## 🏢 Business

### **GET /api/business**

Get business settings.

**Response (200):**

```json
{
  "id": "business-id",
  "name": "My Store",
  "email": "store@example.com",
  "phone": "+91 98765 43210",
  "address": "123 Business St",
  "logo": "https://...",
  "currency": "INR",
  "createdAt": "2026-01-21T00:00:00.000Z",
  "updatedAt": "2026-01-21T00:00:00.000Z"
}
```

---

### **PUT /api/business**

Update business settings (Admin only).

**Request Body:**

```json
{
  "name": "My Updated Store",
  "email": "store@example.com",
  "phone": "+91 98765 43210",
  "address": "123 Business St",
  "logo": "https://...",
  "currency": "INR"
}
```

---

## 📊 Stats

### **GET /api/stats**

Get dashboard statistics.

**Response (200):**

```json
{
  "summary": {
    "totalRevenue": 50000,
    "todayRevenue": 2000,
    "totalInvoices": 100,
    "lowStockCount": 5
  },
  "lowStockProducts": [
    {
      "id": "product-id",
      "name": "Coffee Beans",
      "stock": 3,
      "minStock": 20
    }
  ]
}
```

---

## 🤖 AI

### **POST /api/ai/chat**

Chat with AI assistant.

**Request Body:**

```json
{
  "message": "What were my top selling products this month?"
}
```

**Response (200):**

```json
{
  "response": "Based on your sales data, your top 3 products this month are..."
}
```

---

## 💳 Payments

### **POST /api/payments/create-order**

Create Razorpay order for subscription.

**Request Body:**

```json
{
  "plan": "pro",
  "amount": 4999
}
```

**Response (200):**

```json
{
  "id": "order_id",
  "amount": 499900,
  "currency": "INR"
}
```

---

### **POST /api/webhooks/razorpay**

Razorpay webhook handler (internal use).

---

## 🔒 Error Responses

### **401 Unauthorized**

```json
{
  "message": "Unauthorized"
}
```

### **403 Forbidden**

```json
{
  "message": "Admin access required"
}
```

### **404 Not Found**

```json
{
  "message": "Resource not found"
}
```

### **500 Internal Server Error**

```json
{
  "message": "Failed to process request"
}
```

---

## 📝 Notes

1. **All dates** are in ISO 8601 format
2. **All amounts** are in the smallest currency unit (paise for INR)
3. **Authentication** is required for all routes except `/api/auth/*`
4. **Role-based access** is enforced where specified
5. **Business isolation** ensures data separation between businesses

---

## 🔗 Base URL

**Development:** `http://localhost:3000`
**Production:** `https://your-domain.com`

---

**API Version:** 2.0.0
**Last Updated:** January 2026
