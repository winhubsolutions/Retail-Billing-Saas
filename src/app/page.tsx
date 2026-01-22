import Link from "next/link";
import { ArrowRight, LayoutDashboard, ShoppingCart, Users, Zap, Shield, Star, Globe, ChevronRight } from "lucide-react";
import { PricingSection } from "@/components/pricing/PricingSection";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BillingPro - Simplify Your Retail Business",
  description: "The ultimate SaaS platform for retail billing, POS, inventory, and customer management. Fast, secure, and built to scale.",
};

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Navbar */}
      <header className="px-6 lg:px-12 h-20 flex items-center border-b bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <Link className="flex items-center justify-center font-black text-2xl tracking-tighter hover:scale-105 transition-transform" href="/">
          <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center mr-3 shadow-lg shadow-primary/30">
            <Zap className="h-6 w-6 text-white fill-current" />
          </div> 
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">BillingPro</span>
        </Link>
        <nav className="ml-auto hidden md:flex gap-8 items-center">
          <Link className="text-sm font-black text-slate-600 hover:text-primary transition-colors uppercase tracking-widest" href="/features">
            Features
          </Link>
          <Link className="text-sm font-black text-slate-600 hover:text-primary transition-colors uppercase tracking-widest" href="/pricing">
            Pricing
          </Link>
          <Link className="text-sm font-black text-slate-600 hover:text-primary transition-colors uppercase tracking-widest" href="/dashboard">
            Dashboard
          </Link>
          <div className="h-8 w-[1px] bg-slate-200" />
          <Link className="text-sm font-black bg-slate-900 text-white px-6 py-2.5 rounded-xl hover:bg-primary transition-all shadow-xl shadow-slate-900/10 hover:shadow-primary/20" href="/login">
            LOGIN
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative w-full pt-20 pb-32 lg:pt-32 lg:pb-48 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/5 blur-[120px] rounded-full" />
          </div>

          <div className="container px-6 mx-auto">
            <div className="flex flex-col items-center max-w-4xl mx-auto text-center space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary animate-bounce-subtle">
                <Star className="h-4 w-4 fill-current" />
                <span className="text-xs font-black uppercase tracking-widest">Next Generation POS ✨</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 leading-[1.1]">
                Revolutionize Your <span className="text-gradient">Retail Space</span>
              </h1>
              
              <p className="text-lg md:text-xl text-slate-600 font-medium max-w-2xl leading-relaxed">
                Empower your business with a world-class billing system. Designed for speed, built for reliability, and optimized for maximum growth.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link
                  href="/register"
                  className="inline-flex h-14 items-center justify-center rounded-2xl bg-slate-900 px-10 text-base font-black text-white shadow-2xl shadow-slate-900/20 transition-all hover:bg-primary hover:-translate-y-1 active:scale-95"
                >
                  Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  href="/features"
                  className="inline-flex h-14 items-center justify-center rounded-2xl bg-white border-2 border-slate-100 px-10 text-base font-black text-slate-900 transition-all hover:border-primary/20 hover:bg-slate-50"
                >
                  Explore Capabilities
                </Link>
              </div>

              {/* Floating Dashboard Preview Fragment */}
              <div className="mt-16 w-full relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-purple-600 rounded-[2.5rem] blur opacity-10 group-hover:opacity-20 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative bg-white border border-slate-200 rounded-[2rem] shadow-2xl overflow-hidden aspect-video transform group-hover:scale-[1.01] transition-transform duration-500">
                  <div className="h-12 bg-slate-50 border-b flex items-center px-6 gap-2">
                    <div className="flex gap-1.5">
                      <div className="h-3 w-3 rounded-full bg-slate-200" />
                      <div className="h-3 w-3 rounded-full bg-slate-200" />
                      <div className="h-3 w-3 rounded-full bg-slate-200" />
                    </div>
                    <div className="ml-4 h-5 w-48 bg-slate-200 rounded-full" />
                  </div>
                  <div className="p-8 grid grid-cols-12 gap-6 h-full">
                    <div className="col-span-3 space-y-4">
                        <div className="h-32 bg-slate-100 rounded-3xl" />
                        <div className="h-20 bg-slate-100 rounded-2xl" />
                        <div className="h-20 bg-slate-100 rounded-2xl" />
                    </div>
                    <div className="col-span-9 space-y-6">
                        <div className="flex justify-between items-center">
                            <div className="h-8 w-48 bg-primary/10 rounded-xl" />
                            <div className="h-8 w-24 bg-slate-100 rounded-xl" />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="h-32 bg-slate-50 border border-dashed rounded-3xl" />
                            <div className="h-32 bg-slate-50 border border-dashed rounded-3xl" />
                            <div className="h-32 bg-slate-50 border border-dashed rounded-3xl" />
                        </div>
                        <div className="h-64 bg-slate-100 rounded-3xl" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-24 bg-white relative overflow-hidden">
          <div className="container px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-6 text-center max-w-3xl mx-auto mb-20">
              <h2 className="text-4xl md:text-6xl font-black tracking-tight text-slate-900 leading-tight">
                Everything you need to <span className="text-primary italic font-serif">Dominate</span>
              </h2>
              <p className="text-lg text-slate-500 font-medium">
                We&apos;ve spent thousands of hours refining our workflow so you can focus on what matters: your customers.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { icon: ShoppingCart, color: 'bg-blue-500', title: 'Ultra-Fast POS', desc: 'Hardware-accelerated billing interface that works offline and syncs instantly.' },
                { icon: Shield, color: 'bg-slate-900', title: 'Inventory Intel', desc: 'Predictive stock management with AI-driven low stock alerts and automated ordering.' },
                { icon: Users, color: 'bg-purple-600', title: 'Customer Magic', desc: 'Built-in CRM to track loyalty, feedback, and personalized marketing at scale.' },
                { icon: LayoutDashboard, color: 'bg-emerald-500', title: 'Actionable Insights', desc: 'Beautiful, deep-dive analytics that help you spot trends before they become obvious.' },
                { icon: Zap, color: 'bg-amber-500', title: 'Rapid Deployment', desc: 'Set up your entire business hub in under 5 minutes with our instant sync technology.' },
                { icon: Globe, color: 'bg-blue-600', title: 'Multi-Store Control', desc: 'Sync your entire chain across locations with centralized global settings.' },
              ].map((f, i) => (
                <div key={i} className="premium-card p-10 group cursor-default">
                  <div className={`h-14 w-14 ${f.color} rounded-2xl flex items-center justify-center mb-8 shadow-2xl shadow-black/10 group-hover:scale-110 transition-transform`}>
                    <f.icon className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-4 group-hover:text-primary transition-colors">{f.title}</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{f.desc}</p>
                  <div className="mt-6 flex items-center gap-2 text-primary font-black text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                    Learn More <ChevronRight className="h-3 w-3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 bg-slate-50">
           <PricingSection />
        </section>
      </main>

      <footer className="bg-white border-t border-slate-100 py-12 px-6 lg:px-12">
        <div className="container mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="flex flex-col gap-4">
                    <Link className="flex items-center font-black text-xl tracking-tighter" href="/">
                        <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center mr-2">
                             <Zap className="h-5 w-5 text-white fill-current" />
                        </div> 
                        BillingPro
                    </Link>
                    <p className="text-slate-500 text-sm font-medium max-w-xs">
                        Building the future of retail commerce for businesses that refuse to settle.
                    </p>
                </div>
                <div className="flex gap-12 font-black text-xs uppercase tracking-widest">
                    <div className="flex flex-col gap-4">
                        <span className="text-slate-900">Product</span>
                        <Link href="/features" className="text-slate-500 hover:text-primary">Features</Link>
                        <Link href="/pricing" className="text-slate-500 hover:text-primary">Pricing</Link>
                    </div>
                    <div className="flex flex-col gap-4">
                        <span className="text-slate-900">Company</span>
                        <Link href="#" className="text-slate-500 hover:text-primary">About</Link>
                        <Link href="#" className="text-slate-500 hover:text-primary">Legal</Link>
                    </div>
                </div>
            </div>
            <div className="mt-12 pt-8 border-t border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-slate-400">
                <p>© 2026 BillingPro SaaS. Premium Experience. Global Reach.</p>
                <div className="flex gap-6">
                    <Link href="#" className="hover:text-slate-900">Twitter</Link>
                    <Link href="#" className="hover:text-slate-900">Instagram</Link>
                    <Link href="#" className="hover:text-slate-900">LinkedIn</Link>
                </div>
            </div>
        </div>
      </footer>
    </div>
  );
}

