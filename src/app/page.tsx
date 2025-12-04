"use client";

import { useState, useEffect, useRef } from "react";
import { CompatibilityMeter } from "@/components/effects/CompatibilityMeter";
import { StrategyCard } from "@/components/dashboard/StrategyCard";
import { HistorySidebar } from "@/components/dashboard/HistorySidebar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Loader2, Sparkles, Briefcase, Heart, Download, Menu, ArrowRightLeft, 
  AlertTriangle, Clock, FileSearch, UserCheck, Link as LinkIcon, 
  ExternalLink, Copy, MessageSquare, Bot, Send
} from "lucide-react";
import { toast } from "sonner";
import { toPng } from "html-to-image";

// Define interfaces locally to ensure type safety
interface AnalysisResult {
  profile: {
    match_score: number;
    archetype_name: string;
    disc_type: string;
    summary: string;
  };
  playbook: {
    warnings: string[];
  };
  timeline: {
    label: string;
    description: string;
  }[];
  predictions: any[];
}

interface HistoryItem {
  id: string;
  date: string;
  result: AnalysisResult;
  preview: string;
}

export default function Home() {
  const [text, setText] = useState("");
  const [secondText, setSecondText] = useState(""); 
  const [linkedinUrl, setLinkedinUrl] = useState(""); 
  const [isCompare, setIsCompare] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [mode, setMode] = useState<"dating" | "matrimony" | "recruiter" | "interview_prep" | "chat_xray">("dating"); 
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);
  
  // --- AI ACTION CENTER STATE ---
  const [aiActionLoading, setAiActionLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");

  const resultRef = useRef<HTMLDivElement>(null);

  // Load history on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vibe_history");
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  const getContext = () => {
    if (mode === 'recruiter') return 'recruiter';
    if (mode === 'interview_prep') return 'interview_prep';
    if (mode === 'chat_xray') return 'chat_xray';
    if (isCompare) return 'matchmaker';
    return mode;
  }

  const handleOpenProfile = () => {
    if (!linkedinUrl) return;
    window.open(linkedinUrl, '_blank');
    toast.success("Profile Opened! Now press Ctrl+A -> Ctrl+C to capture data.");
  };

  const handleAnalyze = async () => {
    if (!text.trim() || text.length < 10) {
      toast.error("Please input text first!");
      return;
    }
    const needsSecondInput = isCompare || mode === 'recruiter' || mode === 'interview_prep';
    
    if (needsSecondInput && (!secondText.trim() || secondText.length < 10)) {
      toast.error("Please fill in the second text box.");
      return;
    }

    setLoading(true);
    setResult(null);
    setAiResponse(""); // Clear previous AI chat
    
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          text, 
          secondText: needsSecondInput ? secondText : null, 
          context: getContext() 
        }),
      });
      
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      
      setResult(data);
      toast.success("Analysis Complete!");

      // Add to History
      const newItem: HistoryItem = { 
        id: Date.now().toString(), 
        date: new Date().toLocaleDateString(), 
        result: data, 
        preview: text.substring(0, 40) + "..." 
      };
      
      const updatedHistory = [newItem, ...history];
      setHistory(updatedHistory);
      localStorage.setItem("vibe_history", JSON.stringify(updatedHistory));

    } catch (error) { 
      console.error(error);
      toast.error("Analysis failed. Try again."); 
    } finally { 
      setLoading(false); 
    }
  };

  // --- AI ACTION HANDLER ---
  const handleAiAction = async (actionType: string) => {
    if (!result) return;
    setAiActionLoading(true);

    try {
      const response = await fetch("/api/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: actionType,
          profileData: result,
          customPrompt: actionType === 'custom' ? customPrompt : null
        }),
      });
      
      const data = await response.json();
      if (data.result) {
        setAiResponse(data.result);
        if (actionType === 'custom') setCustomPrompt(""); 
      }
    } catch (error) {
      toast.error("AI Assistant failed.");
    } finally {
      setAiActionLoading(false);
    }
  };

  const handleDownload = async () => {
    if (resultRef.current) {
      try {
        const dataUrl = await toPng(resultRef.current, { cacheBust: true, backgroundColor: '#0a0a0a' });
        const link = document.createElement('a');
        link.download = `prism-result-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
        toast.success("Image Saved!");
      } catch (err) { toast.error("Could not save image."); }
    }
  };

  const getPlaceholders = () => {
    switch(mode) {
      case 'interview_prep': return { 1: "Paste Interviewer's LinkedIn Text...", 2: "Paste YOUR Resume..." };
      case 'recruiter': return { 1: "Paste Candidate RESUME...", 2: "Paste JOB DESCRIPTION..." };
      case 'chat_xray': return { 1: "Paste WhatsApp/Slack Chat History...", 2: "" };
      default: return { 1: isCompare ? "Paste Person A's Bio..." : "Paste text to analyze...", 2: "Paste Person B (You)..." };
    }
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-slate-200 flex">
      {/* Sidebar */}
      <div className={`${showSidebar ? 'block' : 'hidden'} md:block h-screen sticky top-0 z-20`}>
        <HistorySidebar 
          history={history} 
          onSelect={(item) => setResult(item.result)} 
          onClear={() => { setHistory([]); localStorage.removeItem("vibe_history"); }} 
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="text-center space-y-2 relative">
            <Button variant="ghost" className="absolute left-0 top-0 md:hidden" onClick={() => setShowSidebar(!showSidebar)}><Menu /></Button>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white">Prism<span className="text-blue-500">AI</span></h1>
            <p className="text-slate-400">Decode personalities. Predict the future.</p>
          </div>

          {/* Input Section */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm shadow-2xl">
            <div className="flex flex-col items-center gap-4 mb-6">
              
              <Tabs defaultValue="dating" onValueChange={(v) => { setMode(v as any); setSecondText(""); setIsCompare(false); setLinkedinUrl(""); }} className="w-full">
                <TabsList className="flex w-full overflow-x-auto bg-slate-950 p-1 gap-1">
                  <TabsTrigger value="dating" className="flex-1 min-w-fit data-[state=active]:bg-pink-600 data-[state=active]:text-white"><Heart className="w-3 h-3 md:w-4 md:h-4 mr-2" /> Date</TabsTrigger>
                  <TabsTrigger value="matrimony" className="flex-1 min-w-fit data-[state=active]:bg-blue-600 data-[state=active]:text-white"><Briefcase className="w-3 h-3 md:w-4 md:h-4 mr-2" /> Pro</TabsTrigger>
                  <TabsTrigger value="recruiter" className="flex-1 min-w-fit data-[state=active]:bg-emerald-600 data-[state=active]:text-white"><FileSearch className="w-3 h-3 md:w-4 md:h-4 mr-2" /> HR</TabsTrigger>
                  <TabsTrigger value="interview_prep" className="flex-1 min-w-fit data-[state=active]:bg-violet-600 data-[state=active]:text-white"><UserCheck className="w-3 h-3 md:w-4 md:h-4 mr-2" /> Prep</TabsTrigger>
                  <TabsTrigger value="chat_xray" className="flex-1 min-w-fit data-[state=active]:bg-orange-600 data-[state=active]:text-white"><MessageSquare className="w-3 h-3 md:w-4 md:h-4 mr-2" /> Chat</TabsTrigger>
                </TabsList>
              </Tabs>

              {(mode === 'dating' || mode === 'matrimony') && (
                <Button variant={isCompare ? "default" : "outline"} onClick={() => setIsCompare(!isCompare)} className={`text-xs h-8 ${isCompare ? "bg-purple-600 hover:bg-purple-700 text-white" : "border-slate-700 text-slate-400"}`}>
                  <ArrowRightLeft className="w-3 h-3 mr-2" /> {isCompare ? "Comparison Mode ON" : "Compare with Me?"}
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {(mode === 'interview_prep' || mode === 'recruiter') && (
                <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800 flex flex-col md:flex-row gap-2 items-end md:items-center">
                  <div className="flex-1 w-full">
                    <div className="text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1 flex items-center">
                      <LinkIcon className="w-3 h-3 mr-1" /> Source Uplink (Optional)
                    </div>
                    <Input placeholder="Paste LinkedIn URL here..." className="bg-black/40 border-slate-700 text-sm h-9" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} />
                  </div>
                  <Button size="sm" onClick={handleOpenProfile} className={`h-9 w-full md:w-auto ${!linkedinUrl ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-600"}`} disabled={!linkedinUrl}>
                    <ExternalLink className="w-3 h-3 mr-2" /> Launch & Capture
                  </Button>
                </div>
              )}

              <div>
                <div className={`text-xs font-bold mb-1 ml-1 text-slate-400 flex items-center justify-between`}>
                    <span>INPUT 1</span>
                    {mode === 'interview_prep' && <span className="text-[10px] text-slate-500 flex items-center"><Copy className="w-3 h-3 mr-1"/> Paste Ctrl+A content here</span>}
                </div>
                <Textarea placeholder={getPlaceholders()[1]} className="min-h-[120px] bg-black/40 border-slate-700 focus:border-blue-500 text-lg" value={text} onChange={(e) => setText(e.target.value)} />
              </div>

              {(isCompare || mode === 'recruiter' || mode === 'interview_prep') && (
                <div className="animate-in fade-in slide-in-from-top-4">
                  <div className={`text-xs font-bold mb-1 ml-1 ${mode === 'recruiter' ? "text-emerald-400" : mode === 'interview_prep' ? "text-violet-400" : "text-purple-400"}`}>INPUT 2</div>
                  <Textarea placeholder={getPlaceholders()[2]} className={`min-h-[120px] text-lg ${mode === 'recruiter' ? "bg-emerald-950/20 border-emerald-500/30 focus:border-emerald-500" : mode === 'interview_prep' ? "bg-violet-950/20 border-violet-500/30 focus:border-violet-500" : "bg-purple-950/20 border-purple-500/30 focus:border-purple-500"}`} value={secondText} onChange={(e) => setSecondText(e.target.value)} />
                </div>
              )}
            </div>

            <Button onClick={handleAnalyze} disabled={loading} className={`w-full mt-6 h-12 text-lg font-bold transition-all shadow-lg ${mode === 'dating' ? 'hover:bg-pink-600 shadow-pink-900/20' : mode === 'recruiter' ? 'hover:bg-emerald-600 shadow-emerald-900/20' : mode === 'interview_prep' ? 'hover:bg-violet-600 shadow-violet-900/20' : mode === 'chat_xray' ? 'hover:bg-orange-600 shadow-orange-900/20' : 'hover:bg-blue-600 shadow-blue-900/20'}`}>
              {loading ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</> : <><Sparkles className="mr-2 h-5 w-5" /> {mode === 'chat_xray' ? 'X-Ray Chat' : 'Analyze Vibe'}</>}
            </Button>
          </div>

          {/* Results Section */}
          {result && (
            <div ref={resultRef} className="bg-neutral-950 p-6 rounded-xl border border-slate-800">
              <div className="flex justify-end mb-4"><Button variant="outline" size="sm" onClick={handleDownload} className="text-slate-400 border-slate-700 hover:bg-slate-800"><Download className="w-4 h-4 mr-2" /> Save Image</Button></div>
              
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                
                {/* 1. Compatibility & Archetype */}
                <div className="grid md:grid-cols-2 gap-8 items-start">
                  <CompatibilityMeter score={result.profile?.match_score || 0} mode={mode === 'recruiter' || mode === 'interview_prep' ? 'matrimony' : mode === 'chat_xray' ? 'dating' : mode} />
                  <div className="space-y-5">
                    <div className="flex flex-wrap gap-2">
                      <div className="inline-block px-3 py-1 rounded-full bg-slate-800 text-sm font-mono text-slate-300 border border-slate-700">{mode === 'chat_xray' ? "DYNAMIC" : "ARCHETYPE"}: <span className="text-white font-bold uppercase">{result.profile?.archetype_name || "Unknown"}</span></div>
                    </div>
                    <h2 className="text-3xl font-bold text-white leading-none">{result.profile?.disc_type || "Unknown Type"}</h2>
                    <p className="text-slate-400 text-lg leading-relaxed">{result.profile?.summary || "No summary available."}</p>
                    <div className="bg-red-950/30 border-red-900/50 text-red-200 border p-4 rounded-xl">
                      <h4 className="flex items-center font-bold mb-2"><AlertTriangle className="w-4 h-4 mr-2" /> WARNINGS</h4>
                      <ul className="list-disc list-inside opacity-80 space-y-1">
                        {result.playbook?.warnings?.map((w, i) => <li key={i}>{w}</li>) || <li>No warnings detected.</li>}
                      </ul>
                    </div>
                  </div>
                </div>
                
                {/* 2. Timeline */}
                <div className="border-t border-slate-800 pt-8">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center"><Clock className="w-5 h-5 mr-2 text-blue-500" /> Timeline</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {result.timeline?.map((item, i) => (
                      <div key={i} className="bg-slate-900/50 p-4 rounded-lg border border-slate-800">
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{item.label}</div>
                        <p className="text-slate-300 text-sm">{item.description}</p>
                      </div>
                    )) || <p className="text-slate-500">No timeline data.</p>}
                  </div>
                </div>

                {/* 3. Cheat Codes */}
                <div>
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center"><span className="bg-blue-600 w-2 h-6 rounded-full mr-3"></span>Interaction Cheat Codes</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {result.predictions?.map((pred, i) => <StrategyCard key={i} data={pred} index={i} />) || <p className="text-slate-500">No cheat codes.</p>}
                  </div>
                </div>

                {/* --- 4. NEW: AI ACTION CENTER --- */}
                <div className="border-t border-slate-800 pt-8">
                  <div className="flex items-center gap-2 mb-4 text-purple-400">
                    <Bot size={24} />
                    <h3 className="text-xl font-bold text-white">AI Action Center</h3>
                  </div>
                  
                  <div className="bg-[#0f0f10] border border-gray-800 rounded-xl p-5 shadow-inner">
                    
                    {/* Mode Specific Buttons */}
                    <div className="flex flex-wrap gap-3 mb-4">
                      {mode === 'recruiter' && (
                        <>
                          <Button 
                            variant="outline" 
                            onClick={() => handleAiAction('rejection_email')}
                            className="bg-red-950/20 border-red-900/50 text-red-300 hover:bg-red-950/50 hover:text-white hover:border-red-500 transition-all"
                          >
                            Draft Rejection Email
                          </Button>
                          <Button 
                            variant="outline" 
                            onClick={() => handleAiAction('interview_questions')}
                            className="bg-emerald-950/20 border-emerald-900/50 text-emerald-300 hover:bg-emerald-950/50 hover:text-white hover:border-emerald-500 transition-all"
                          >
                            Generate Interview Questions
                          </Button>
                        </>
                      )}
                      
                      {mode === 'interview_prep' && (
                        <Button 
                          variant="outline" 
                          onClick={() => handleAiAction('interview_questions')}
                          className="bg-violet-950/20 border-violet-900/50 text-violet-300 hover:bg-violet-950/50 hover:text-white hover:border-violet-500 transition-all"
                        >
                          Generate Practice Questions
                        </Button>
                      )}
                    </div>

                    {/* Custom Input */}
                    <div className="flex gap-2">
                       <Input 
                         placeholder="Ask AI about this profile (e.g., 'How do I handle their stubbornness?')" 
                         className="bg-black/60 border-gray-700 text-white focus:border-purple-500"
                         value={customPrompt}
                         onChange={(e) => setCustomPrompt(e.target.value)}
                         onKeyDown={(e) => e.key === 'Enter' && handleAiAction('custom')}
                       />
                       <Button onClick={() => handleAiAction('custom')} disabled={aiActionLoading} className="bg-purple-600 hover:bg-purple-700">
                         {aiActionLoading ? <Loader2 className="animate-spin" /> : <Send size={16} />}
                       </Button>
                    </div>

                    {/* Output Box */}
                    {aiResponse && (
                       <div className="mt-4 bg-gray-900 p-4 rounded-lg border border-gray-700 animate-in fade-in slide-in-from-top-2 relative group">
                         <div className="flex justify-between items-center mb-2">
                           <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2">
                             <Sparkles size={12} /> AI Assistant
                           </span>
                           <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-50 group-hover:opacity-100 transition-opacity" onClick={() => { navigator.clipboard.writeText(aiResponse); toast.success("Copied!"); }}>
                             <Copy size={12} />
                           </Button>
                         </div>
                         <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                           {aiResponse}
                         </p>
                       </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}