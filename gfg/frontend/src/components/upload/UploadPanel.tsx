"use client";

import { useStore } from "@/store/useStore";
import { Upload, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { useState } from "react";
import axios from "axios";
import { cn } from "@/lib/utils";

export function UploadPanel() {
  const { setDataset, setRecommendedQuestions, setLoading } = useStore();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    setError(null);
    try {
      console.log("Uploading file:", file.name);
      const response = await axios.post("http://127.0.0.1:8000/api/upload-dataset", formData);
      console.log("Upload success:", response.data);
      // setDataset will unmount this component, so we shouldn't call setLoading(false) afterwards
      setRecommendedQuestions(response.data.recommended_questions);
      setDataset(file.name, response.data.schema);
      setLoading(false);
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.response?.data?.detail || "Upload failed. Please ensure the backend is running at http://127.0.0.1:8000");
      setLoading(false);
    } 
  };

  return (
    <div className="bg-card rounded-2xl border p-8 space-y-6 shadow-sm">
      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-bold">Upload Dataset</h2>
        <p className="text-muted-foreground text-sm">Upload CSV or Excel files to begin your analysis</p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files[0]) handleFileUpload(e.dataTransfer.files[0]);
        }}
        className={cn(
          "h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-4 transition-all cursor-pointer",
          isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-muted hover:border-primary/50 hover:bg-accent/50"
        )}
        onClick={() => document.getElementById("fileInput")?.click()}
      >
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary">
          <Upload size={32} />
        </div>
        <div className="text-center">
          <p className="font-semibold">Click or drag & drop</p>
          <p className="text-xs text-muted-foreground mt-1">Supports CSV, XLSX up to 50MB</p>
        </div>
        <input
          id="fileInput"
          type="file"
          className="hidden"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => {
            if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
          }}
        />
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive text-sm p-4 rounded-lg flex items-center gap-3">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 border rounded-xl bg-accent/30 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Supported Formats</p>
          <div className="flex gap-2">
            <span className="px-2 py-0.5 bg-background rounded text-[10px] font-bold">CSV</span>
            <span className="px-2 py-0.5 bg-background rounded text-[10px] font-bold">XLSX</span>
          </div>
        </div>
        <div className="p-4 border rounded-xl bg-accent/30 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Privacy</p>
          <p className="text-[10px]">Your data is processed securely.</p>
        </div>
      </div>
    </div>
  );
}
