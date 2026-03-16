"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { 
  BarChart, Bar, 
  LineChart, Line, 
  PieChart, Pie, 
  XAxis, YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  AreaChart,
  Area,
  Legend,
  RadialBarChart,
  RadialBar,
  ScatterChart,
  Scatter
} from "recharts";
import { cn } from "@/lib/utils";
import { Download, Maximize2, Info, BarChart3, Bookmark, Copy, Check } from "lucide-react";
import { motion } from "framer-motion";

const COLORS = [
  "#6366f1", "#8b5cf6", "#a855f7", "#d946ef", 
  "#ec4899", "#f43f5e", "#f97316", "#eab308",
  "#22c55e", "#14b8a6", "#06b6d4", "#3b82f6"
];

const GRADIENT_PAIRS = [
  { start: "#6366f1", end: "#8b5cf6" },
  { start: "#3b82f6", end: "#06b6d4" },
  { start: "#8b5cf6", end: "#d946ef" },
  { start: "#14b8a6", end: "#22c55e" },
];

interface ChartCardProps {
  config: any;
  data: any[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover/95 backdrop-blur-xl border border-border/50 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs font-semibold text-foreground mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-sm font-bold" style={{ color: entry.color || COLORS[0] }}>
          {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
        </p>
      ))}
    </div>
  );
};

export function ChartCard({ config, data }: ChartCardProps) {
  const { toggleBookmark, vault, currentDashboard } = useStore();
  const query = currentDashboard?.query || "";
  const [isMounted, setIsMounted] = useState(false);
  
  useEffect(() => {
    setIsMounted(true);
  }, []);
  
  const CopyBtn = ({ text, size = 15 }: { text: string, size?: number }) => {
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
          copied ? "text-emerald-500 bg-emerald-500/10" : "hover:bg-accent text-muted-foreground"
        )}
      >
        {copied ? <Check size={size} /> : <Copy size={size} />}
      </button>
    );
  };

  const isBookmarked = vault.some((v: any) => v.query === query && v.type === 'chart');

  const handleBookmark = () => {
    toggleBookmark({
      query,
      type: 'chart',
      content: { config, data }
    });
  };
  if (!config) return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="bg-card/50 backdrop-blur-sm rounded-3xl border border-dashed border-border/50 p-12 flex items-center justify-center min-h-[420px]"
    >
      <div className="text-center space-y-3">
        <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto">
          <BarChart3 size={28} className="text-muted-foreground" />
        </div>
        <p className="text-muted-foreground text-sm">Chart configuration is missing.</p>
      </div>
    </motion.div>
  );

  const { 
    chart_type = "bar", 
    title = "Analysis Results", 
    x_axis = "", 
    y_axis = "", 
    reasoning = "AI analysis provided" 
  } = config;

  if (!data || data.length === 0) return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }}
      className="bg-card/50 backdrop-blur-sm rounded-3xl border border-dashed border-border/50 p-12 flex items-center justify-center min-h-[420px]"
    >
      <div className="text-center space-y-4 max-w-sm px-6">
        <div className="w-16 h-16 bg-muted/50 rounded-2xl flex items-center justify-center mx-auto ring-1 ring-border/50">
          <BarChart3 size={28} className="text-muted-foreground/60" />
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-foreground antialiased">{title}</h3>
          <p className="text-muted-foreground text-xs leading-relaxed">
            The query was successful, but the generated SQL didn't return any data points. Try adjusting your question.
          </p>
        </div>
      </div>
    </motion.div>
  );

  const gradientId = "chartGradient";
  const grad = GRADIENT_PAIRS[0];

  const renderChart = () => {
    switch (chart_type) {
      case "bar":
        return (
          <BarChart data={data} barCategoryGap="20%">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={grad.start} stopOpacity={1} />
                <stop offset="100%" stopColor={grad.end} stopOpacity={0.8} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.3} />
            <XAxis 
              dataKey={x_axis} 
              fontSize={11} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
              dy={8}
            />
            <YAxis 
              fontSize={11} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={(v) => typeof v === 'number' ? v.toLocaleString() : v}
              dx={-4}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--accent))', opacity: 0.3 }} />
            <Bar 
              dataKey={y_axis} 
              fill={`url(#${gradientId})`} 
              radius={[8, 8, 0, 0]} 
              maxBarSize={60}
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
            />
          </BarChart>
        );
      case "line":
        return (
          <LineChart data={data}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={grad.start} stopOpacity={1} />
                <stop offset="100%" stopColor={grad.end} stopOpacity={1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.3} />
            <XAxis dataKey={x_axis} fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} dy={8} />
            <YAxis fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => typeof v === 'number' ? v.toLocaleString() : v} />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey={y_axis} 
              stroke={`url(#${gradientId})`}
              strokeWidth={3} 
              dot={{ r: 5, fill: grad.start, stroke: '#fff', strokeWidth: 2 }} 
              activeDot={{ r: 8, fill: grad.end, stroke: '#fff', strokeWidth: 3, className: "drop-shadow-lg" }}
              animationBegin={0}
              animationDuration={1200}
              animationEasing="ease-out"
            />
          </LineChart>
        );
      case "pie":
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={y_axis}
              nameKey={x_axis}
              cx="50%"
              cy="50%"
              innerRadius="50%"
              outerRadius="80%"
              paddingAngle={2}
              strokeWidth={0}
              animationBegin={0}
              animationDuration={800}
              label={(props: any) => {
                const { cx, cy, midAngle, outerRadius, percent, index } = props;
                const RADIAN = Math.PI / 180;
                // Move text outside the pie slices for readability
                const radius = outerRadius * 1.25; 
                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                const y = cy + radius * Math.sin(-midAngle * RADIAN);
                
                return (
                  <text 
                    x={x} 
                    y={y} 
                    fill="hsl(var(--foreground))" 
                    textAnchor={x > cx ? 'start' : 'end'} 
                    dominantBaseline="central"
                    fontSize="11px"
                    fontWeight="500"
                  >
                    {`${data[index][x_axis] || 'Unknown'} (${(percent * 100).toFixed(0)}%)`}
                  </text>
                );
              }}
              labelLine={{ stroke: 'hsl(var(--muted-foreground))', strokeWidth: 1, opacity: 0.5 }}
            >
              {data.map((_, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[index % COLORS.length]} 
                  className="drop-shadow-sm hover:opacity-80 transition-opacity"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              iconType="circle" 
              iconSize={8} 
              wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }}
            />
          </PieChart>
        );
      case "scatter":
        return (
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.3} />
            <XAxis 
              type="number" 
              dataKey={x_axis} 
              name={x_axis} 
              fontSize={11} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: 'hsl(var(--muted-foreground))' }} 
              dy={8}
            />
            <YAxis 
              type="number" 
              dataKey={y_axis} 
              name={y_axis} 
              fontSize={11} 
              tickLine={false} 
              axisLine={false} 
              tick={{ fill: 'hsl(var(--muted-foreground))' }} 
              tickFormatter={(v) => typeof v === 'number' ? v.toLocaleString() : v}
              dx={-4}
            />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
            <Scatter 
              name={title} 
              data={data} 
              fill={COLORS[0]}
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Scatter>
          </ScatterChart>
        );
      case "area":
        return (
          <AreaChart data={data}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={grad.start} stopOpacity={0.4} />
                <stop offset="100%" stopColor={grad.end} stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="strokeGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={grad.start} stopOpacity={1} />
                <stop offset="100%" stopColor={grad.end} stopOpacity={1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.3} />
            <XAxis dataKey={x_axis} fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} dy={8} />
            <YAxis fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => typeof v === 'number' ? v.toLocaleString() : v} />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey={y_axis} 
              stroke="url(#strokeGrad)"
              strokeWidth={3}
              fill={`url(#${gradientId})`} 
              animationBegin={0}
              animationDuration={1000}
              animationEasing="ease-out"
            />
          </AreaChart>
        );
      case "stacked_bar":
        const yAxes = Array.isArray(y_axis) ? y_axis : [y_axis];
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.3} />
            <XAxis dataKey={x_axis} fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} dy={8} />
            <YAxis fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(v) => typeof v === 'number' ? v.toLocaleString() : v} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--accent))', opacity: 0.3 }} />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            {yAxes.map((y, idx) => (
              <Bar 
                key={y} 
                dataKey={y} 
                stackId="a" 
                fill={COLORS[idx % COLORS.length]} 
                radius={idx === yAxes.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]} 
              />
            ))}
          </BarChart>
        );
      case "histogram":
        return (
          <BarChart data={data} barGap={0} barCategoryGap={1}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.3} />
            <XAxis dataKey={x_axis} fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} dy={8} />
            <YAxis fontSize={11} tickLine={false} axisLine={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey={y_axis} 
              fill={COLORS[0]} 
              radius={[2, 2, 0, 0]} 
              animationDuration={1000}
            />
          </BarChart>
        );
      default:
        return <p className="text-muted-foreground text-center py-8">Unsupported chart type: {chart_type}</p>;
    }
  };

  const chartTypeLabel = chart_type?.charAt(0).toUpperCase() + chart_type?.slice(1);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-card rounded-3xl border border-border/50 p-6 flex flex-col gap-4 shadow-lg shadow-black/5 group overflow-hidden relative"
    >
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80" />

      <div className="flex items-start justify-between pt-1">
        <div className="space-y-2 flex-1">
          <div className="flex items-center gap-3">
            <h3 className="font-bold text-lg text-foreground tracking-tight">{title}</h3>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground bg-accent/60 px-2 py-0.5 rounded-full">
              {chartTypeLabel}
            </span>
          </div>
          <div className="flex items-start gap-2 text-xs text-muted-foreground bg-accent/30 w-fit px-3 py-1.5 rounded-lg max-w-lg">
            <Info size={12} className="mt-0.5 flex-shrink-0" />
            <span className="leading-relaxed">{reasoning}</span>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
          <div className="flex gap-1">
            <CopyBtn text={`Chart Data (${chartTypeLabel}):\n` + JSON.stringify(data, null, 2)} />
            <button 
              onClick={handleBookmark}
              className={cn(
                "p-2 rounded-xl transition-all duration-200 hover:scale-110",
                isBookmarked ? "text-primary bg-primary/10" : "hover:bg-accent text-muted-foreground"
              )}
            >
              <Bookmark size={15} fill={isBookmarked ? "currentColor" : "none"} />
            </button>
          </div>
          <button className="p-2 hover:bg-accent rounded-xl transition-all duration-200 hover:scale-105">
            <Maximize2 size={15} className="text-muted-foreground" />
          </button>
          <button className="p-2 hover:bg-accent rounded-xl transition-all duration-200 hover:scale-105">
            <Download size={15} className="text-muted-foreground" />
          </button>
        </div>
      </div>
      
      <div className="h-80 w-full mt-2">
        {isMounted ? (
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <p className="text-muted-foreground text-sm">Loading chart...</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
