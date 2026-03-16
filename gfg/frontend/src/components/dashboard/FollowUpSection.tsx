"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { Search, ChevronRight, Sparkles, Loader2 } from "lucide-react";
import axios from "axios";
import { motion } from "framer-motion";

export function FollowUpSection() {
  const { currentDashboard, setLoading, isLoading, setCurrentDashboard, addToHistory, setError } = useStore();
  const [query, setQuery] = useState("");

  if (!currentDashboard) return null;

  const suggestions = [
    "Compare the top two categories",
    "Show the monthly trend for the leader",
    "Identify outliers in this data",
    "What is the percentage contribution?"
  ];

  const handleFollowUp = async (q: string) => {
    setLoading(true);
    try {
      const chartRes = await axios.post("http://127.0.0.1:8000/api/generate-charts", { 
        query: q,
        context: { original_query: currentDashboard.query }
      });
      
      const insightRes = await axios.post("http://127.0.0.1:8000/api/generate-insights", {
        data: chartRes.data.data,
        query: q
      });

      const result = {
        query: q,
        chart: {
          config: chartRes.data.config || chartRes.data,
          data: chartRes.data.data
        },
        insights: insightRes.data,
        timestamp: new Date().toISOString(),
        parent_query: currentDashboard.query
      };

      setCurrentDashboard(result);
      addToHistory(result);
      setQuery("");
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 404) {
        setError("Session expired. Please re-upload your dataset.");
        useStore.getState().clearDataset();
      } else {
        setError("An error occurred while processing your follow-up.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pt-12 border-t mt-12">
      <div className="flex items-center gap-3">
        <Sparkles size={20} className="text-primary" />
        <h3 className="text-xl font-bold">Further Analysis</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground font-medium">Ask a follow-up question about this analysis...</p>
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Which region grew the fastest?"
              className="w-full h-12 pl-4 pr-12 rounded-xl bg-card border focus:border-primary outline-none transition-all"
              onKeyDown={(e) => e.key === 'Enter' && handleFollowUp(query)}
            />
            <button 
              onClick={() => handleFollowUp(query)}
              disabled={isLoading || !query.trim()}
              className="absolute right-2 top-2 h-8 w-8 bg-primary text-primary-foreground rounded-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="animate-spin" size={14} /> : <ChevronRight size={18} />}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground font-medium">Recommended explorations</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleFollowUp(s)}
                disabled={isLoading}
                className="text-xs font-medium px-3 py-2 bg-accent/50 hover:bg-primary hover:text-primary-foreground border rounded-full transition-all text-left"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
