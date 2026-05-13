/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Upload, 
  Trash2, 
  Download, 
  Wand2, 
  Eraser, 
  Layers, 
  Maximize, 
  Sparkles,
  ChevronRight,
  Info,
  Loader2,
  Image as ImageIcon,
  Sun,
  ShieldCheck,
  RotateCcw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "./lib/utils";
import { removeBackground } from "@imgly/background-removal";
import { editImageWithAI } from "./services/geminiService";

interface HistoryItem {
  id: string;
  src: string;
  label: string;
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [instruction, setInstruction] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processType, setProcessType] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const src = event.target?.result as string;
        setImage(src);
        addToHistory(src, "Original Upload");
      };
      reader.readAsDataURL(file);
    }
  };

  const addToHistory = (src: string, label: string) => {
    setHistory(prev => [{ id: Math.random().toString(36).substr(2, 9), src, label }, ...prev.slice(0, 4)]);
  };

  const handleRemoveBackground = async () => {
    if (!image) return;
    setIsProcessing(true);
    setProcessType("Removing Background...");
    setError(null);
    try {
      const blob = await removeBackground(image);
      const url = URL.createObjectURL(blob);
      setImage(url);
      addToHistory(url, "Background Removed");
    } catch (err) {
      console.error(err);
      setError("Failed to remove background. Please try again.");
    } finally {
      setIsProcessing(false);
      setProcessType(null);
    }
  };

  const handleAIEdit = async (customInstruction?: string) => {
    const finalInstruction = customInstruction || instruction;
    if (!image || !finalInstruction.trim()) return;
    
    setIsProcessing(true);
    setProcessType("AI Enhanced Editing...");
    setError(null);
    
    try {
      const editedSrc = await editImageWithAI(image, finalInstruction);
      setImage(editedSrc);
      addToHistory(editedSrc, customInstruction ? "AI Preset" : "AI Custom Edit");
      if (!customInstruction) setInstruction("");
    } catch (err) {
      console.error(err);
      setError("AI Editing failed. Ensure your instruction is clear and prompt is valid.");
    } finally {
      setIsProcessing(false);
      setProcessType(null);
    }
  };

  const handleDownload = () => {
    if (!image) return;
    const link = document.createElement("a");
    link.href = image;
    link.download = `pixelfix-${Date.now()}.png`;
    link.click();
  };

  const presets = [
    { icon: <Sun className="w-4 h-4" />, label: "Studio Lighting", prompt: "Apply professional studio lighting to this product photo, make it vibrant and high contrast" },
    { icon: <ShieldCheck className="w-4 h-4" />, label: "Clean Shadows", prompt: "Clean up harsh shadows and enhance the surface of the object to look smooth and premium" },
    { icon: <Layers className="w-4 h-4" />, label: "Marble Background", prompt: "Change the background to a luxurious gray marble surface with soft reflections" },
    { icon: <Maximize className="w-4 h-4" />, label: "Product Retouch", prompt: "Subtly retouch the product to remove micro-scratches and dust, making it look brand new" },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] font-sans">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-[#D2D2D7] z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#1D1D1F] rounded-lg flex items-center justify-center">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <span className="font-semibold text-lg tracking-tight">PixelFix AI</span>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <button 
            onClick={() => setImage(null)}
            className="text-[#06c] hover:underline"
          >
            Start Over
          </button>
          <button 
            disabled={!image}
            onClick={handleDownload}
            className="bg-[#0071e3] text-white px-4 py-1.5 rounded-full hover:bg-[#0077ed] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </header>

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
        {/* Editor View */}
        <div className="flex flex-col gap-6">
          <div 
            className={cn(
              "relative flex-1 min-h-[500px] bg-white rounded-3xl border border-[#D2D2D7] overflow-hidden flex items-center justify-center transition-all duration-500",
              !image && "border-dashed border-2 hover:border-[#0071e3]/50 bg-[#FBFBFD]"
            )}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (event) => setImage(event.target?.result as string);
                reader.readAsDataURL(file);
              }
            }}
          >
            <AnimatePresence mode="wait">
              {!image ? (
                <motion.div 
                  key="upload"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-center"
                >
                  <div className="w-20 h-20 bg-[#F5F5F7] rounded-full flex items-center justify-center mx-auto mb-6">
                    <Upload className="w-8 h-8 text-[#86868B]" />
                  </div>
                  <h2 className="text-2xl font-semibold mb-2">Drop your product photo here</h2>
                  <p className="text-[#86868B] mb-8">Works best with single objects on clear backgrounds</p>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-[#0071e3] text-white px-8 py-3 rounded-full hover:bg-[#0077ed] transition-all font-medium"
                  >
                    Select from device
                  </button>
                  <input 
                    type="file" 
                    className="hidden" 
                    ref={fileInputRef} 
                    accept="image/*"
                    onChange={handleFileUpload}
                  />
                </motion.div>
              ) : (
                <motion.div 
                  key="preview"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative w-full h-full flex items-center justify-center p-8"
                >
                  <img 
                    src={image} 
                    alt="Current Edit" 
                    className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                  {isProcessing && (
                    <div className="absolute inset-0 bg-white/40 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in duration-300">
                      <Loader2 className="w-12 h-12 text-[#0071e3] animate-spin mb-4" />
                      <p className="font-semibold text-lg">{processType}</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#D2D2D7] flex flex-col gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Wand2 className="w-5 h-5 text-[#0071e3]" />
              <span className="font-semibold">AI Instructions</span>
            </div>
            <div className="flex gap-3">
              <input 
                type="text" 
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="e.g., 'Make it look like it's on a beach at sunset'"
                disabled={!image || isProcessing}
                className="flex-1 bg-[#F5F5F7] border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[#0071e3] transition-all disabled:opacity-50"
                onKeyDown={(e) => e.key === "Enter" && handleAIEdit()}
              />
              <button 
                onClick={() => handleAIEdit()}
                disabled={!image || !instruction.trim() || isProcessing}
                className="bg-[#1D1D1F] text-white px-6 py-3 rounded-xl hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                Apply
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            {error && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <Info className="w-3 h-3" />
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Sidebar Controls */}
        <aside className="flex flex-col gap-6">
          <section className="bg-white p-6 rounded-3xl border border-[#D2D2D7] shadow-sm">
            <h3 className="text-sm font-semibold text-[#86868B] uppercase tracking-wider mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button 
                onClick={handleRemoveBackground}
                disabled={!image || isProcessing}
                className="w-full flex items-center gap-3 p-4 bg-[#F5F5F7] hover:bg-[#E8E8ED] rounded-2xl transition-colors text-left group"
              >
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                  <Eraser className="w-5 h-5 text-[#FF3B30]" />
                </div>
                <div>
                  <div className="font-medium">Remove Background</div>
                  <div className="text-xs text-[#86868B]">Instant cutout</div>
                </div>
              </button>
              
              <div className="h-px bg-[#D2D2D7] my-4" />
              
              <div className="grid grid-cols-1 gap-2">
                {presets.map((preset, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleAIEdit(preset.prompt)}
                    disabled={!image || isProcessing}
                    className="flex items-center gap-3 p-3 hover:bg-[#F5F5F7] rounded-xl transition-colors text-sm text-left group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#F5F5F7] group-hover:bg-white flex items-center justify-center">
                      {preset.icon}
                    </div>
                    <span className="font-medium text-[#1D1D1F]">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-3xl border border-[#D2D2D7] shadow-sm flex-1">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[#86868B] uppercase tracking-wider">History</h3>
              <RotateCcw className="w-4 h-4 text-[#86868B]" />
            </div>
            <div className="space-y-4">
              {history.length === 0 ? (
                <div className="text-center py-8">
                  <ImageIcon className="w-12 h-12 text-[#E8E8ED] mx-auto mb-2" />
                  <p className="text-xs text-[#86868B]">No edits yet</p>
                </div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id} 
                    className="group relative cursor-pointer"
                    onClick={() => setImage(item.src)}
                  >
                    <div className="aspect-video bg-[#F5F5F7] rounded-xl overflow-hidden border border-transparent group-hover:border-[#0071e3] transition-all">
                      <img src={item.src} alt={item.label} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div className="mt-2 text-xs font-medium text-[#86868B] truncate">{item.label}</div>
                  </div>
                ))
              )}
            </div>
          </section>
        </aside>
      </main>

      {/* Footer Info */}
      <footer className="max-w-7xl mx-auto px-6 py-12 text-center text-[#86868B] text-sm">
        <p>© 2026 PixelFix AI. Powered by Gemini Spatial Intelligence.</p>
      </footer>
    </div>
  );
}
