
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { AppTab } from '../types';
import { HeartBridgeLogo } from './ChatView';
import { analyzeMedia, getExpertConsultationResponse } from '../geminiService';

interface AnalyzerViewProps {
  onNavigate?: (tab: AppTab, expertId?: string) => void;
  childName?: string;
  onUpdatePoints?: (points: number) => void;
}

type MetricType = 'sleep' | 'meltdown' | 'aggression';

interface BehaviorReport {
  summaryTitle: string;
  emotions: {
    happy: number;
    neutral: number;
    angry: number;
    sad: number;
    nervous: number;
  };
  behaviorPattern: string;
  correlation: string;
  whatToDo: string[];
  expertRecommendation: string;
}

interface ChatPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

interface ChatMessage {
  role: 'user' | 'model';
  parts: ChatPart[];
}

const AnalyzerView: React.FC<AnalyzerViewProps> = ({ onNavigate, childName = "Andy", onUpdatePoints }) => {
  const [view, setView] = useState<'dashboard' | 'record' | 'report' | 'processing' | 'calendar' | 'expertChat' | 'metricDetail'>('dashboard');
  const [activeMetric, setActiveMetric] = useState<MetricType | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>('Today');
  const [analysisReport, setAnalysisReport] = useState<BehaviorReport | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [lastUploadedMedia, setLastUploadedMedia] = useState<{ data: string; mimeType: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isTyping]);

  const getMetricsForDay = (day: string) => {
    const seed = day.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const pseudoRandom = (offset: number) => {
      const val = Math.sin(seed + offset) * 10000;
      return Math.floor((val - Math.floor(val)) * 100);
    };

    if (day === 'Yesterday') return { sleep: 75, meltdown: 30, aggression: 25 };
    if (day === 'Today') return { sleep: 88, meltdown: 12, aggression: 65 };
    if (day === 'Tomorrow') return { sleep: 92, meltdown: 5, aggression: 10 };

    return {
      sleep: 40 + (pseudoRandom(1) % 55),
      meltdown: pseudoRandom(2) % 80,
      aggression: pseudoRandom(3) % 70
    };
  };

  const currentMetrics = useMemo(() => getMetricsForDay(selectedDay), [selectedDay]);

  const getComparison = (metric: MetricType) => {
    const hash = selectedDay.length + metric.length;
    const delta = (hash % 15) + 5;
    const improved = hash % 2 === 0;
    return { delta, improved };
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setView('processing');
    
    try {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

      const report = await analyzeMedia(base64, file.type);
      setAnalysisReport(report);
      setLastUploadedMedia({ data: base64, mimeType: file.type });
      onUpdatePoints?.(50);
      setView('report');
    } catch (err) {
      console.error(err);
      alert("Analysis failed. Please try again.");
      setView('dashboard');
    }
  };

  const startConsultation = () => {
    const expert = recommendedExperts[0];
    const initialParentText = `Hi ${expert.name.split(' ')[0]}, I've shared a video of ${childName} during a "${analysisReport?.summaryTitle || 'behavior event'}". Can you help me understand the triggers and how I can support him better?`;
    
    // Construct automated sequence: Media + Text
    const newMessages: ChatMessage[] = [];
    
    if (lastUploadedMedia) {
      newMessages.push({
        role: 'user',
        parts: [
          { text: `Video file: ${analysisReport?.summaryTitle}` },
          { inlineData: { mimeType: lastUploadedMedia.mimeType, data: lastUploadedMedia.data.split(',')[1] || lastUploadedMedia.data } }
        ]
      });
    }

    newMessages.push({
      role: 'user',
      parts: [{ text: initialParentText }]
    });

    setChatMessages(newMessages);
    setView('expertChat');
    setIsTyping(true);

    // Call API with history
    getExpertConsultationResponse(
      newMessages as any,
      expert.name,
      expert.role
    ).then(res => {
      setChatMessages(prev => [...prev, { role: 'model', parts: [{ text: res || "I'm reviewing the video now. It seems like a sensory-related response. Let's discuss a plan." }] }]);
      setIsTyping(false);
    });
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isTyping) return;
    
    const expert = recommendedExperts[0];
    const newUserMessage: ChatMessage = { 
      role: 'user', 
      parts: [{ text: chatInput }] 
    };
    const nextHistory = [...chatMessages, newUserMessage];
    
    setChatMessages(nextHistory);
    setChatInput('');
    setIsTyping(true);

    try {
      const response = await getExpertConsultationResponse(nextHistory as any, expert.name, expert.role);
      setChatMessages(prev => [...prev, { role: 'model', parts: [{ text: response || "I'm listening. Please go on." }] }]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  const recommendedExperts = [
    { id: '1', name: 'Sarah Jones', role: 'BCBA Specialist', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&h=200&auto=format&fit=crop' },
    { id: '2', name: 'Dr. Mark Chen', role: 'Speech Pathologist', img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&h=200&auto=format&fit=crop' },
  ];

  const recommendedVideos = [
    { id: 'v1', title: 'Sensory Reset Guide', duration: '5m', img: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=400&h=225&auto=format&fit=crop' },
    { id: 'v2', title: 'Calm Transitions', duration: '12m', img: 'https://images.unsplash.com/photo-1588075592446-265fd1e6e76f?q=80&w=400&h=225&auto=format&fit=crop' },
  ];

  const renderMetricDetail = () => {
    if (!activeMetric) return null;

    const titles: Record<MetricType, string> = {
      sleep: "Sleep Vitality Report",
      meltdown: "Meltdown Analysis",
      aggression: "Aggression Log"
    };

    return (
      <div className="h-full bg-white overflow-y-auto scrollbar-hide p-6 animate-fade-in-up pb-40">
        <header className="pt-12 mb-8 flex items-center justify-between">
          <button onClick={() => setView('dashboard')} className="p-3 bg-slate-100 rounded-2xl text-slate-600 active:scale-90 transition-transform">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-xl font-extrabold text-primary-dark font-nunito">{titles[activeMetric]}</h2>
          <div className="w-10" />
        </header>

        {activeMetric === 'sleep' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-primary to-indigo-500 p-8 rounded-[44px] text-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full blur-2xl" />
               <div className="relative z-10">
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-2">Sleep Condition</p>
                  <h3 className="text-4xl font-black mb-6">Restorative <span className="text-primary-light">88%</span></h3>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-md border border-white/10">
                        <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">HRV</p>
                        <p className="text-2xl font-black">54 <span className="text-xs opacity-50">ms</span></p>
                     </div>
                     <div className="bg-white/20 p-4 rounded-3xl backdrop-blur-md border border-white/10">
                        <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-1">Avg Heart Rate</p>
                        <p className="text-2xl font-black">62 <span className="text-xs opacity-50">bpm</span></p>
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-white p-8 rounded-[44px] shadow-soft border border-slate-50">
               <div className="flex justify-between items-center mb-6">
                 <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Night Wakings</h3>
                 <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 rounded-full text-rose-500">
                    <span className="material-symbols-outlined text-sm fill-1">bedtime</span>
                    <span className="text-[10px] font-black">2 Times</span>
                 </div>
               </div>
               <div className="relative h-12 w-full bg-slate-50 rounded-2xl overflow-hidden flex items-center px-4 mb-4">
                  <div className="absolute inset-0 flex justify-around items-center px-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(h => <div key={h} className="w-0.5 h-1.5 bg-slate-200" />)}
                  </div>
                  <div className="relative z-10 w-full flex justify-between">
                    <span className="text-[8px] font-bold text-slate-300">10PM</span>
                    <div className="flex gap-16">
                      <div className="size-3 bg-rose-400 rounded-full shadow-[0_0_8px_rgba(251,113,133,0.5)] animate-pulse" />
                      <div className="size-3 bg-rose-400 rounded-full shadow-[0_0_8px_rgba(251,113,133,0.5)]" />
                    </div>
                    <span className="text-[8px] font-bold text-slate-300">6AM</span>
                  </div>
               </div>
               <p className="text-[11px] text-slate-500 font-bold leading-relaxed px-2">
                 Awake for a total of <span className="text-primary-dark font-black">18 minutes</span>. Primary reason: <span className="text-primary">Sensory noise (Air conditioning)</span>.
               </p>
            </div>

            <div className="bg-white p-8 rounded-[44px] shadow-soft border border-slate-50">
               <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6">Sleep Complications</h3>
               <div className="space-y-4">
                  {[
                    { label: 'Sleep Onset Delay', val: 'Minimal', color: 'text-success', icon: 'schedule' },
                    { label: 'Periodic Limb Movement', val: 'None', color: 'text-slate-300', icon: 'directions_walk' },
                    { label: 'Sleep Apnea Signs', val: 'Low Risk', color: 'text-success', icon: 'airway' }
                  ].map((comp, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 rounded-3xl bg-slate-50/50 border border-slate-100">
                       <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-primary text-xl">{comp.icon}</span>
                          <span className="text-[13px] font-black text-primary-dark">{comp.label}</span>
                       </div>
                       <span className={`text-[11px] font-black uppercase tracking-widest ${comp.color}`}>{comp.val}</span>
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-white p-8 rounded-[44px] shadow-soft border border-slate-50">
               <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6">Sleep Stages</h3>
               <div className="space-y-4">
                  {[
                    { label: 'Deep Sleep', val: 30, color: 'bg-primary' },
                    { label: 'REM Sleep', val: 25, color: 'bg-indigo-400' },
                    { label: 'Light Sleep', val: 45, color: 'bg-primary-light' }
                  ].map(stage => (
                    <div key={stage.label}>
                       <div className="flex justify-between text-[11px] font-black uppercase tracking-widest mb-2">
                          <span className="text-slate-500">{stage.label}</span>
                          <span className="text-primary-dark">{stage.val}%</span>
                       </div>
                       <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${stage.color} rounded-full transition-all duration-1000`} style={{ width: `${stage.val}%` }} />
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-indigo-50 p-8 rounded-[44px] border border-indigo-100 shadow-sm">
               <h3 className="text-[11px] font-black text-indigo-400 uppercase tracking-widest mb-4">Expert Insight</h3>
               <p className="text-sm font-bold text-indigo-900 leading-relaxed">
                 {childName}'s sleep fragmentation is decreasing. Eliminating the white noise machine might further reduce the 2AM wake-up event.
               </p>
            </div>
          </div>
        )}

        {(activeMetric === 'meltdown' || activeMetric === 'aggression') && (
          <div className="space-y-6">
            <div className={`p-8 rounded-[44px] ${activeMetric === 'meltdown' ? 'bg-amber-50 border-amber-100' : 'bg-rose-50 border-rose-100'} border-2 shadow-sm`}>
               <h3 className={`text-[10px] font-black uppercase tracking-widest ${activeMetric === 'meltdown' ? 'text-amber-500' : 'text-rose-500'} mb-4`}>Core Behavioral Metrics</h3>
               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-5 rounded-3xl shadow-sm">
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Intensity</p>
                     <div className="flex items-center gap-2">
                        <span className={`text-2xl font-black ${activeMetric === 'meltdown' ? 'text-amber-600' : 'text-rose-600'}`}>7.2</span>
                        <span className="text-[10px] font-bold text-slate-300">/ 10</span>
                     </div>
                  </div>
                  <div className="bg-white p-5 rounded-3xl shadow-sm">
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Avg Duration</p>
                     <p className={`text-2xl font-black ${activeMetric === 'meltdown' ? 'text-amber-600' : 'text-rose-600'}`}>12 <span className="text-xs opacity-50">min</span></p>
                  </div>
               </div>
            </div>

            <div className="bg-white p-8 rounded-[44px] shadow-soft border border-slate-50">
               <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6">Triggers & Antecedents</h3>
               <div className="space-y-4">
                  {[
                    { label: 'Transitions', val: 65, icon: 'sync' },
                    { label: 'Sensory Overload', val: 20, icon: 'volume_up' },
                    { label: 'Task Refusal', val: 15, icon: 'block' }
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-4 p-4 rounded-3xl bg-slate-50 border border-slate-100">
                       <span className="material-symbols-outlined text-primary text-xl">{item.icon}</span>
                       <div className="flex-1">
                          <p className="text-[13px] font-black text-primary-dark">{item.label}</p>
                          <div className="h-1.5 w-full bg-slate-200 rounded-full mt-2 overflow-hidden">
                             <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: `${item.val}%` }} />
                          </div>
                       </div>
                       <span className="text-[11px] font-black text-slate-400">{item.val}%</span>
                    </div>
                  ))}
               </div>
            </div>

            <div className="bg-white p-8 rounded-[44px] shadow-soft border border-slate-50">
               <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4">Intervention Success</h3>
               <p className="text-[14px] text-slate-600 font-bold leading-relaxed mb-6">
                 The <span className="text-primary">"Quiet Corner"</span> technique has reduced recovery time by 4 minutes this week.
               </p>
               <div className="h-40 w-full bg-slate-50 rounded-3xl flex items-end justify-around p-4">
                  {[40, 70, 45, 90, 65, 30, 80].map((h, i) => (
                    <div key={i} className={`w-3 rounded-full ${h > 60 ? 'bg-primary' : 'bg-slate-300'}`} style={{ height: `${h}%` }} />
                  ))}
               </div>
               <div className="flex justify-between mt-2 px-2">
                 <span className="text-[8px] font-black text-slate-300 uppercase">Mon</span>
                 <span className="text-[8px] font-black text-slate-300 uppercase">Sun</span>
               </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (view === 'processing') {
    return (
      <div className="h-full bg-white flex flex-col items-center justify-center p-8 text-center animate-fade-in-up">
        <div className="size-24 rounded-full bg-primary/10 flex items-center justify-center mb-6 relative">
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <span className="material-symbols-outlined text-primary text-4xl">neurology</span>
        </div>
        <h2 className="text-xl font-black text-primary-dark mb-2 tracking-tight">AI Analysis in Progress...</h2>
        <p className="text-slate-500 font-bold animate-pulse">Our behavioral model is decoding {childName}'s signals.</p>
        
        {/* Mobile Recording Feedback Simulation */}
        <div className="mt-12 w-full max-w-[200px] h-1.5 bg-slate-100 rounded-full overflow-hidden">
           <div className="h-full bg-primary animate-[loading_2s_ease-in-out_infinite]" style={{ width: '40%' }} />
        </div>
      </div>
    );
  }

  if (view === 'expertChat') {
    const expert = recommendedExperts[0];
    return (
      <div className="h-full bg-background-light flex flex-col animate-fade-in-up">
        <header className="p-4 pt-12 bg-white shadow-sm flex items-center gap-3 border-b border-slate-50">
          <button onClick={() => setView('report')} className="p-2 text-slate-400 active:scale-90 transition-transform">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="relative">
            <img src={expert.img} className="size-11 rounded-2xl object-cover ring-2 ring-primary-light" alt={expert.name} />
            <div className="absolute -bottom-1 -right-1 size-3.5 bg-success rounded-full border-2 border-white shadow-sm" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-black text-primary-dark leading-tight">{expert.name}</h3>
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{expert.role}</p>
          </div>
        </header>

        <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
          {chatMessages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
              <div className={`max-w-[80%] flex flex-col gap-2`}>
                {msg.parts.map((part, pIdx) => (
                  <div key={pIdx}>
                    {part.inlineData && (
                      <div className="rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-slate-200 aspect-video relative">
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                           <span className="material-symbols-outlined text-white text-3xl fill-1">play_circle</span>
                        </div>
                        {/* Simulate video thumbnail if data exists */}
                        <img 
                          src={`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`} 
                          className="w-full h-full object-cover opacity-50"
                          alt="Uploaded media"
                        />
                      </div>
                    )}
                    {part.text && (
                      <div className={`p-4 rounded-3xl text-[14px] font-bold shadow-sm ${
                        msg.role === 'user' ? 'bg-primary text-white rounded-br-none shadow-glow' : 'bg-white text-slate-700 rounded-bl-none border border-slate-100'
                      }`}>
                        {part.text}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white px-5 py-3 rounded-2xl border border-slate-100 flex gap-1.5 items-center">
                <div className="size-1.5 bg-primary/40 rounded-full animate-bounce" />
                <div className="size-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="size-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest ml-2">Expert is typing</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 pb-32 bg-white border-t border-slate-50 space-y-3 shadow-2xl">
          {/* Prompt Chips for Consultation */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
             {["Is this behavior typical?", "How to prevent this?", "Sensory advice"].map(chip => (
               <button 
                 key={chip} 
                 onClick={() => setChatInput(chip)}
                 className="shrink-0 bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-wider active:scale-95 transition-all"
               >
                 {chip}
               </button>
             ))}
          </div>
          <div className="flex gap-3">
            <input 
              className="flex-1 bg-slate-50 rounded-2xl px-6 py-4 text-[14px] font-bold outline-none border-none focus:ring-2 focus:ring-primary/10 transition-all placeholder-slate-300"
              placeholder="Ask a question..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button onClick={handleSendMessage} className="size-14 bg-primary text-white rounded-[24px] shadow-glow flex items-center justify-center transition-all active:scale-90 hover:brightness-110">
              <span className="material-symbols-outlined text-2xl fill-1">send</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'report' && analysisReport) {
    return (
      <div className="h-full bg-white overflow-y-auto scrollbar-hide p-6 animate-fade-in-up">
        <header className="pt-12 mb-8 flex items-center justify-between">
          <button onClick={() => setView('dashboard')} className="p-3 bg-slate-100 rounded-2xl text-slate-600 active:scale-90 transition-transform">
            <span className="material-symbols-outlined">close</span>
          </button>
          <h2 className="text-xl font-extrabold text-primary-dark font-nunito tracking-tight">AI Behavioral Insight</h2>
          <div className="w-10" />
        </header>

        <div className="space-y-6 pb-40">
           <div className="bg-slate-50 p-8 rounded-[44px] border border-slate-100 text-center shadow-inner">
              <h3 className="text-lg font-black text-primary-dark mb-4">{analysisReport.summaryTitle}</h3>
              <div className="flex justify-center gap-3 mb-8">
                {Object.entries(analysisReport.emotions).map(([emo, val]) => (
                  <div key={emo} className="flex flex-col items-center group">
                    <div className="h-24 w-4 bg-slate-200 rounded-full relative overflow-hidden ring-4 ring-white shadow-inner">
                      <div className={`absolute bottom-0 left-0 right-0 ${emo === 'happy' ? 'bg-success' : emo === 'angry' ? 'bg-danger' : 'bg-primary'} transition-all duration-1000 ease-out`} style={{ height: `${val}%` }} />
                    </div>
                    <span className="text-[8px] font-black uppercase text-slate-400 mt-2 tracking-tighter group-hover:text-primary transition-colors">{emo}</span>
                    <span className="text-[9px] font-bold text-slate-300">{val}%</span>
                  </div>
                ))}
              </div>
              <p className="text-[14px] font-bold text-slate-600 leading-relaxed px-4">{analysisReport.correlation}</p>
           </div>

           <div className="bg-white p-8 rounded-[44px] shadow-soft border border-slate-100">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-6">Immediate Support Steps</h3>
              <ul className="space-y-4">
                {analysisReport.whatToDo.map((step, i) => (
                  <li key={i} className="flex gap-4 items-start">
                    <div className="size-7 rounded-2xl bg-primary-light text-primary text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5 border border-primary/10">
                      {i+1}
                    </div>
                    <p className="text-[14px] text-slate-700 font-bold leading-relaxed">{step}</p>
                  </li>
                ))}
              </ul>
           </div>

           <div className="bg-primary/5 p-8 rounded-[44px] border-2 border-primary/10 shadow-glow shadow-primary/5">
              <div className="flex items-center gap-4 mb-6">
                 <div className="relative">
                    <img src={recommendedExperts[0].img} className="size-16 rounded-[24px] object-cover border-4 border-white shadow-xl ring-1 ring-primary/20" alt="expert" />
                    <div className="absolute -top-2 -right-2 bg-success text-white size-6 rounded-lg flex items-center justify-center shadow-md border-2 border-white">
                       <span className="material-symbols-outlined text-[14px] font-bold">verified</span>
                    </div>
                 </div>
                 <div className="flex-1">
                    <h4 className="text-base font-black text-primary-dark">Instant Consultation</h4>
                    <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                       <span className="size-2 rounded-full bg-success animate-pulse" />
                       {recommendedExperts[0].name} is online
                    </p>
                 </div>
              </div>
              <button 
                onClick={startConsultation}
                className="w-full bg-primary text-white py-5 rounded-[30px] shadow-glow font-black text-xs uppercase tracking-widest active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <span className="material-symbols-outlined">chat_bubble</span>
                Discuss this Report
              </button>
           </div>
        </div>
      </div>
    );
  }

  if (view === 'calendar') {
    const days = Array.from({ length: 31 }, (_, i) => i + 1);
    return (
      <div className="h-full bg-white overflow-y-auto p-6 animate-fade-in-up">
        <header className="pt-12 mb-8 flex items-center justify-between">
          <button onClick={() => setView('dashboard')} className="p-3 bg-primary-light rounded-2xl text-primary active:scale-90 transition-transform">
            <span className="material-symbols-outlined">close</span>
          </button>
          <h2 className="text-xl font-extrabold text-primary-dark font-nunito">October 2024</h2>
          <div className="w-10" />
        </header>
        <div className="grid grid-cols-7 gap-1 mb-2 text-center">
          {['S','M','T','W','T','F','S'].map(d => (
            <div key={d} className="text-[10px] font-black text-slate-300 uppercase py-2">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 bg-slate-50 rounded-3xl p-2 border border-slate-100 shadow-inner">
          {days.map(d => {
            const isToday = d === 25;
            return (
              <button 
                key={d} 
                onClick={() => { setSelectedDay(`Oct ${d}`); setView('dashboard'); }}
                className={`aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-bold transition-all relative ${
                  isToday ? 'bg-primary text-white shadow-glow z-10 scale-110' : 'hover:bg-white text-slate-700 active:scale-95'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (view === 'metricDetail') {
    return renderMetricDetail();
  }

  const handleMetricClick = (metric: MetricType) => {
    setActiveMetric(metric);
    setView('metricDetail');
  };

  return (
    <div className="h-full overflow-y-auto bg-background-light p-6 pb-40 scrollbar-hide">
      <div className="pt-12 mb-10 flex flex-col items-center relative">
        <h2 className="text-2xl font-black text-primary font-nunito tracking-tighter mb-6">HeartBridge</h2>
        <div className="flex items-center justify-center gap-4 w-full max-w-xs relative">
          <button onClick={() => setSelectedDay(prev => prev === 'Today' ? 'Yesterday' : 'Today')} className="size-11 rounded-full bg-white shadow-soft text-primary active:scale-90 transition-all flex items-center justify-center border border-slate-100">
            <span className="material-symbols-outlined font-bold">chevron_left</span>
          </button>
          <div className="flex-1 bg-white px-8 py-3.5 rounded-full shadow-soft border border-slate-100 text-center ring-2 ring-primary/5">
             <span className="text-sm font-extrabold text-primary-dark truncate">{selectedDay}</span>
          </div>
          <button onClick={() => setSelectedDay(prev => prev === 'Yesterday' ? 'Today' : 'Tomorrow')} className="size-11 rounded-full bg-white shadow-soft text-primary active:scale-90 transition-all flex items-center justify-center border border-slate-100">
            <span className="material-symbols-outlined font-bold">chevron_right</span>
          </button>
          <button onClick={() => setView('calendar')} className="absolute -right-14 size-11 bg-white rounded-full shadow-soft text-primary flex items-center justify-center active:scale-90 border border-slate-100 transition-transform">
            <span className="material-symbols-outlined text-[20px] fill-1">calendar_month</span>
          </button>
        </div>
      </div>

      <div className="flex justify-around items-end gap-3 mb-10">
        <div className="cursor-pointer active:scale-95 transition-transform" onClick={() => handleMetricClick('sleep')}>
          <WhoopCircle label="Sleep" value={currentMetrics.sleep} color="text-primary" bg="bg-primary-light" comparison={getComparison('sleep')} />
        </div>
        <div className="cursor-pointer active:scale-95 transition-transform" onClick={() => handleMetricClick('meltdown')}>
          <WhoopCircle label="Meltdown" value={currentMetrics.meltdown} color="text-accent-orange" bg="bg-amber-50" comparison={getComparison('meltdown')} />
        </div>
        <div className="cursor-pointer active:scale-95 transition-transform" onClick={() => handleMetricClick('aggression')}>
          <WhoopCircle label="Aggression" value={currentMetrics.aggression} color="text-secondary" bg="bg-rose-50" comparison={getComparison('aggression')} />
        </div>
      </div>

      <div className="bg-white p-6 rounded-[32px] text-center mb-6 border border-slate-50 shadow-soft">
        <p className="text-sm font-bold text-primary-dark leading-tight">
          {childName} is doing great! Based on {selectedDay}'s data, his consistency is <span className="text-primary font-black">{(70 + Math.random()*20).toFixed(0)}%</span>. ✨
        </p>
      </div>

      <section className="bg-white rounded-[44px] p-8 shadow-soft border border-slate-50 mb-8">
        <h3 className="text-sm font-black text-primary-dark mb-6 flex items-center gap-2 uppercase tracking-widest text-[11px]">
          <span className="material-symbols-outlined text-primary fill-1">lightbulb</span> Supporting {childName} Today
        </h3>
        <ul className="space-y-4">
           <li className="flex gap-4 items-start">
              <span className="size-6 rounded-xl bg-primary-light text-primary text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 border border-primary/10">1</span>
              <p className="text-[13px] text-slate-600 font-bold leading-relaxed">
                {currentMetrics.sleep < 60 ? `${childName} might be tired. Stick to familiar, calming routines.` : "Good energy levels! Perfect day for a short community outing."}
              </p>
           </li>
           <li className="flex gap-4 items-start">
              <span className="size-6 rounded-xl bg-primary-light text-primary text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 border border-primary/10">2</span>
              <p className="text-[13px] text-slate-600 font-bold leading-relaxed">
                {currentMetrics.meltdown > 40 ? "Prepare a visual schedule to reduce anxiety during transitions." : "Reinforce positive social interaction with his favorite reward."}
              </p>
           </li>
        </ul>
      </section>

      <div className="bg-white p-8 rounded-[44px] shadow-glow shadow-primary/5 border border-gray-100 mb-12 text-center animate-fade-in-up">
         <div className="mb-8 px-4">
            <h4 className="text-2xl font-black text-primary-dark tracking-tight leading-tight mb-3">
              Need Instant Help?
            </h4>
            <p className="text-sm font-bold text-slate-500 leading-relaxed max-w-[240px] mx-auto">
              Record and we will connect you with expert for free.
            </p>
            <div className="h-1 w-12 bg-primary/20 rounded-full mx-auto mt-6" />
         </div>
         <div className="flex gap-4">
            <button className="flex-1 bg-primary text-white py-6 rounded-[28px] shadow-glow flex flex-col items-center justify-center gap-1 active:scale-95 transition-all">
              <span className="material-symbols-outlined font-bold text-2xl">videocam</span>
              <span className="font-black text-[10px] uppercase tracking-widest">Record</span>
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="flex-1 bg-primary text-white py-6 rounded-[28px] shadow-glow flex flex-col items-center justify-center gap-1 active:scale-95 transition-all">
              <span className="material-symbols-outlined font-bold text-2xl">cloud_upload</span>
              <span className="font-black text-[10px] uppercase tracking-widest">Upload</span>
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="video/*" onChange={handleFileUpload} />
         </div>
      </div>

      <div className="flex flex-row items-center justify-center gap-3 mb-4 text-center animate-fade-in-up">
         <div className="p-2 bg-white rounded-2xl shadow-soft border border-primary/5">
            <HeartBridgeLogo size="size-10" animated={false} />
         </div>
         <p className="text-[11px] font-black text-primary-dark uppercase tracking-[0.1em] opacity-80 font-nunito leading-none text-left whitespace-nowrap">
           80% users recommend these resources
         </p>
      </div>

      <section className="mb-10">
        <div className="flex items-center justify-between px-2 mb-6">
           <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Expert Care</h3>
           <button className="text-[10px] font-black text-primary uppercase">View all</button>
        </div>
        <div className="flex gap-4 overflow-x-auto scrollbar-hide -mx-2 px-2 pb-2">
           {recommendedExperts.map(expert => (
             <div key={expert.id} className="bg-white p-5 rounded-[32px] shadow-soft border border-slate-50 flex items-center gap-4 min-w-[240px] active:scale-[0.98] transition-transform">
               <img src={expert.img} className="size-12 rounded-[18px] object-cover ring-2 ring-slate-50" alt={expert.name} />
               <div>
                 <h4 className="text-sm font-black text-primary-dark truncate">{expert.name}</h4>
                 <p className="text-[10px] font-black text-primary uppercase tracking-widest">{expert.role}</p>
               </div>
             </div>
           ))}
        </div>
      </section>

      <section className="mb-10">
        <div className="flex items-center justify-between px-2 mb-6">
           <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Parenting Library</h3>
           <button className="text-[10px] font-black text-primary uppercase">Browse</button>
        </div>
        <div className="space-y-4">
          {recommendedVideos.map(video => (
            <div key={video.id} className="bg-white p-4 rounded-[32px] shadow-soft border border-slate-50 flex gap-4 active:scale-[0.98] transition-transform">
              <div className="relative w-32 aspect-video rounded-2xl overflow-hidden shadow-sm shrink-0">
                 <img src={video.img} className="size-full object-cover" alt={video.title} />
                 <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                    <span className="material-symbols-outlined text-white text-2xl fill-1 opacity-80">play_circle</span>
                 </div>
                 <div className="absolute bottom-1 right-1 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-black text-white">{video.duration}</div>
              </div>
              <div className="flex flex-col justify-center">
                 <h4 className="text-[14px] font-black text-primary-dark leading-tight">{video.title}</h4>
                 <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Neuro-Training</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const WhoopCircle: React.FC<{ label?: string; value: number; color: string; bg: string; size?: string; textSize?: string; comparison?: { delta: number, improved: boolean } }> = ({ label, value, color, bg, size = "size-24", textSize = "text-xl", comparison }) => {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-3">
       <div className={`${size} rounded-full ${bg} flex items-center justify-center relative shadow-soft border border-white/50 ring-1 ring-slate-100`}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90 scale-95">
             <circle cx="50" cy="50" r={radius} fill="none" stroke="currentColor" strokeWidth="6" className={`${color} opacity-10`} />
             <circle cx="50" cy="50" r={radius} fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className={`${color} transition-all duration-1000 ease-out`} />
          </svg>
          <span className={`${textSize} font-black ${color} tracking-tighter relative z-10`}>{value}%</span>
       </div>
       <div className="text-center min-h-[40px]">
         {label && <p className="text-[11px] font-black text-primary-dark uppercase tracking-widest mb-1">{label}</p>}
         {comparison && (
           <div className={`flex items-center justify-center gap-0.5 text-[10px] font-extrabold uppercase ${comparison.improved ? 'text-success' : 'text-danger'}`}>
              <span className="material-symbols-outlined text-[12px] font-black">
                {comparison.improved ? 'arrow_upward' : 'arrow_downward'}
              </span>
              <span>{Math.abs(comparison.delta)}%</span>
           </div>
         )}
       </div>
    </div>
  );
};

export default AnalyzerView;
