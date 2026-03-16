"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { ChartCard } from "./ChartCard";
import { Sparkles, TrendingUp, Lightbulb, AlertTriangle, ShieldAlert, MessageSquareText, Bookmark, Copy, Check } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function DashboardView() {
  const { currentDashboard, error, vault, toggleBookmark } = useStore();
  const query = currentDashboard?.query || "";

  const CopyBtn = ({ text, size = 14 }: { text: string, size?: number }) => {
    const [copied, setCopied] = useState(false);
    return (
      <button 
        onClick={() => {
          if (!text) return;
          navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        title="Copy to clipboard"
        className={cn(
          "p-2 rounded-xl transition-all duration-200 hover:scale-110",
          copied ? "text-emerald-500 bg-emerald-500/10" : "text-muted-foreground hover:bg-accent"
        )}
      >
        {copied ? <Check size={size} /> : <Copy size={size} />}
      </button>
    );
  };

  const isBookmarked = (type: string) => vault.some(v => v.query === query && v.type === type);

  const handleToggle = (type: string, content: any) => {
    toggleBookmark({ query, type, content });
  };

  if (error) return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-destructive/10 border-2 border-destructive/20 p-8 rounded-3xl text-center space-y-4 max-w-2xl mx-auto my-12"
    >
      <div className="w-16 h-16 bg-destructive/20 rounded-full flex items-center justify-center text-destructive mx-auto shadow-inner">
        <AlertTriangle size={32} />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-bold text-foreground antialiased">Data Insight Unavailable</h3>
        <p className="text-muted-foreground leading-relaxed italic antialiased">
          &quot;{error}&quot;
        </p>
      </div>
      <p className="text-xs text-muted-foreground pt-4 border-t border-destructive/10">
        Try rephrasing your question or checking if the data exists in your dataset.
      </p>
    </motion.div>
  );

  if (!currentDashboard) return null;

  const { chart, insights } = currentDashboard;

  const cardVariants: any = {
    hidden: { opacity: 0, y: 24 },
    visible: (i: number) => ({
      opacity: 1, y: 0,
      transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" }
    })
  };

  return (
    <div className="space-y-6 animate-in">
      {/* AI Analyst Response Card */}
      {insights?.direct_answer && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/5 via-primary/[0.02] to-transparent p-6 group"
        >
          {/* Decorative background elements */}
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-500/5 rounded-full blur-2xl" />
          
          <div className="relative z-10 flex gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-indigo-500/25">
              <MessageSquareText size={22} />
            </div>
            <div className="space-y-2 flex-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-primary uppercase tracking-[0.2em]">AI Analyst Response</h4>
                  <Sparkles size={12} className="text-primary animate-pulse" />
                </div>
                <div className="flex gap-1">
                  <CopyBtn text={insights.direct_answer} size={15} />
                  <button 
                    onClick={() => handleToggle('response', insights.direct_answer)}
                    className={cn(
                      "p-2 rounded-xl transition-all duration-200 hover:scale-110",
                      isBookmarked('response') ? "text-primary bg-primary/20" : "text-muted-foreground hover:bg-primary/10"
                    )}
                  >
                    <Bookmark size={15} fill={isBookmarked('response') ? "currentColor" : "none"} />
                  </button>
                </div>
              </div>
              <p className="text-[15px] font-medium leading-relaxed text-foreground/90">
                {insights.direct_answer}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Chart Section */}
      <ChartCard config={chart?.config} data={chart?.data} />

      {/* Insight Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Explanation */}
        <motion.div 
          custom={0}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="bg-card rounded-2xl border border-border/50 p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-cyan-500/10 rounded-xl flex items-center justify-center">
                <Sparkles size={18} className="text-blue-500" />
              </div>
              <h4 className="font-bold text-sm text-foreground">Explanation</h4>
            </div>
            <div className="flex gap-1">
              <CopyBtn text={insights?.explain_chart || ""} />
              <button 
                onClick={() => handleToggle('explanation', insights?.explain_chart)}
                className={cn(
                  "p-2 rounded-xl transition-all duration-200 hover:scale-110",
                  isBookmarked('explanation') ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-accent"
                )}
              >
                <Bookmark size={14} fill={isBookmarked('explanation') ? "currentColor" : "none"} />
              </button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{insights?.explain_chart || "No explanation available."}</p>
        </motion.div>

        {/* Key Insights */}
        <motion.div 
          custom={1}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="bg-card rounded-2xl border border-border/50 p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500/20 to-green-500/10 rounded-xl flex items-center justify-center">
                <TrendingUp size={18} className="text-emerald-500" />
              </div>
              <h4 className="font-bold text-sm text-foreground">Key Insights</h4>
            </div>
            <div className="flex gap-1">
              <CopyBtn text={(insights?.key_insights || []).join('\n')} />
              <button 
                onClick={() => handleToggle('key_insight', insights?.key_insights)}
                className={cn(
                  "p-2 rounded-xl transition-all duration-200 hover:scale-110",
                  isBookmarked('key_insight') ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-accent"
                )}
              >
                <Bookmark size={14} fill={isBookmarked('key_insight') ? "currentColor" : "none"} />
              </button>
            </div>
          </div>
          <ul className="text-xs text-muted-foreground space-y-2">
            {(insights?.key_insights || []).map((insight: string, i: number) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                <span className="leading-relaxed">{insight}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Opportunities */}
        <motion.div 
          custom={2}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="bg-card rounded-2xl border border-border/50 p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500/20 to-yellow-500/10 rounded-xl flex items-center justify-center">
                <Lightbulb size={18} className="text-amber-500" />
              </div>
              <h4 className="font-bold text-sm text-foreground">Opportunities</h4>
            </div>
            <div className="flex gap-1">
              <CopyBtn text={(insights?.opportunities || []).join('\n')} />
              <button 
                onClick={() => handleToggle('opportunity', insights?.opportunities)}
                className={cn(
                  "p-2 rounded-xl transition-all duration-200 hover:scale-110",
                  isBookmarked('opportunity') ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-accent"
                )}
              >
                <Bookmark size={14} fill={isBookmarked('opportunity') ? "currentColor" : "none"} />
              </button>
            </div>
          </div>
          <ul className="text-xs text-muted-foreground space-y-2">
            {(insights?.opportunities || []).map((opp: string, i: number) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                <span className="leading-relaxed">{opp}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Risks */}
        <motion.div 
          custom={3}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="bg-card rounded-2xl border border-border/50 p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-rose-500/20 to-red-500/10 rounded-xl flex items-center justify-center">
                <ShieldAlert size={18} className="text-rose-500" />
              </div>
              <h4 className="font-bold text-sm text-foreground">Risks</h4>
            </div>
            <div className="flex gap-1">
              <CopyBtn text={(insights?.risks || []).join('\n')} />
              <button 
                onClick={() => handleToggle('risk', insights?.risks)}
                className={cn(
                  "p-2 rounded-xl transition-all duration-200 hover:scale-110",
                  isBookmarked('risk') ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-accent"
                )}
              >
                <Bookmark size={14} fill={isBookmarked('risk') ? "currentColor" : "none"} />
              </button>
            </div>
          </div>
          <ul className="text-xs text-muted-foreground space-y-2">
            {(insights?.risks || []).map((risk: string, i: number) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 flex-shrink-0" />
                <span className="leading-relaxed">{risk}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
