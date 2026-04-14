
import React, { useState, useEffect, useRef } from 'react';
import { analyzeMedia, getNomiResponse } from '../geminiService';
import { MOCK_THERAPISTS, Therapist } from '../types';

interface CommunityViewProps {
  isExpert?: boolean;
  onAskAI?: (prompt: string) => void;
  childName?: string;
  onNavigateToTherapists?: (filter: 'asap' | 'recommended', therapistId?: string, view?: 'chat' | 'profile', contextMedia?: string | null) => void;
  initialInput?: string;
  initialMedia?: string | null;
  onClearMedia?: () => void;
  onRecordClick?: () => void;
}

interface ChatMessage {
  id: string;
  text?: string;
  media?: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  isRecommendationCard?: boolean;
  recommendedTherapist?: Therapist;
}

const blobToBase64 = (blobUrl: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    fetch(blobUrl)
      .then((res) => res.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          resolve(result);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      })
      .catch(reject);
  });
};

const CommunityView: React.FC<CommunityViewProps> = ({ 
  isExpert, 
  onAskAI, 
  childName = "Sammy", 
  onNavigateToTherapists, 
  initialInput,
  initialMedia,
  onClearMedia,
  onRecordClick
}) => {
  const [view, setView] = useState<'chat' | 'history'>('chat');
  const [inputValue, setInputValue] = useState(initialInput || '');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const [isAnalyzingBehavior, setIsAnalyzingBehavior] = useState(false);
  const [lastAnalyzedMedia, setLastAnalyzedMedia] = useState<string | null>(null);
  
  const [scores, setScores] = useState({ sleep: 72, meltdown: 42, social: 88 });

  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem(`journal:${childName}:${todayStr}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      const calculateScores = (journal: any) => {
        const s1 = (journal.q1 === true ? 1 : 0) * 35;
        const s2 = (journal.q2 === true ? 1 : 0) * 25;
        const s3 = (journal.q3 === false ? 1 : 0) * 20;
        const s4 = (journal.q4 || 0) * 0.20;
        const sleepScore = s1 + s2 + s3 + s4;

        const m1 = (journal.q5 === true ? 1 : 0) * 40;
        const m2 = (journal.q6 || 0) * 0.40;
        const m3 = (journal.q7 === true ? 1 : 0) * 20;
        const meltdownRisk = Math.max(0, Math.min(100, m1 + m2 - m3));

        const c1 = (journal.q8 === true ? 1 : 0) * 35;
        const c2 = (journal.q9 === true ? 1 : 0) * 35;
        const c3 = (journal.q10 || 0) * 0.30;
        const socialScore = c1 + c2 + c3;
        return { sleep: Math.round(sleepScore), meltdown: Math.round(meltdownRisk), social: Math.round(socialScore) };
      };
      const res = calculateScores(parsed);
      setScores(res);
    }
  }, [childName]);

  const getSleepColor = (s: number) => s > 75 ? "#007AFF" : s > 50 ? "#F2C94C" : "#F87171";
  const getMeltdownColor = (m: number) => m < 30 ? "#007AFF" : m < 60 ? "#F2C94C" : "#F87171";
  const getSocialColor = (c: number) => c > 70 ? "#007AFF" : c > 40 ? "#F2C94C" : "#F87171";

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isTyping, view]);

  useEffect(() => {
    if (initialMedia) {
      handleSendMedia(initialMedia);
      onClearMedia?.();
    }
  }, [initialMedia]);

  const handleSendMedia = async (mediaUrl: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      media: mediaUrl,
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    setIsAnalyzingBehavior(true);
    setQuestionCount(0);
    setLastAnalyzedMedia(mediaUrl);
    try {
      const base64Data = await blobToBase64(mediaUrl);
      const mimeType = mediaUrl.includes('mp4') || mediaUrl.includes('webm') || mediaUrl.startsWith('blob:') ? 'video/mp4' : 'image/jpeg';
      const report = await analyzeMedia(base64Data, mimeType, childName);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: `I've reviewed the video. Here is what I see:\n\n${report.observation}`,
        sender: 'bot',
        timestamp: new Date()
      }]);
      setTimeout(() => {
        setMessages(prev => [...prev, {
            id: (Date.now() + 2).toString(),
            text: report.firstQuestion,
            sender: 'bot',
            timestamp: new Date()
        }]);
        setQuestionCount(1);
      }, 800);
    } catch (e) {
      setIsTyping(false);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = async () => {
    if (!inputValue.trim()) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };
    const currentHistory = messages.map(m => ({ 
      sender: m.sender, 
      text: m.text || (m.media ? "[Sent video for analysis]" : "") 
    }));
    setMessages(prev => [...prev, userMsg]);
    const currentInput = inputValue;
    setInputValue('');
    setIsTyping(true);
    try {
        const shouldGiveFinalAdvice = isAnalyzingBehavior && questionCount >= 3;
        const response = await getNomiResponse(currentInput, childName, currentHistory, shouldGiveFinalAdvice);
        setMessages(prev => [...prev, {
            id: Date.now().toString(),
            text: response,
            sender: 'bot',
            timestamp: new Date()
        }]);
        if (isAnalyzingBehavior) {
            setQuestionCount(prev => prev + 1);
            if (shouldGiveFinalAdvice) {
                setIsAnalyzingBehavior(false);
                const recommended = MOCK_THERAPISTS.find(t => t.isOnline) || MOCK_THERAPISTS[0];
                if (recommended) {
                  setTimeout(() => {
                    setMessages(prev => [...prev, {
                      id: (Date.now() + 100).toString(),
                      sender: 'bot',
                      timestamp: new Date(),
                      isRecommendationCard: true,
                      recommendedTherapist: recommended
                    }]);
                  }, 600);
                }
            }
        }
    } catch (e) {
        setIsTyping(false);
    } finally {
        setIsTyping(false);
    }
  };

  const handleQuestionClick = (q: string) => setInputValue(q);

  if (view === 'history') {
    return (
      <div className="h-full bg-white flex flex-col font-sans animate-fade-in">
        <header className="px-6 pt-12 pb-4 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-20">
          <div className="flex items-center gap-3">
              <button onClick={() => setView('chat')} className="size-10 flex items-center justify-center bg-slate-100 rounded-full active:scale-90 transition-transform">
                <span className="material-symbols-outlined text-slate-600">close</span>
              </button>
              <span className="text-[20px] font-bold text-slate-900 font-['Plus_Jakarta_Sans']">History</span>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto px-6 pb-20 scrollbar-hide">
          <section className="mt-8">
            <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-4">Past Conversations</h4>
            <div className="space-y-1">
              <HistoryItem title="Managing 2am waking events" />
              <HistoryItem title="Meltdown prevention at park" />
              <HistoryItem title="Daily Summary Explanation - Oct 28" />
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-white relative flex flex-col font-sans overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-[400px] pointer-events-none" style={{ background: 'linear-gradient(180deg, #F0F7FF 0%, #FFFFFF 100%)' }} />
      
      <header className="relative z-10 px-6 pt-12 pb-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
            <button onClick={() => setView('history')} className="size-10 flex items-center justify-center bg-white/50 backdrop-blur-sm rounded-full active:opacity-60 transition-opacity shadow-sm border border-white/20">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 8H20M4 16H14" stroke="black" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
            <span className="text-[20px] font-bold text-slate-900 font-['Plus_Jakarta_Sans']">Chatbot</span>
        </div>
        <button className="flex items-center gap-1 text-[#007AFF] font-bold text-[14px]">Help <span className="material-symbols-outlined text-[18px]">chevron_right</span></button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-hide px-6 pt-2 pb-48 relative z-10">
        {messages.length === 0 ? (
          <div className="animate-fade-in-up">
            <div className="bg-white rounded-[24px] p-6 border border-[#F2F4F7] shadow-[0_4px_20px_rgba(0,0,0,0.02)] mb-6">
              <div className="text-[12px] font-black text-slate-300 uppercase tracking-widest mb-6 font-['Inter']">Insights Today</div>
              <div className="flex justify-between items-center mb-8 px-2">
                <RingChart label="sleep" value={scores.sleep} color={getSleepColor(scores.sleep)} />
                <RingChart label="meltdown" value={scores.meltdown} color={getMeltdownColor(scores.meltdown)} />
                <RingChart label="social" value={scores.social} color={getSocialColor(scores.social)} />
              </div>
              <div className="space-y-1">
                 {/* Associated questions based on Daily Summary */}
                 <QuestionItem label="Why is sleep affecting behavior?" onClick={() => handleQuestionClick(`Can you explain why ${childName}'s sleep score is affecting their meltdown risk today?`)} />
                 <QuestionItem label="Suggested calming routine?" onClick={() => handleQuestionClick(`The daily summary suggests a calming routine. What specifically should I try tonight?`)} />
                 <QuestionItem label="Optimal learning window?" onClick={() => handleQuestionClick(`How can I make the most of ${childName}'s social readiness window today?`)} />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 pb-10">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
                <div className={`max-w-[85%] flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  {msg.media && (
                    <div className="mb-2 rounded-[22px] overflow-hidden border border-[#F2F4F7] shadow-sm bg-slate-100 w-full">
                      {isVideo(msg.media) ? <video src={msg.media} controls className="w-full aspect-video object-cover" /> : <img src={msg.media} className="w-full aspect-video object-cover" />}
                    </div>
                  )}
                  {msg.text && (
                    <div className={`p-4 rounded-[22px] text-[15px] font-semibold leading-relaxed shadow-sm whitespace-pre-wrap ${msg.sender === 'user' ? 'bg-[#007AFF] text-white rounded-br-none' : 'bg-[#F2F4F7] text-slate-700 rounded-bl-none'}`}>
                      {msg.text}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
               <div className="flex justify-start animate-fade-in-up">
                  <div className="bg-[#F2F4F7] p-3 rounded-full flex gap-1.5 items-center">
                    <div className="size-1.5 bg-[#007AFF]/40 rounded-full animate-bounce" />
                    <div className="size-1.5 bg-[#007AFF]/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="size-1.5 bg-[#007AFF]/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
               </div>
            )}
          </div>
        )}
      </div>

      <div className="absolute bottom-28 left-0 right-0 px-6 z-20">
         <div className="bg-white rounded-[99px] h-[56px] flex items-center pl-4 pr-2 border border-[#F2F4F7] shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
            <button onClick={onRecordClick} className="size-10 flex items-center justify-center text-slate-400 active:scale-90 transition-transform"><span className="material-symbols-outlined text-[24px]">photo_camera</span></button>
            <input type="text" placeholder="Ask anything" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} className="flex-1 bg-transparent border-none outline-none text-[15px] text-[#1A1A1A] placeholder-[#9E9E9E] px-3 font-semibold" />
            <button onClick={handleSend} className={`size-10 rounded-full flex items-center justify-center transition-all ${inputValue.trim() ? 'bg-[#007AFF] text-white' : 'bg-slate-100 text-slate-300'}`}><span className="material-symbols-outlined text-[20px] font-bold">arrow_upward</span></button>
         </div>
      </div>
    </div>
  );
};

const isVideo = (url: string) => url.includes('blob:') || url.includes('.mp4') || url.includes('.webm');

const RingChart: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => {
  const [displayValue, setDisplayValue] = useState(0);
  useEffect(() => {
    let startTime: number;
    const duration = 1200;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(ease * value));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [value]);
  const radius = 38;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayValue / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative size-[86px] flex items-center justify-center">
        <svg className="size-full -rotate-90 transform" viewBox="0 0 86 86">
          <circle cx="43" cy="43" r={radius} stroke="#F2F4F7" strokeWidth={strokeWidth} fill="none" />
          <circle cx="43" cy="43" r={radius} stroke={color} strokeWidth={strokeWidth} fill="none" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pt-0.5">
           <div className="flex items-baseline"><span className="text-[22px] font-bold text-[#1A1A1A]">{displayValue}</span><span className="text-[14px] font-bold text-[#1A1A1A]">%</span></div>
        </div>
      </div>
      <span className="text-[11px] font-bold text-[#9E9E9E] capitalize">{label}</span>
    </div>
  );
};

const QuestionItem: React.FC<{ label: string; onClick?: () => void }> = ({ label, onClick }) => (
  <button onClick={onClick} className="w-full h-[52px] flex items-center justify-between px-3 group active:opacity-60 transition-opacity rounded-[12px] hover:bg-slate-50">
    <div className="flex items-center gap-3"><span className="material-symbols-outlined text-[#007AFF] text-[18px]">search</span><span className="text-[15px] font-bold text-[#007AFF] truncate">{label}</span></div>
    <span className="material-symbols-outlined text-[#007AFF] text-[20px]">chevron_right</span>
  </button>
);

const HistoryItem: React.FC<{ title: string }> = ({ title }) => (
  <div className="w-full h-[48px] flex items-center justify-between px-3 group active:opacity-60 transition-opacity rounded-[12px] hover:bg-slate-50 cursor-pointer">
    <div className="flex items-center gap-3">
      <span className="material-symbols-outlined text-slate-400 text-[18px]">chat</span>
      <span className="text-[15px] font-semibold text-slate-600 truncate">{title}</span>
    </div>
    <span className="material-symbols-outlined text-slate-300 text-[18px]">chevron_right</span>
  </div>
);

export default CommunityView;
