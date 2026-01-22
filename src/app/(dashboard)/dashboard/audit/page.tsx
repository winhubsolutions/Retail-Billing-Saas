"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import {
  ShieldCheck,
  Search,
  Filter,
  Loader2,
  Calendar,
  User,
  Activity,
  History,
  Terminal,
  ShieldAlert,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface AuditLog {
  id: string;
  action: string;
  entity: string;
  metadata: any;
  createdAt: string;
  user: {
    name: string;
    email: string;
    role: string;
  } | null;
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterEntity, setFilterEntity] = useState("ALL");

  useEffect(() => {
    fetchLogs();
  }, [filterEntity]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await axios.get<AuditLog[]>("/api/audit", {
        params: {
          entity: filterEntity === "ALL" ? undefined : filterEntity,
        }
      });
      setLogs(res.data);
    } catch (error) {
      console.error("Audit log fetch failed", error);
      toast.error("Security vault synchronization failure");
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => 
    log.action.toLowerCase().includes(search.toLowerCase()) ||
    log.entity.toLowerCase().includes(search.toLowerCase()) ||
    log.user?.name.toLowerCase().includes(search.toLowerCase())
  );

  const entities = ["ALL", "POS", "CATALOG", "FINANCE", "AUTH", "SYSTEM"];

  if (loading && logs.length === 0) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center space-y-6">
         <div className="relative">
            <div className="h-20 w-20 rounded-[2.5rem] border-4 border-slate-900/10 border-t-slate-900 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
                <ShieldAlert className="h-8 w-8 text-slate-900 animate-pulse" />
            </div>
         </div>
         <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em]">Decrypting Forensic Vault...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20 max-w-7xl mx-auto px-4 animate-in fade-in duration-700">
      <PageHeader
        title="Forensic Audit Trail"
        description="Monitor every sensitive operation across your enterprise infrastructure with high-fidelity telemetry."
      />

      {/* Control Bar */}
      <div className="flex flex-col md:flex-row gap-6 items-center justify-between bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
         <div className="relative flex-1 w-full">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input 
               type="text" 
               placeholder="Search by action, actor or entity..."
               className="w-full pl-16 pr-8 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:ring-4 focus:ring-slate-900/5 outline-none transition-all"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
            />
         </div>
         <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="flex items-center gap-2 overflow-x-auto scroller-hide bg-slate-50 dark:bg-slate-800 p-2 rounded-[1.5rem]">
               {entities.map(entity => (
                 <button
                   key={entity}
                   onClick={() => setFilterEntity(entity)}
                   className={cn(
                     "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                     filterEntity === entity 
                       ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" 
                       : "text-slate-400 hover:text-slate-900 dark:hover:text-white"
                   )}
                 >
                    {entity}
                 </button>
               ))}
            </div>
         </div>
      </div>

      {/* Audit Feed */}
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden min-h-[60vh] relative">
         <div className="p-10 border-b border-slate-100 dark:border-slate-800 bg-slate-50/10 flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="h-12 w-12 bg-slate-900 rounded-2xl flex items-center justify-center">
                  <Terminal className="h-6 w-6 text-white" />
               </div>
               <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Security Timeline</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Immutable record of state mutations</p>
               </div>
            </div>
            <div className="flex items-center gap-3">
               <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vault active</span>
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                     <th className="px-10 py-6">Actor / Identity</th>
                     <th className="px-10 py-6">Operation Descriptor</th>
                     <th className="px-10 py-6">Context Entity</th>
                     <th className="px-10 py-6">Identity Logic</th>
                     <th className="px-10 py-6 text-right">Synchronization</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="group hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-all">
                       <td className="px-10 py-8">
                          <div className="flex items-center gap-4">
                             <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center relative group-hover:scale-110 transition-transform">
                                <User className="h-5 w-5 text-slate-400" />
                                {log.user?.role === 'SAAS_ADMIN' && (
                                   <div className="absolute -top-1 -right-1 h-3 w-3 bg-blue-500 rounded-full border-2 border-white dark:border-slate-900" />
                                )}
                             </div>
                             <div>
                                <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">{log.user?.name || 'System Actor'}</p>
                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{log.user?.role || 'CORE_PROCESS'}</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-10 py-8">
                          <div className="inline-flex items-center gap-3 px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-transparent group-hover:border-slate-200 dark:group-hover:border-slate-700 transition-all">
                             <Activity className="h-3 w-3 text-slate-900 dark:text-white" />
                             <span className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white">{log.action.replace(/_/g, ' ')}</span>
                          </div>
                       </td>
                       <td className="px-10 py-8">
                          <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg text-[9px] font-black uppercase tracking-widest">
                             {log.entity}
                          </span>
                       </td>
                       <td className="px-10 py-8 max-w-xs">
                          <div className="flex flex-col gap-1">
                             <p className="text-[10px] font-bold text-slate-500 line-clamp-1 uppercase tracking-tighter">
                                {JSON.stringify(log.metadata)}
                             </p>
                             <div className="flex items-center gap-2 opacity-50">
                                <span className="text-[8px] font-black uppercase tracking-widest">IP: {log.metadata?.ip || 'SECURE_VPN'}</span>
                             </div>
                          </div>
                       </td>
                       <td className="px-10 py-8 text-right font-mono">
                          <div className="flex flex-col items-end">
                             <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase">{format(new Date(log.createdAt), 'PPP')}</span>
                             <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">{format(new Date(log.createdAt), 'HH:mm:ss.SSS')}</span>
                          </div>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>

            {filteredLogs.length === 0 && !loading && (
               <div className="p-32 text-center flex flex-col items-center animate-in fade-in zoom-in duration-500">
                  <div className="h-20 w-20 rounded-[2rem] bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-6">
                     <History className="h-10 w-10 text-slate-200" />
                  </div>
                  <h4 className="text-xl font-black text-slate-400 uppercase tracking-widest">No Security Traffic</h4>
                  <p className="text-[10px] text-slate-300 font-bold uppercase tracking-[0.3em] mt-2">Historical vault is current empty for this sector.</p>
               </div>
            )}
         </div>
         
         {loading && (
            <div className="absolute inset-x-0 bottom-0 top-[120px] bg-white/50 dark:bg-slate-900/50 backdrop-blur-[2px] z-10 flex items-center justify-center transition-all duration-500">
               <Loader2 className="h-10 w-10 text-slate-900 animate-spin" />
            </div>
         )}
      </div>
    </div>
  );
}
