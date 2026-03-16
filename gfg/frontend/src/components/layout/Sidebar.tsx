"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { 
  History, 
  Bookmark, 
  Sun, 
  Moon, 
  LayoutDashboard,
  PlusCircle,
  Search
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const { theme, toggleTheme, history, vault } = useStore();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredHistory = history.filter((item: any) => 
    item.query.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTimestamp = (isoString?: string) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const time = date.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${day} ${month} ${year}, ${time}`;
  };

  const handleHistoryClick = (query: string) => {
    // We will listen for this or expose a global re-run function.
    // Setting it in useStore as `currentQuery` will let a listener in SearchBar or Dashboard view pick it up and run it.
    useStore.setState({ currentQuery: query });
  };

  return (
    <div className="flex flex-col h-screen w-64 border-r bg-card/50 backdrop-blur-xl">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
          IF
        </div>
        <h1 className="font-bold text-lg tracking-tight">InsightFlow BI</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 space-y-6">
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2">Navigation</label>
          <div className="mt-2 space-y-1">
            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg bg-accent text-accent-foreground font-medium">
              <LayoutDashboard size={18} />
              Dashboard
            </button>
            <button 
              onClick={() => useStore.getState().clearDataset()}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-accent/50 text-muted-foreground hover:text-foreground transition-colors"
            >
              <PlusCircle size={18} />
              New Analysis
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between px-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">History</label>
            <History size={14} className="text-muted-foreground" />
          </div>
          
          <div className="px-2 mt-3 mb-2 relative">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search history..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-8 pl-8 pr-3 text-xs rounded-md bg-accent/50 border border-transparent focus:border-primary/50 outline-none transition-all"
            />
          </div>

          <div className="mt-2 space-y-1">
            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground px-2 italic">No recent queries</p>
            ) : filteredHistory.length === 0 ? (
              <p className="text-xs text-muted-foreground px-2 italic">No matching questions found.</p>
            ) : (
              filteredHistory.map((item: any, i: number) => (
                <button 
                  key={i} 
                  onClick={() => handleHistoryClick(item.query)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-accent/50 text-muted-foreground hover:text-foreground transition-colors group"
                >
                  <div className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                    {item.query}
                  </div>
                  {item.timestamp && (
                    <div className="text-[10px] text-muted-foreground/70 mt-1">
                      Asked on: {formatTimestamp(item.timestamp)}
                    </div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between px-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Insight Vault</label>
            <Bookmark size={14} className="text-muted-foreground" />
          </div>
          <div className="mt-4 space-y-4">
            {vault.length === 0 ? (
              <p className="text-xs text-muted-foreground px-2 italic">Save insights to view here</p>
            ) : (
              Object.entries(
                vault.reduce((acc: any, item: any) => {
                  if (!acc[item.query]) acc[item.query] = [];
                  acc[item.query].push(item);
                  return acc;
                }, {})
              ).map(([query, items]: [string, any], i: number) => (
                <div key={i} className="space-y-2">
                  <div className="px-2">
                    <p className="text-[11px] font-bold text-foreground leading-tight line-clamp-2">
                      {query}
                    </p>
                  </div>
                  <div className="space-y-1 pl-2 border-l-2 border-primary/20 ml-2">
                    {items.map((item: any) => (
                      <button 
                        key={item.id}
                        className="w-full text-left px-2 py-1.5 rounded-md hover:bg-accent/50 group transition-colors flex items-center gap-2"
                      >
                        <span className="text-[10px] font-bold text-primary uppercase shrink-0">
                          {item.type.replace('_', ' ')}:
                        </span>
                        <span className="text-[10px] text-muted-foreground truncate italic">
                          {typeof item.content === 'string' ? item.content : 'Visualization'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="p-4 border-t space-y-2">
        <button 
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-accent transition-colors text-sm font-medium"
        >
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
          </div>
          <div className={cn(
            "w-8 h-4 rounded-full relative transition-colors bg-muted",
            theme === 'dark' && "bg-primary"
          )}>
            <div className={cn(
              "absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform",
              theme === 'dark' && "translate-x-4"
            )} />
          </div>
        </button>
      </div>
    </div>
  );
}
