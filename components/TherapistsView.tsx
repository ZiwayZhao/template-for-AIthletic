
import React, { useState, useEffect, useRef } from 'react';
import { Therapist, MOCK_THERAPISTS } from '../types';

interface TherapistsViewProps {
  initialTab?: 'asap' | 'recommended';
  initialTherapistId?: string;
  initialView?: 'list' | 'profile' | 'chat';
  initialMediaContext?: string | null;
  onBack?: () => void;
}

type ViewState = 'list' | 'profile' | 'chat';

const TherapistsView: React.FC<TherapistsViewProps> = ({ 
  initialTab = 'asap', 
  initialTherapistId, 
  initialView = 'profile',
  initialMediaContext = null,
  onBack 
}) => {
  const [activeTab, setActiveTab] = useState<'asap' | 'recommended'>(initialTab);
  const [view, setView] = useState<ViewState>(initialView || 'list');
  const [selectedTherapist, setSelectedTherapist] = useState<Therapist | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('Oct 28');
  const [selectedTime, setSelectedTime] = useState('10:00 AM');
  const [chatInput, setChatInput] = useState('');
  const [profileScrollOffset, setProfileScrollOffset] = useState(0);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isTyping]);

  useEffect(() => {
    if (initialTherapistId) {
      const found = MOCK_THERAPISTS.find(t => t.id === initialTherapistId);
      if (found) {
        setSelectedTherapist(found);
        setView(initialView);
        if (initialView === 'chat') {
          const initialMsgs = [];
          if (initialMediaContext) {
            initialMsgs.push({
              id: 'media-context',
              media: initialMediaContext,
              sender: 'user',
              timestamp: new Date()
            });
          }
          initialMsgs.push({
            id: 'welcome',
            text: `Hello! I'm ${found.name.split(' ')[0]}. I've just reviewed the behavior clip you shared. It takes a lot of strength to handle these moments—I'm here to help. How are you and your little one feeling right now?`,
            sender: 'bot',
            timestamp: new Date()
          });
          setChatMessages(initialMsgs);
        }
      }
    }
  }, [initialTherapistId, initialView, initialMediaContext]);

  const handleCardClick = (therapist: Therapist) => {
    setSelectedTherapist(therapist);
    setProfileScrollOffset(0);
    setView('profile');
  };

  const handleConsultClick = (e: React.MouseEvent, therapist: Therapist) => {
    e.stopPropagation();
    setSelectedTherapist(therapist);
    setChatMessages([{
      id: 'welcome',
      text: `Hello! I'm ${therapist.name.split(' ')[0]}. How can I help you and your family today?`,
      sender: 'bot',
      timestamp: new Date()
    }]);
    setView('chat');
  };

  const handleSend = () => {
    if (!chatInput.trim()) return;
    const userMsg = {
      id: Date.now().toString(),
      text: chatInput,
      sender: 'user',
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);
    // Simulate therapist response
    setTimeout(() => {
      setIsTyping(false);
      setChatMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: "I understand. Let's work through this together. Could you tell me more about what triggered that moment?",
        sender: 'bot',
        timestamp: new Date()
      }]);
    }, 1500);
  };

  const isVideo = (url?: string) => url ? (url.includes('.mp4') || url.includes('.webm') || url.startsWith('blob:')) : false;

  const therapists = activeTab === 'asap' 
    ? MOCK_THERAPISTS.filter(t => t.isOnline || t.tags.includes('Crisis')) 
    : MOCK_THERAPISTS.filter(t => !t.isOnline && !t.tags.includes('Crisis'));

  if (view === 'profile' && selectedTherapist) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col overflow-hidden animate-fade-in-up">
        <header className="px-6 py-4 pt-12 flex items-center gap-4 border-b border-slate-50 bg-white/95 backdrop-blur-md z-[70] shrink-0">
          <button onClick={() => setView('list')} className="p-3 bg-slate-100 rounded-full text-slate-600 active:scale-90 transition-transform"><span className="material-symbols-outlined">arrow_back</span></button>
          <div className={`flex-1 transition-all duration-300 transform ${profileScrollOffset > 60 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
            <h2 className="text-sm font-black text-slate-900 truncate leading-none">{selectedTherapist.name}</h2>
            <p className="text-[9px] font-black text-[#4A6CF7] uppercase mt-1 tracking-widest">{selectedTherapist.role}</p>
          </div>
          <button className="p-2 text-slate-300"><span className="material-symbols-outlined">share</span></button>
        </header>
        <div className="flex-1 overflow-y-auto scrollbar-hide font-display" onScroll={(e) => setProfileScrollOffset(e.currentTarget.scrollTop)}>
          <div className="p-6 text-center pb-64">
            <div className="relative inline-block mb-6">
              <img src={selectedTherapist.image} className="size-40 rounded-[2.5rem] object-cover shadow-2xl ring-8 ring-slate-50 border-4 border-white mx-auto" alt={selectedTherapist.name} />
              <div className="absolute bottom-1 right-1 bg-[#4ADE80] text-white size-11 rounded-2xl flex items-center justify-center border-4 border-white shadow-lg"><span className="material-symbols-outlined text-[24px] font-black">verified</span></div>
            </div>
            <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tighter">{selectedTherapist.name}</h1>
            <div className="flex items-center gap-2 justify-center mb-8">
              <span className="material-symbols-outlined text-[#FFB84C] text-[20px] fill-1">star</span>
              <span className="text-base font-black text-slate-700">{selectedTherapist.rating}</span>
              <span className="text-slate-300 text-[11px] font-black uppercase tracking-widest ml-1">({selectedTherapist.reviews} reviews)</span>
            </div>
            <p className="text-xl font-bold text-slate-600 leading-tight mb-10 px-4">{selectedTherapist.headline}</p>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-3xl border-t border-slate-100 p-6 z-[80] flex items-center gap-3 pb-safe">
          <button onClick={() => setView('chat')} className="size-16 min-w-[64px] bg-slate-100 text-slate-600 rounded-[1.8rem] flex items-center justify-center active:scale-90 transition-transform shadow-sm"><span className="material-symbols-outlined text-[28px]">chat_bubble</span></button>
          <button onClick={() => setIsBookingModalOpen(true)} className="flex-1 bg-[#4A6CF7] text-white py-5 rounded-[2rem] text-sm font-black uppercase shadow-xl">Book Session</button>
        </div>
      </div>
    );
  }

  if (view === 'chat' && selectedTherapist) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col overflow-hidden animate-fade-in-up font-sans">
        <header className="px-6 py-4 pt-12 flex items-center gap-4 border-b border-slate-50 bg-white/95 backdrop-blur-md z-[70] shrink-0">
          <button onClick={() => setView('list')} className="p-3 bg-slate-100 rounded-full text-slate-600 active:scale-90 transition-transform">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="flex items-center gap-3">
            <img src={selectedTherapist.image} className="size-10 rounded-full object-cover" />
            <div>
                <h3 className="text-sm font-bold text-slate-900">{selectedTherapist.name}</h3>
                <p className="text-[9px] font-black text-[#4ADE80] uppercase">Online Now</p>
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#F9FAFB] scrollbar-hide">
          {chatMessages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
               <div className={`max-w-[80%] flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                  {msg.media && (
                    <div className="mb-2 rounded-[20px] overflow-hidden border border-slate-100 bg-white w-full max-w-[240px] shadow-sm">
                       {isVideo(msg.media) ? <video src={msg.media} controls className="w-full aspect-video object-cover" /> : <img src={msg.media} className="w-full aspect-video object-cover" />}
                    </div>
                  )}
                  {msg.text && (
                    <div className={`p-4 rounded-[20px] text-sm font-bold shadow-sm whitespace-pre-wrap ${msg.sender === 'user' ? 'bg-[#4A6CF7] text-white rounded-br-none' : 'bg-white text-slate-700 rounded-bl-none border border-slate-100'}`}>
                       {msg.text}
                    </div>
                  )}
               </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
               <div className="bg-white p-3 rounded-2xl flex gap-1.5 items-center border border-slate-100 shadow-sm">
                 <div className="size-1.5 bg-slate-300 rounded-full animate-bounce" />
                 <div className="size-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                 <div className="size-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
               </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
        <div className="p-6 bg-white border-t border-slate-100 pb-safe shrink-0">
          <div className="flex gap-3 mb-2">
              <input 
                value={chatInput} 
                onChange={e => setChatInput(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
                className="flex-1 bg-slate-50 rounded-full px-6 py-4 text-sm font-bold outline-none text-slate-900 placeholder-slate-400" 
                placeholder="Type a message..." 
              />
              <button onClick={handleSend} className="size-14 bg-[#4A6CF7] text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                <span className="material-symbols-outlined">send</span>
              </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-[#F9FAFB] flex flex-col font-sans overflow-hidden">
      <header className="px-4 py-3 flex items-center pt-14 pb-4 bg-white sticky top-0 z-10">
        <button onClick={onBack} className="size-10 flex items-center justify-center -ml-2 text-slate-900 active:opacity-60"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
        <h1 className="flex-1 text-center text-[18px] font-bold text-slate-900 mr-8 font-['Plus_Jakarta_Sans']">Therapists</h1>
      </header>
      <div className="flex-1 overflow-y-auto scrollbar-hide px-4 pt-2 pb-20">
        <div className="bg-[#F2F4F7] p-1 rounded-full flex h-[48px] mb-6">
          <button onClick={() => setActiveTab('asap')} className={`flex-1 rounded-full text-[14px] font-semibold transition-all flex items-center justify-center ${activeTab === 'asap' ? 'bg-white text-[#4A6CF7] shadow-sm' : 'text-[#667085]'}`}>asap</button>
          <button onClick={() => setActiveTab('recommended')} className={`flex-1 rounded-full text-[14px] font-semibold transition-all flex items-center justify-center ${activeTab === 'recommended' ? 'bg-white text-[#4A6CF7] shadow-sm' : 'text-[#667085]'}`}>recommended</button>
        </div>
        <div className="relative mb-6">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#99A1AF]"><span className="material-symbols-outlined text-[20px]">search</span></div>
          <input type="text" placeholder="Search for therapist" className="w-full h-[52px] bg-[#F2F4F7] rounded-[99px] pl-11 pr-4 text-[14px] text-slate-900 placeholder-[#99A1AF] outline-none border-none" />
        </div>
        <div className="space-y-4">
          {therapists.map(therapist => (
            <div key={therapist.id} onClick={() => handleCardClick(therapist)} className="bg-white p-4 rounded-[24px] shadow-[0_2px_12px_rgba(0,0,0,0.03)] border border-slate-50 cursor-pointer">
               <div className="flex gap-4 mb-4">
                  <div className="relative shrink-0">
                     <img src={therapist.image} className="size-[64px] rounded-full object-cover" alt={therapist.name} />
                     {therapist.isOnline && <div className="absolute top-0 left-0 size-3.5 bg-[#4ADE80] rounded-full border-2 border-white"></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                     <h3 className="text-[16px] font-bold text-slate-900 truncate mb-0.5">{therapist.name}</h3>
                     <p className="text-[13px] font-medium text-slate-500 truncate mb-0.5">{therapist.role}</p>
                     <p className="text-[12px] text-slate-400 truncate">{therapist.clinic}</p>
                  </div>
               </div>
               <div className="flex gap-3">
                  <button onClick={(e) => handleConsultClick(e, therapist)} className="flex-1 h-[44px] bg-[#536DFE] text-white rounded-full text-[14px] font-semibold shadow-md flex items-center justify-center gap-2">Consult</button>
                  <button className="flex-1 h-[44px] bg-white text-[#536DFE] border border-[#536DFE] rounded-full text-[14px] font-semibold flex items-center justify-center gap-2">Book</button>
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TherapistsView;
