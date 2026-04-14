
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { getNomiResponse } from '../geminiService';

export const HeartBridgeLogo: React.FC<{ size?: string; animated?: boolean; variant?: 'bubble' | 'icon' }> = ({ size = "size-12", animated = true, variant = 'bubble' }) => (
  <div className={`${size} relative flex items-center justify-center`}>
    {animated && (
      <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-10" />
    )}
    <svg viewBox="0 0 100 100" className="w-full h-full relative z-10 drop-shadow-md">
      <path 
        d={variant === 'bubble' 
          ? "M 50 96 C 90 75 100 58 100 38 C 100 15 80 10 65 20 Q 50 32 35 20 C 20 10 0 15 0 38 C 0 58 10 75 20 85 L 8 100 L 40 92 Q 45 96 50 96 Z"
          : "M 50 96 C 90 75 100 58 100 38 C 100 15 80 10 65 20 Q 50 32 35 20 C 20 10 0 15 0 38 C 0 58 10 75 50 96 Z"
        } 
        fill="#74A7E0" 
      />
      <g transform="translate(0, 8)">
        <path d="M 36 38 Q 50 28 64 38" fill="none" stroke="#E9C46A" strokeWidth="3" strokeLinecap="round" />
        <path d="M 32 46 Q 50 32 68 46" fill="none" stroke="white" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="41" y1="36" x2="41" y2="40.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <line x1="47" y1="33" x2="47" y2="38.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <line x1="53" y1="33" x2="53" y2="38.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <line x1="59" y1="36" x2="59" y2="40.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g transform="translate(0, 1)">
        <circle cx="43" cy="58" r="3" fill="white" />
        <circle cx="57" cy="58" r="3" fill="white" />
        <path d="M 36 67 Q 50 84 64 67" fill="none" stroke="white" strokeWidth="4.5" strokeLinecap="round" />
      </g>
    </svg>
  </div>
);

interface ChatViewProps {
  childName?: string;
  prefilledPrompt?: string;
}

const ChatView: React.FC<ChatViewProps> = ({ childName = "Andy", prefilledPrompt }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Hi there! I'm your HeartBridge Assistant. I'm here to help you support ${childName}. Ask me anything about behavioral insights, resources, or community threads.`,
      sender: 'nomi', 
      timestamp: new Date()
    }
  ]);
  
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasTriggeredPrefill = useRef(false);

  useEffect(() => {
    if (prefilledPrompt && !hasTriggeredPrefill.current) {
      handleSend(prefilledPrompt);
      hasTriggeredPrefill.current = true;
    }
  }, [prefilledPrompt]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSend = async (textOverride?: string) => {
    const text = textOverride || inputValue;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await getNomiResponse(text, childName);
      const nomiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: response || `I'm here to support you and ${childName}.`,
        sender: 'nomi',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, nomiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <header className="p-6 pt-12 border-b border-slate-50 text-center">
        <h3 className="text-base font-black text-primary-dark font-nunito tracking-tight">AI Clinical Assistant</h3>
        <p className="text-[10px] font-black text-primary uppercase tracking-widest mt-1 opacity-60">Personalized for {childName}</p>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
            <div className={`flex flex-col gap-2 max-w-[85%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
               <div className={`p-4 rounded-3xl text-[14px] leading-relaxed shadow-sm ${
                 msg.sender === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-slate-50 text-slate-700 rounded-bl-none border border-slate-100'
               }`}>
                 {msg.text}
               </div>
               <span className="text-[9px] font-black text-slate-300 px-2 uppercase tracking-widest">
                 {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
               </span>
            </div>
          </div>
        ))}
        {isTyping && (
           <div className="flex gap-2 items-center text-primary/40 animate-pulse">
              <span className="text-[10px] font-black uppercase tracking-widest ml-2">Assistant is thinking...</span>
           </div>
        )}
      </div>

      <div className="p-6 bg-white border-t border-slate-50 space-y-4 pb-12">
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          {["Sensory advice", "Behavior analysis", "Find a specialist"].map(chip => (
            <button 
              key={chip} 
              onClick={() => setInputValue(chip)}
              className="shrink-0 bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest active:scale-95 transition-all"
            >
              {chip}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <input 
            className="flex-1 bg-slate-50 rounded-2xl px-6 py-4 text-sm font-bold outline-none border-none focus:ring-2 focus:ring-primary/10 transition-all placeholder-slate-300"
            placeholder="Ask anything..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button onClick={() => handleSend()} className="size-14 bg-primary text-white rounded-[24px] shadow-glow flex items-center justify-center transition-all active:scale-90 disabled:opacity-50" disabled={isTyping}>
            <span className="material-symbols-outlined text-2xl fill-1">send</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatView;
