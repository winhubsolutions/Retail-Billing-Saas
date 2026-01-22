import { prisma } from "../src/lib/prisma";
import bcrypt from "bcryptjs";
import { UserRole, SubscriptionPlan, SubscriptionStatus } from "@prisma/client";

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  // 1. Create Business
  const business = await prisma.business.upsert({
    where: { id: "seed-business-id" },
    update: {},
    create: {
      id: "seed-business-id",
      name: "My Retail Store",
      email: "admin@stosnire.com",
      phone: "+91 9876543210",
      gstNumber: "27AABCU9603R1ZM",
      address: "123 Main Street",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400001",
      users: {
        create: {
          name: "Admin User",
          email: "admin@stosnire.com",
          password: hashedPassword,
          role: UserRole.OWNER,
        },
      },
      subscription: {
        create: {
          plan: SubscriptionPlan.PRO,
          status: SubscriptionStatus.ACTIVE,
          storeLimit: 5,
          userLimit: 10,
          invoiceLimit: 1000,
        },
      },
      stores: {
        create: {
          name: "Main Store",
          code: "main",
          isDefault: true,
          address: "123 Main Street, Mumbai",
          phone: "+91 9876543210",
        }
      }
    },
    include: {
        stores: true,
        users: true
    }
  });

  const mainStore = business.stores[0];
  const adminUser = business.users[0];

  // 2. Setup Tax Config
  await prisma.taxConfig.upsert({
    where: { businessId: business.id },
    update: {},
    create: {
      businessId: business.id,
      gstEnabled: true,
      gstNumber: "27AABCU9603R1ZM",
      defaultTax: 18,
      cgst: 9,
      sgst: 9,
      igst: 0
    }
  });

  // 3. Setup UserStore Mapping
  await prisma.userStore.upsert({
    where: {
      userId_storeId: {
        userId: adminUser.id,
        storeId: mainStore.id
      }
    },
    update: {},
    create: {
        userId: adminUser.id,
        storeId: mainStore.id,
        isDefault: true
    }
  });

  // 4. Create Categories
  const categories = await Promise.all([
    prisma.category.upsert({
        where: { businessId_name: { businessId: business.id, name: "Electronics" } },
        update: {},
        create: { businessId: business.id, name: "Electronics" }
    }),
    prisma.category.upsert({
        where: { businessId_name: { businessId: business.id, name: "Groceries" } },
        update: {},
        create: { businessId: business.id, name: "Groceries" }
    }),
    prisma.category.upsert({
        where: { businessId_name: { businessId: business.id, name: "Clothing" } },
        update: {},
        create: { businessId: business.id, name: "Clothing" }
    })
  ]);

  // 5. Create Customers
  await Promise.all([
    prisma.customer.upsert({
      where: { businessId_phone: { businessId: business.id, phone: "+91 9876543211" } },
      update: {},
      create: {
        businessId: business.id,
        name: "Rahul Sharma",
        email: "rahul@example.com",
        phone: "+91 9876543211",
        loyaltyPts: 150,
      },
    }),
    prisma.customer.upsert({
      where: { businessId_phone: { businessId: business.id, phone: "+91 9876543212" } },
      update: {},
      create: {
        businessId: business.id,
        name: "Priya Patel",
        email: "priya@example.com",
        phone: "+91 9876543212",
        loyaltyPts: 250,
      },
    }),
  ]);

  // 6. Create Products
  await Promise.all([
    prisma.product.upsert({
      where: { businessId_barcode: { businessId: business.id, barcode: "8801643740894" } },
      update: { storeId: mainStore.id },
      create: {
        businessId: business.id,
        storeId: mainStore.id,
        categoryId: categories[0].id,
        name: "Samsung Galaxy S24",
        sku: "SAM-S24-128",
        barcode: "8801643740894",
        hsnCode: "85171200",
        price: 79999,
        costPrice: 65000,
        stock: 15,
        minStock: 5,
        gstRate: 18,
        inclusiveTax: false,
      },
    }),
    prisma.product.upsert({
      where: { businessId_barcode: { businessId: business.id, barcode: "0194253409991" } },
      update: { storeId: mainStore.id },
      create: {
        businessId: business.id,
        storeId: mainStore.id,
        categoryId: categories[0].id,
        name: "Apple iPhone 15",
        sku: "APL-IP15-256",
        barcode: "0194253409991",
        hsnCode: "85171200",
        price: 89999,
        costPrice: 75000,
        stock: 10,
        minStock: 3,
        gstRate: 18,
        inclusiveTax: false,
      },
    }),
    prisma.product.upsert({
      where: { businessId_barcode: { businessId: business.id, barcode: "8901234567890" } },
      update: { storeId: mainStore.id },
      create: {
        businessId: business.id,
        storeId: mainStore.id,
        categoryId: categories[1].id,
        name: "Basmati Rice 5kg",
        sku: "GRO-RICE-5KG",
        barcode: "8901234567890",
        hsnCode: "10063020",
        price: 450,
        costPrice: 350,
        stock: 100,
        minStock: 20,
        gstRate: 5,
        inclusiveTax: true,
      },
    }),
    prisma.product.upsert({
      where: { businessId_barcode: { businessId: business.id, barcode: "8901234567891" } },
      update: { storeId: mainStore.id },
      create: {
        businessId: business.id,
        storeId: mainStore.id,
        categoryId: categories[1].id,
        name: "Tata Salt 1kg",
        sku: "GRO-SALT-1KG",
        barcode: "8901234567891",
        hsnCode: "25010010",
        price: 25,
        costPrice: 18,
        stock: 200,
        minStock: 50,
        gstRate: 0,
        inclusiveTax: true,
      },
    }),
    prisma.product.upsert({
      where: { businessId_barcode: { businessId: business.id, barcode: "5400597207694" } },
      update: { storeId: mainStore.id },
      create: {
        businessId: business.id,
        storeId: mainStore.id,
        categoryId: categories[2].id,
        name: "Levi's Jeans",
        sku: "CLO-JEANS-32",
        barcode: "5400597207694",
        hsnCode: "62034200",
        price: 2999,
        costPrice: 2000,
        stock: 25,
        minStock: 10,
        gstRate: 12,
        inclusiveTax: false,
      },
    }),
  ]);

  console.log("✅ Seed data created successfully:");
  console.log("📧 Email: admin@stosnire.com");
  console.log("🔑 Password: password123");
  console.log("🏢 Business:", business.name);
  console.log("🏪 Store:", mainStore.name);
  console.log("📦 Categories: 3");
  console.log("🛍️  Products: 5");
  console.log("👥 Customers: 2");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
