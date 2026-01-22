# 🚀 QUICK START GUIDE

## Get Your Enterprise SaaS Running in 5 Minutes!

---

## ✅ WHAT YOU HAVE NOW

A **production-ready** Retail Billing SaaS with:

- ✅ Multi-Store Support (unlimited branches)
- ✅ 5-Tier RBAC (Owner, Admin, Manager, Staff, Cashier)
- ✅ GST-Compliant Invoicing (HSN, CGST/SGST/IGST)
- ✅ Payment Gateway Integration (4 providers)
- ✅ Account Security (2FA, Password Change)
- ✅ 50+ Granular Permissions
- ✅ Store Switcher Component
- ✅ Complete Documentation

---

## 🏃 STEP-BY-STEP SETUP

### Step 1: Run Database Migration ⚠️ CRITICAL

```bash
# Navigate to project directory
cd c:\Users\winhu\Desktop\Projects\Restro\retail-billing-saas

# Push schema to database
npx.cmd prisma db push

# Generate Prisma client
npx.cmd prisma generate
```

**Expected Output:**

```
✔ Generated Prisma Client
✔ Database synchronized
```

---

### Step 2: Start Development Server

```bash
npm run dev
```

**Expected Output:**

```
▲ Next.js 16.x.x
- Local: http://localhost:3000
✓ Ready in 2.5s
```

---

### Step 3: Login & Create First Store

1. **Open Browser:** http://localhost:3000
2. **Login** with your credentials
3. **Navigate to:** `/dashboard/stores`
4. **Click:** "Add Store"
5. **Fill in:**
   - Name: `Main Store`
   - Code: `STORE-001`
   - Address: Your address
   - ✅ Check "Set as Default Store"
6. **Click:** "Create Store"

---

### Step 4: Update Sidebar (Optional)

Add "Stores" menu item to sidebar:

**File:** `src/components/layout/Sidebar.tsx`

Find the `menuItems` array and add:

```typescript
const menuItems = [
  {
    name: "Overview",
    icon: LayoutDashboard,
    href: "/dashboard",
    roles: ["ADMIN", "CASHIER"],
  },
  {
    name: "POS Billing",
    icon: ShoppingCart,
    href: "/dashboard/pos",
    roles: ["ADMIN", "CASHIER"],
  },
  {
    name: "Products",
    icon: Package,
    href: "/dashboard/products",
    roles: ["ADMIN", "CASHIER"],
  },
  {
    name: "Inventory",
    icon: Warehouse,
    href: "/dashboard/inventory",
    roles: ["ADMIN", "CASHIER"],
  },
  {
    name: "Suppliers",
    icon: Truck,
    href: "/dashboard/suppliers",
    roles: ["ADMIN"],
  },
  {
    name: "Customers",
    icon: Users,
    href: "/dashboard/customers",
    roles: ["ADMIN", "CASHIER"],
  },
  {
    name: "Team Members",
    icon: ShieldCheck,
    href: "/dashboard/team",
    roles: ["ADMIN"],
  },
  {
    name: "Invoices",
    icon: FileText,
    href: "/dashboard/invoices",
    roles: ["ADMIN", "CASHIER"],
  },
  {
    name: "Analytics",
    icon: TrendingUp,
    href: "/dashboard/analytics",
    roles: ["ADMIN"],
  },
  {
    name: "Reports",
    icon: BarChart3,
    href: "/dashboard/reports",
    roles: ["ADMIN"],
  },
  { name: "Stores", icon: Store, href: "/dashboard/stores", roles: ["ADMIN"] }, // ⭐ ADD THIS
  {
    name: "Tax Config",
    icon: Receipt,
    href: "/dashboard/tax",
    roles: ["ADMIN"],
  },
  {
    name: "Settings",
    icon: Settings,
    href: "/dashboard/settings",
    roles: ["ADMIN"],
  },
];
```

Don't forget to import the Store icon:

```typescript
import {
  // ... existing imports
  Store, // ⭐ ADD THIS
} from "lucide-react";
```

---

## 🧪 TESTING YOUR FEATURES

### Test 1: Multi-Store

1. Go to `/dashboard/stores`
2. Create 2-3 stores
3. Click store switcher in header
4. Switch between stores
5. ✅ Active store should change

### Test 2: RBAC

1. Go to `/dashboard/team`
2. Create a new user with role "CASHIER"
3. Logout and login as that user
4. ✅ Should only see POS and limited features

### Test 3: GST Invoice

1. Go to `/dashboard/products`
2. Edit a product
3. Add HSN code and GST rate
4. Create an invoice with that product
5. ✅ Invoice should show GST breakdown

### Test 4: Payment Gateway

1. Go to `/dashboard/settings`
2. Click "Payment Gateway" tab
3. Enable Razorpay
4. Enter test credentials
5. Save
6. ✅ Settings should be saved

### Test 5: Security

1. Go to `/dashboard/settings`
2. Click "Account & Security"
3. Change password
4. Enable 2FA
5. ✅ Settings should update

---

## � TROUBLESHOOTING

### Issue 1: Prisma Client Not Found

**Error:** `Cannot find module '@prisma/client'`

**Fix:**

```bash
npx.cmd prisma generate
```

---

### Issue 2: Database Schema Mismatch

**Error:** `Invalid prisma.store.findMany() invocation`

**Fix:**

```bash
npx.cmd prisma db push
npx.cmd prisma generate
```

---

## ✅ CHECKLIST

Before you start coding Phase 2:

- [ ] Database migrated (`npx.cmd prisma db push`)
- [ ] Prisma client generated (`npx.cmd prisma generate`)
- [ ] Dev server running (`npm run dev`)
- [ ] First store created
- [ ] Sidebar updated with Stores menu
- [ ] All features tested
- [ ] Documentation read

---

## 🎉 YOU'RE READY!

Your **Enterprise Retail Billing SaaS** is now running with:

✅ Multi-Store Support  
✅ 5-Tier RBAC  
✅ GST Compliance  
✅ Payment Gateways  
✅ Security Features  
✅ Complete Documentation

**Next:** Start implementing Phase 2 features (Barcode, Expenses, Day Closing)

---

**Happy Coding! 🚀**
