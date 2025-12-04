"use client";

import { motion, Variants } from "framer-motion"; // <--- Added Variants here
import { cn } from "@/lib/utils";

interface CompatibilityMeterProps {
  score: number;
  mode: "dating" | "matrimony";
}

export function CompatibilityMeter({ score, mode }: CompatibilityMeterProps) {
  const isDating = mode === "dating";
  
  const colors = isDating
    ? { primary: "text-yellow-400", stroke: "#FACC15", bg: "bg-neutral-900", label: "Vibe Check", icon: "⚡️" }
    : { primary: "text-rose-500", stroke: "#F43F5E", bg: "bg-slate-50", label: "Compatibility", icon: "💍" };

  // <--- FIXED: Explicitly typed as Variants
  const circleVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: { 
      pathLength: score / 100, 
      opacity: 1, 
      transition: { duration: 2, ease: "easeOut", delay: 0.5 } 
    },
  };

  return (
    <div className={cn("relative flex flex-col items-center justify-center p-6 rounded-3xl shadow-xl w-full max-w-sm mx-auto transition-colors duration-500", isDating ? "bg-black border border-yellow-400/30" : "bg-white border border-slate-200")}>
      <div className="text-center mb-4"><h3 className={cn("text-sm font-bold tracking-widest uppercase", isDating ? "text-gray-400" : "text-slate-500")}>{colors.label}</h3></div>
      <div className="relative w-48 h-48 flex items-center justify-center">
        <svg className="absolute w-full h-full transform -rotate-90">
          <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className={isDating ? "text-gray-800" : "text-slate-100"} />
          <motion.circle cx="96" cy="96" r="88" stroke={colors.stroke} strokeWidth="12" fill="transparent" strokeLinecap="round" initial="hidden" animate="visible" variants={circleVariants} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }} className="text-4xl font-black">
            <span className={cn("text-5xl", colors.primary)}>{score}%</span>
          </motion.div>
          <div className="mt-1 text-2xl animate-pulse">{colors.icon}</div>
        </div>
      </div>
      <p className={cn("mt-6 text-center text-lg font-medium", isDating ? "text-white" : "text-slate-700")}>{score > 85 ? "It's a Match! 🔥" : score > 60 ? "Worth a Shot 🥃" : "Swipe Left 🚩"}</p>
    </div>
  );
}