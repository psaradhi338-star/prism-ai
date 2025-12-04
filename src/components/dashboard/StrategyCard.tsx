import React from "react";
import { Target, Zap, Brain, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface StrategyCardProps {
  data: {
    title: string;
    subtext: string;
    winningScript: string;
  };
  index: number;
}

export const StrategyCard: React.FC<StrategyCardProps> = ({ data, index }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(data.winningScript);
    toast.success("Script copied to clipboard!");
  };

  return (
    <div className="bg-[#0f0f10] border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition-colors duration-300 group">
      {/* Header */}
      <div className="p-4 bg-[#151517] border-b border-gray-800 flex justify-between items-center">
        <span className="text-blue-400 text-[10px] font-bold bg-blue-500/10 px-2 py-1 rounded border border-blue-500/20">
          INTEL #{index + 1}
        </span>
        <Target size={14} className="text-gray-600 group-hover:text-blue-500 transition-colors" />
      </div>

      <div className="p-5 space-y-5">
        <h4 className="text-white font-bold text-lg leading-snug">
          "{data.title}"
        </h4>

        {/* The Subtext */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-yellow-500 text-[10px] font-bold tracking-widest uppercase">
            <Zap size={12} />
            The Subtext
          </div>
          <p className="text-gray-500 text-sm leading-relaxed">
            {data.subtext}
          </p>
        </div>

        {/* The Winning Script */}
        <div className="bg-gray-900/50 rounded-lg p-3 border-l-2 border-green-500 relative">
          <div className="flex items-center justify-between mb-1">
             <div className="flex items-center gap-2 text-green-500 text-[10px] font-bold tracking-widest uppercase">
                <Brain size={12} />
                Winning Script
             </div>
             <Button 
               variant="ghost" 
               size="sm" 
               onClick={handleCopy}
               className="h-5 w-5 p-0 text-gray-600 hover:text-green-400"
             >
               <Copy size={10} />
             </Button>
          </div>
          <p className="text-gray-300 text-sm italic font-medium pr-4">
            "{data.winningScript}"
          </p>
        </div>
      </div>
    </div>
  );
};