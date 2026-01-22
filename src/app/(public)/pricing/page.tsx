import Link from "next/link";
import { Zap, CheckCircle2 } from "lucide-react";

export default function PricingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b glass sticky top-0 z-50">
        <Link className="flex items-center justify-center font-bold text-xl" href="/">
          <Zap className="h-6 w-6 text-primary mr-2" /> BillingPro
        </Link>
      </header>
      <main className="flex-1 py-12 md:py-24">
        <div className="container px-4 md:px-6 mx-auto text-center space-y-4 mb-12">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-6xl">Simple Pricing</h1>
          <p className="max-w-[600px] text-muted-foreground mx-auto md:text-xl">
            Choose the plan that's right for your business.
          </p>
        </div>
        <div className="container px-4 md:px-6 mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
           <div className="flex flex-col p-8 bg-background rounded-2xl border shadow-lg">
                <h3 className="text-2xl font-bold">Starter</h3>
                <p className="text-muted-foreground mt-2">Perfect for small shops</p>
                <div className="mt-6 text-5xl font-bold">FREE</div>
                <ul className="mt-8 space-y-4 flex-1">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-green-500" /> Up to 100 Products</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-green-500" /> Single Terminal</li>
                </ul>
                <Link href="/register" className="mt-10 bg-black text-white py-3 rounded-xl text-center font-bold">Start Now</Link>
            </div>
            <div className="flex flex-col p-8 bg-background rounded-2xl border-2 border-primary shadow-2xl">
                <h3 className="text-2xl font-bold">Pro</h3>
                <p className="text-muted-foreground mt-2">For growing businesses</p>
                <div className="mt-6 text-5xl font-bold">$29<span className="text-xl font-normal text-muted-foreground">/mo</span></div>
                <ul className="mt-8 space-y-4 flex-1">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-green-500" /> Unlimited Products</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-green-500" /> Multiple Terminals</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-green-500" /> Advanced Analytics</li>
                </ul>
                <Link href="/register" className="mt-10 bg-primary text-primary-foreground py-3 rounded-xl text-center font-bold shadow-lg shadow-primary/20">Try Pro Free</Link>
            </div>
        </div>
      </main>
    </div>
  );
}
