"use client";

import { useStore } from "@/store/useStore";
import { Sidebar } from "@/components/layout/Sidebar";
import { UploadPanel } from "@/components/upload/UploadPanel";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { FollowUpSection } from "@/components/dashboard/FollowUpSection";
import { SearchBar, RecommendedQuestions } from "@/components/dashboard/SearchBar";
import { Loader2, Database, Table, BarChart3, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const LOADING_MESSAGES = [
  "Analyzing dataset...",
  "Detecting patterns...",
  "Generating visualizations...",
  "Preparing insights...",
  "Detecting trends...",
  "Building dashboard..."
];

export default function Home() {
  const { dataset, schema, isLoading, currentDashboard } = useStore();
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto bg-background p-8">
        <div className="max-w-6xl mx-auto space-y-12">
          
          {/* Header & Dataset Info */}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight">InsightFlow</h1>
              {dataset ? (
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Database size={14} /> {dataset}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Table size={14} /> {schema?.rows?.toLocaleString()} rows
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground">Upload your data to start AI-powered exploration</p>
              )}
            </div>
          </div>

          {!dataset && !isLoading && (
            <div className="flex flex-col items-center justify-center pt-12">
              <UploadPanel />
            </div>
          )}

          <AnimatePresence mode="wait">
            {isLoading && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center justify-center p-20 space-y-6"
              >
                <div className="relative">
                  <Loader2 className="animate-spin text-primary" size={64} />
                  <BarChart3 className="absolute inset-0 m-auto text-primary/50" size={24} />
                </div>
                <div className="space-y-1 text-center">
                  <p className="text-xl font-medium animate-pulse">{LOADING_MESSAGES[loadingMsgIdx]}</p>
                  <p className="text-sm text-muted-foreground">This may take a few seconds</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!isLoading && dataset && (
            <div className="space-y-12 pb-20">
              {/* Question Area */}
              <div className="space-y-8">
                <SearchBar />
                {!currentDashboard && <RecommendedQuestions />}
              </div>

              {/* Dashboard */}
              <DashboardView />
              
              {/* Follow-up Exploration */}
              <FollowUpSection />
              
              {/* Dataset Overview */}
              {schema && (
                <motion.div 
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-card/50 border border-border/50 rounded-3xl p-6 space-y-5"
                >
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500/20 to-purple-500/10 rounded-xl flex items-center justify-center">
                          <Database size={18} className="text-indigo-500" />
                        </div>
                        <div>
                          <h2 className="font-bold text-foreground">Dataset Overview</h2>
                          <p className="text-xs text-muted-foreground">{schema.rows?.toLocaleString()} rows · {schema.columns?.length} columns</p>
                        </div>
                      </div>
                   </div>

                   {/* Column Cards */}
                   <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                     {schema.columns?.map((col: string) => {
                       const dtype = schema.data_types?.[col] || "unknown";
                       const missing = schema.missing_values?.[col] || 0;
                       const sample = schema.sample_data?.[0]?.[col];
                       const isNumeric = dtype.includes("int") || dtype.includes("float");
                       
                       return (
                         <div key={col} className="p-3 border border-border/50 rounded-xl bg-background/50 hover:bg-accent/30 transition-colors space-y-2">
                           <p className="text-xs font-bold text-foreground truncate" title={col}>{col}</p>
                           <div className="flex items-center gap-2">
                             <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                               isNumeric 
                                 ? 'bg-blue-500/10 text-blue-500' 
                                 : 'bg-emerald-500/10 text-emerald-500'
                             }`}>
                               {dtype}
                             </span>
                             {missing > 0 && (
                               <span className="text-[10px] text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded-md font-medium">
                                 {missing} missing
                               </span>
                             )}
                           </div>
                           {sample !== undefined && sample !== null && (
                             <p className="text-[11px] text-muted-foreground truncate" title={String(sample)}>
                               e.g. <span className="font-medium text-foreground/70">{String(sample)}</span>
                             </p>
                           )}
                         </div>
                       );
                     })}
                   </div>

                   {/* Sample Data Preview */}
                   {schema.sample_data && schema.sample_data.length > 0 && (
                     <div className="space-y-2">
                       <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Sample Data (First 5 Rows)</h3>
                       <div className="overflow-x-auto rounded-xl border border-border/50">
                         <table className="w-full text-xs">
                           <thead>
                             <tr className="bg-accent/30">
                               {schema.columns?.map((col: string) => (
                                 <th key={col} className="text-left p-2 font-bold text-foreground whitespace-nowrap border-b border-border/30">
                                   {col}
                                 </th>
                               ))}
                             </tr>
                           </thead>
                           <tbody>
                             {schema.sample_data.map((row: any, i: number) => (
                               <tr key={i} className="hover:bg-accent/20 transition-colors">
                                 {schema.columns?.map((col: string) => (
                                   <td key={col} className="p-2 text-muted-foreground whitespace-nowrap border-b border-border/10 max-w-[150px] truncate" title={String(row[col] ?? '')}>
                                     {String(row[col] ?? '—')}
                                   </td>
                                 ))}
                               </tr>
                             ))}
                           </tbody>
                         </table>
                       </div>
                     </div>
                   )}
                </motion.div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
