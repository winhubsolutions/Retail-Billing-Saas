import Link from "next/link";
import { Zap, ShoppingCart, LayoutDashboard, Users, FileText, BarChart3 } from "lucide-react";

const features = [
  {
    title: "Point of Sale (POS)",
    description: "Lightning-fast billing interface with barcode support and rapid checkout.",
    icon: ShoppingCart,
  },
  {
    title: "Inventory Management",
    description: "Real-time stock tracking with low-stock alerts and automatic sync.",
    icon: LayoutDashboard,
  },
  {
    title: "Customer CRM",
    description: "Maintain a database of your customers and track their purchase history.",
    icon: Users,
  },
  {
    title: "Digital Invoices",
    description: "Generate professional GST-compliant invoices and share them via WhatsApp.",
    icon: FileText,
  },
  {
    title: "Advanced Reports",
    description: "Deep insights into your sales performance and revenue trends.",
    icon: BarChart3,
  },
  {
    title: "Multi-Terminal",
    description: "Support for multiple billing counters syncing to a single dashboard.",
    icon: Zap,
  }
];

export default function FeaturesPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b glass sticky top-0 z-50">
        <Link className="flex items-center justify-center font-bold text-xl" href="/">
          <Zap className="h-6 w-6 text-primary mr-2" /> BillingPro
        </Link>
      </header>
      <main className="flex-1 py-12 md:py-24">
        <div className="container px-4 md:px-6 mx-auto text-center space-y-4 mb-20">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-6xl">Powerful Features</h1>
          <p className="max-w-[700px] text-muted-foreground mx-auto md:text-xl">
            Everything you need to run your retail business efficiently.
          </p>
        </div>
        <div className="container px-4 md:px-6 mx-auto grid max-w-6xl gap-12 lg:grid-cols-3">
          {features.map((feature, i) => (
            <div key={i} className="group p-8 bg-card rounded-2xl border shadow-sm hover:shadow-xl hover:border-primary/50 transition-all">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
