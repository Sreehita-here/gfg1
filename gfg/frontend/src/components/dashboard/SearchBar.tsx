"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { Search, Send, Loader2, MessageSquare } from "lucide-react";
import axios from "axios";
import { cn } from "@/lib/utils";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const { dataset, setLoading, isLoading, setCurrentDashboard, addToHistory, setError, currentQuery } = useStore();

  const runQuery = async (q: string) => {
    if (!q.trim() || !dataset) return;
    setLoading(true);
    try {
      const chartRes = await axios.post("http://127.0.0.1:8000/api/generate-charts", { query: q });
      
      if (chartRes.data.error) {
        setError(chartRes.data.error);
        return;
      }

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
        timestamp: new Date().toISOString()
      };

      setCurrentDashboard(result);
      addToHistory(result);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 404) {
        setError("Session expired. Please re-upload your dataset.");
        useStore.getState().clearDataset();
      } else {
        setError("An error occurred while processing your query.");
      }
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => {
    if (currentQuery) {
      setQuery(currentQuery);
      runQuery(currentQuery);
      useStore.setState({ currentQuery: null });
    }
  }, [currentQuery]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim() || !dataset || isLoading) return;
    await runQuery(query);
    setQuery("");
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <form 
        onSubmit={handleSearch}
        className="relative group"
      >
        <div className="absolute inset-y-0 left-4 flex items-center text-muted-foreground group-focus-within:text-primary transition-colors">
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dataset ? "Ask a question about your data..." : "Upload a dataset to start chatting"}
          disabled={!dataset || isLoading}
          className="w-full h-14 pl-12 pr-16 rounded-2xl bg-card border-2 border-transparent focus:border-primary/50 shadow-lg outline-none transition-all disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!query.trim() || isLoading}
          className="absolute right-2 top-2 h-10 w-10 bg-primary text-primary-foreground rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}

export function RecommendedQuestions() {
  const { recommendedQuestions, isLoading, setLoading, setCurrentDashboard, addToHistory, dataset, setError } = useStore();

  const askQuestion = async (q: string) => {
    if (isLoading || !dataset) return;
    setLoading(true);
    try {
      const chartRes = await axios.post("http://127.0.0.1:8000/api/generate-charts", { query: q });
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
        timestamp: new Date().toISOString()
      };

      setCurrentDashboard(result);
      addToHistory(result);
    } catch (err: any) {
      console.error(err);
      if (err.response?.status === 404) {
        setError("Session expired. Please re-upload your dataset.");
        useStore.getState().clearDataset();
      } else {
        setError("An error occurred while processing your query.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!recommendedQuestions.length || !dataset) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-4xl mx-auto">
      {recommendedQuestions.map((q, i) => (
        <button
          key={i}
          onClick={() => askQuestion(q)}
          disabled={isLoading}
          className="flex items-start gap-3 p-4 rounded-xl border bg-card hover:bg-accent hover:border-primary/50 transition-all text-left group"
        >
          <div className="mt-1 w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
            <MessageSquare size={14} />
          </div>
          <span className="text-sm font-medium leading-tight">{q}</span>
        </button>
      ))}
    </div>
  );
}
