import React from 'react';
import { History, Trash2, ChevronRight, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface HistoryItem {
  id: string;
  date: string;
  result: any; // Using 'any' prevents crashes if data shape changes
  preview: string;
}

interface HistorySidebarProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export function HistorySidebar({ history, onSelect, onClear }: HistorySidebarProps) {
  return (
    <div className="w-80 h-screen bg-slate-950 border-r border-slate-800 flex flex-col">
      
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
        <div className="flex items-center gap-2 text-slate-200 font-bold">
          <History className="w-4 h-4 text-blue-500" />
          <span>History</span>
          <span className="bg-slate-800 text-xs px-2 py-0.5 rounded-full text-slate-400">
            {history.length}
          </span>
        </div>
        {history.length > 0 && (
          <Button variant="ghost" size="icon" onClick={onClear} className="h-8 w-8 text-slate-500 hover:text-red-400 hover:bg-red-950/20">
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {history.length === 0 ? (
            <div className="text-center text-slate-500 py-10 text-sm">
              <Clock className="w-8 h-8 mx-auto mb-3 opacity-20" />
              <p>No analysis history yet.</p>
            </div>
          ) : (
            history.map((item) => (
              <div 
                key={item.id} 
                onClick={() => onSelect(item)}
                className="group bg-slate-900/50 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-800/80 rounded-lg p-3 cursor-pointer transition-all duration-200 relative overflow-hidden"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-mono text-slate-500">{item.date}</span>
                  
                  {/* --- SAFE GUARD FIX: Added ?. and || 0 --- */}
                  <span className="text-xs font-bold text-blue-400 bg-blue-950/30 px-2 py-0.5 rounded-full">
                    {item.result?.profile?.match_score || 0}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <h4 className="text-slate-200 font-medium flex items-center gap-2 text-sm truncate">
                    {/* --- SAFE GUARD FIX: Added ?. and || "Unknown" --- */}
                    {item.result?.profile?.archetype_name || "Unknown Archetype"}
                  </h4>
                  <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-blue-400 transition-colors" />
                </div>
                
                <p className="text-xs text-slate-500 mt-2 line-clamp-1 italic">
                  "{item.preview}"
                </p>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}