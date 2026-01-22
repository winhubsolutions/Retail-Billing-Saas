import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJWT } from "@/lib/jwt";
import type { Prisma, Product } from "@prisma/client";

type ReportType = "sales" | "products" | "customers" | "tax" | "profit";

/** Prisma date filter type (safe and correct) */
type DateFilter = Prisma.DateTimeFilter;

/** Generic key-value number map */
type NumberMap = Record<string, number>;

/** ✅ REPORT TYPES */
type SalesReport = {
  totalRevenue: number;
  totalTax: number;
  totalDiscount: number;
  totalInvoices: number;
  averageOrderValue: number;
  salesByPaymentMethod: NumberMap;
  salesByDay: NumberMap;
};

type ProductReportItem = {
  product: Product;
  quantitySold: number;
  revenue: number;
};

type ProductReport = {
  topProducts: ProductReportItem[];
  totalProductsSold: number;
};

type CustomerReportItem = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  totalOrders: number;
  totalSpent: number;
};

type CustomerReport = {
  topCustomers: CustomerReportItem[];
  totalCustomers: number;
};

type TaxReport = {
  totalTaxCollected: number;
  totalItemTax: number;
  invoiceCount: number;
  averageTaxPerInvoice: number;
};

type ProfitReport = {
  totalRevenue: number;
  totalCost: number;
  grossProfit: number;
  profitMargin: string; // kept as string because toFixed(2)
};

type ReportResponse = SalesReport | ProductReport | CustomerReport | TaxReport | ProfitReport;

function hasDateFilter(dateFilter: DateFilter): boolean {
  return Object.keys(dateFilter).length > 0;
}

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = await verifyJWT(token);

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);

    const type = (searchParams.get("type") || "sales") as ReportType;
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const dateFilter: DateFilter = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);

    const businessId = user.businessId as string;

    let reportData: ReportResponse;

    switch (type) {
      case "sales":
        reportData = await generateSalesReport(businessId, dateFilter);
        break;

      case "products":
        reportData = await generateProductReport(businessId, dateFilter);
        break;

      case "customers":
        reportData = await generateCustomerReport(businessId, dateFilter);
        break;

      case "tax":
        reportData = await generateTaxReport(businessId, dateFilter);
        break;

      case "profit":
        reportData = await generateProfitReport(businessId, dateFilter);
        break;

      default:
        return NextResponse.json({ message: "Invalid report type" }, { status: 400 });
    }

    return NextResponse.json(reportData);
  } catch (error) {
    console.error("Analytics Report Error:", error);
    return NextResponse.json({ message: "Failed to generate report" }, { status: 500 });
  }
}

/* -------------------------------------------------------------------------- */
/*                                 REPORTS                                    */
/* -------------------------------------------------------------------------- */

async function generateSalesReport(businessId: string, dateFilter: DateFilter): Promise<SalesReport> {
  const invoices = await prisma.invoice.findMany({
    where: {
      businessId,
      ...(hasDateFilter(dateFilter) && { createdAt: dateFilter }),
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalTax = invoices.reduce((sum, inv) => sum + inv.taxAmount, 0);
  const totalDiscount = invoices.reduce((sum, inv) => sum + inv.discount, 0);

  const salesByPaymentMethod = invoices.reduce<NumberMap>((acc, inv) => {
    const method = inv.paymentMethod ?? "UNKNOWN";
    acc[method] = (acc[method] || 0) + inv.totalAmount;
    return acc;
  }, {});

  const salesByDay = invoices.reduce<NumberMap>((acc, inv) => {
    const day = inv.createdAt.toISOString().split("T")[0];
    acc[day] = (acc[day] || 0) + inv.totalAmount;
    return acc;
  }, {});

  return {
    totalRevenue,
    totalTax,
    totalDiscount,
    totalInvoices: invoices.length,
    averageOrderValue: invoices.length > 0 ? totalRevenue / invoices.length : 0,
    salesByPaymentMethod,
    salesByDay,
  };
}

async function generateProductReport(
  businessId: string,
  dateFilter: DateFilter
): Promise<ProductReport> {
  const invoiceItems = await prisma.invoiceItem.findMany({
    where: {
      invoice: {
        businessId,
        ...(hasDateFilter(dateFilter) && { createdAt: dateFilter }),
      },
    },
    include: {
      product: true,
    },
  });

  const productStats = invoiceItems.reduce<Record<string, ProductReportItem>>((acc, item) => {
    const productId = item.productId;

    if (!acc[productId]) {
      acc[productId] = {
        product: item.product,
        quantitySold: 0,
        revenue: 0,
      };
    }

    acc[productId].quantitySold += item.quantity;
    acc[productId].revenue += item.price * item.quantity;

    return acc;
  }, {});

  const topProducts = Object.values(productStats)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  return {
    topProducts,
    totalProductsSold: Object.keys(productStats).length,
  };
}

async function generateCustomerReport(
  businessId: string,
  dateFilter: DateFilter
): Promise<CustomerReport> {
  const customers = await prisma.customer.findMany({
    where: { businessId },
    include: {
      invoices: {
        where: hasDateFilter(dateFilter) ? { createdAt: dateFilter } : {},
      },
    },
  });

  const customerStats: CustomerReportItem[] = customers.map((customer) => ({
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    totalOrders: customer.invoices.length,
    totalSpent: customer.invoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
  }));

  const topCustomers = customerStats
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 10);

  return {
    topCustomers,
    totalCustomers: customers.length,
  };
}

async function generateTaxReport(businessId: string, dateFilter: DateFilter): Promise<TaxReport> {
  const invoices = await prisma.invoice.findMany({
    where: {
      businessId,
      ...(hasDateFilter(dateFilter) && { createdAt: dateFilter }),
    },
    include: {
      items: true,
    },
  });

  const totalTaxCollected = invoices.reduce((sum, inv) => sum + inv.taxAmount, 0);

  /**
   * ✅ NOTE:
   * This expects your InvoiceItem model has a `taxAmount` field.
   * If not present, update schema and run migration.
   */
  const totalItemTax = invoices.reduce((sum, inv) => {
    const invoiceItemTax = inv.items.reduce((itemSum, item) => {
      return itemSum + (item.taxAmount ?? 0);
    }, 0);

    return sum + invoiceItemTax;
  }, 0);

  return {
    totalTaxCollected,
    totalItemTax,
    invoiceCount: invoices.length,
    averageTaxPerInvoice: invoices.length > 0 ? totalTaxCollected / invoices.length : 0,
  };
}

async function generateProfitReport(
  businessId: string,
  dateFilter: DateFilter
): Promise<ProfitReport> {
  const invoices = await prisma.invoice.findMany({
    where: {
      businessId,
      ...(hasDateFilter(dateFilter) && { createdAt: dateFilter }),
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  let totalRevenue = 0;
  let totalCost = 0;

  invoices.forEach((invoice) => {
    invoice.items.forEach((item) => {
      totalRevenue += item.price * item.quantity;
      totalCost += (item.product.costPrice ?? 0) * item.quantity;
    });
  });

  const grossProfit = totalRevenue - totalCost;
  const profitMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

  return {
    totalRevenue,
    totalCost,
    grossProfit,
    profitMargin: profitMargin.toFixed(2),
  };
}
