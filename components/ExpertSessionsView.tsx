
import React, { useState } from 'react';
import { Appointment, Message } from '../types';

interface ExpertSessionsViewProps {
  expertName?: string;
}

const ExpertSessionsView: React.FC<ExpertSessionsViewProps> = ({ expertName }) => {
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');

  const appointments: Appointment[] = [
    { id: 'app1', expertId: 'me', expertName: 'Me', expertRole: 'Expert', expertImg: '', date: 'Oct 28', time: '10:00 AM', clientName: 'Emily Rivera' },
    { id: 'app2', expertId: 'me', expertName: 'Me', expertRole: 'Expert', expertImg: '', date: 'Oct 28', time: '02:30 PM', clientName: 'Michael Chen' },
    { id: 'app3', expertId: 'me', expertName: 'Me', expertRole: 'Expert', expertImg: '', date: 'Oct 29', time: '11:15 AM', clientName: 'Sarah Jenkins' },
  ];

  const activeChats = [
    { id: 'c1', name: 'Emily Rivera', lastMsg: 'Andy had a great night, thank you!', time: '10m ago', unread: 2 },
    { id: 'c2', name: 'Michael Chen', lastMsg: 'Should we skip the sensory board?', time: '1h ago', unread: 0 },
  ];

  const chatHistory: Message[] = [
    { id: 'm1', text: "Hello Emily, I was reviewing Andy's latest sensory report.", sender: 'user', timestamp: new Date(Date.now() - 3600000) },
    { id: 'm2', text: "Andy had a great night, thank you! The new routine is helping.", sender: 'parent', timestamp: new Date(Date.now() - 600000) },
  ];

  if (activeChat) {
    const chat = activeChats.find(c => c.id === activeChat);
    return (
      <div className="h-full bg-background-light flex flex-col animate-fade-in-up">
        <header className="p-4 pt-16 bg-white shadow-sm flex items-center gap-4 border-b border-slate-50">
          <button onClick={() => setActiveChat(null)} className="p-3 bg-slate-100 rounded-2xl text-slate-600 active:scale-90 transition-all">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="size-11 rounded-2xl bg-primary-light flex items-center justify-center text-primary font-black">
             {chat?.name[0]}
          </div>
          <div>
            <h3 className="text-sm font-black text-primary-dark">{chat?.name}</h3>
            <p className="text-[9px] font-black text-primary uppercase">Parent · Active Consultation</p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
           {chatHistory.map((msg, i) => (
             <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-3xl text-sm font-bold shadow-sm ${
                  msg.sender === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-white text-slate-700 rounded-bl-none border border-slate-100'
                }`}>
                   {msg.text}
                </div>
             </div>
           ))}
        </div>

        <div className="p-6 pb-12 bg-white border-t border-slate-50 flex gap-3 shadow-2xl">
           <input 
             className="flex-1 bg-slate-50 rounded-2xl px-6 py-4 text-sm font-bold outline-none border-none focus:ring-2 focus:ring-primary/10"
             placeholder="Message parent..."
             value={chatInput}
             onChange={(e) => setChatInput(e.target.value)}
           />
           <button className="size-14 bg-primary text-white rounded-2xl flex items-center justify-center shadow-glow shadow-primary/20 active:scale-90">
             <span className="material-symbols-outlined font-bold">send</span>
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-background-light p-6 pb-40 scrollbar-hide pt-28 animate-fade-in-up">
      <div className="mb-10">
        <h2 className="text-3xl font-black text-primary-dark font-nunito tracking-tighter mb-2">Expert Console</h2>
        <p className="text-sm font-bold text-slate-400">Managing clinical sessions for today.</p>
      </div>

      <section className="mb-10">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Upcoming Appointments</h3>
           <button className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1">
             Sync Calendar <span className="material-symbols-outlined text-[14px]">calendar_today</span>
           </button>
        </div>
        <div className="space-y-4">
          {appointments.map(appt => (
            <div key={appt.id} className="bg-white p-5 rounded-[32px] shadow-soft border border-slate-100 flex items-center gap-4 active:scale-[0.98] transition-all">
               <div className="size-14 bg-primary-light rounded-[22px] flex items-center justify-center text-primary text-xl font-black">
                  {appt.clientName?.[0]}
               </div>
               <div className="flex-1">
                  <p className="text-base font-black text-primary-dark leading-none mb-1">{appt.clientName}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">{appt.date} · {appt.time}</p>
               </div>
               <button className="bg-slate-50 text-slate-400 p-3 rounded-2xl hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">edit_calendar</span>
               </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Parent Conversations</h3>
        <div className="space-y-4">
           {activeChats.map(chat => (
             <button 
               key={chat.id} 
               onClick={() => setActiveChat(chat.id)}
               className="w-full bg-white p-5 rounded-[32px] shadow-soft border border-slate-100 flex items-center gap-4 active:scale-[0.98] transition-all text-left"
             >
                <div className="size-14 bg-slate-50 rounded-[22px] flex items-center justify-center text-slate-300 text-xl font-black relative">
                   {chat.name[0]}
                   {chat.unread > 0 && (
                     <div className="absolute -top-1 -right-1 size-5 bg-danger text-white text-[10px] font-black rounded-full border-2 border-white flex items-center justify-center">
                       {chat.unread}
                     </div>
                   )}
                </div>
                <div className="flex-1 min-w-0">
                   <div className="flex justify-between items-center mb-1">
                      <p className="text-base font-black text-primary-dark truncate">{chat.name}</p>
                      <span className="text-[9px] font-black text-slate-300 uppercase">{chat.time}</span>
                   </div>
                   <p className="text-[11px] font-bold text-slate-400 truncate opacity-70">{chat.lastMsg}</p>
                </div>
             </button>
           ))}
        </div>
      </section>
    </div>
  );
};

export default ExpertSessionsView;
