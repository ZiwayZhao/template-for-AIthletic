
import React from 'react';
import { Appointment, ChildProfile } from '../types';

interface ProfileViewProps {
  appointments?: Appointment[];
  childProfile?: ChildProfile | null;
  onLogout?: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ appointments = [], childProfile, onLogout }) => {
  const clinicalArchives = [
    { id: '1', title: 'Weekly ABA Progress', type: 'Lesson Log', date: 'Oct 20, 2024', icon: 'auto_stories' },
    { id: '2', title: 'Physician Feedback', type: 'Clinical Note', date: 'Oct 15, 2024', icon: 'clinical_notes' },
    { id: '3', title: 'Q3 Assessment Report', type: 'Diagnostic', date: 'Sep 30, 2024', icon: 'analytics' },
  ];

  return (
    <div className="h-full overflow-y-auto bg-white pb-40 scrollbar-hide pt-24 px-6 animate-fade-in-up">
      <div className="flex flex-col items-center mb-12 text-center">
        <div className="relative mb-6">
          <div className="w-32 h-32 rounded-[40px] border-4 border-slate-50 shadow-xl overflow-hidden bg-slate-100 ring-8 ring-slate-50">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${childProfile?.parentName || 'Parent'}`} className="size-full object-cover" />
          </div>
          <div className="absolute -bottom-2 -right-2 w-14 h-14 rounded-2xl border-4 border-white shadow-md overflow-hidden bg-white">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${childProfile?.name || 'Child'}`} className="size-full object-cover" />
          </div>
        </div>
        <h2 className="text-2xl font-black text-primary-dark font-nunito">{childProfile?.parentName || 'Parent Name'}</h2>
        <p className="text-primary font-black uppercase tracking-[0.2em] text-[10px] mt-2">Personalizing Support for {childProfile?.name || 'Child'}</p>
        
        <div className="mt-8 bg-primary/5 px-6 py-3 rounded-full border border-primary/10 flex items-center gap-2">
           <span className="material-symbols-outlined text-[16px] text-primary fill-1">stars</span>
           <span className="text-[11px] font-black text-primary uppercase tracking-widest">{childProfile?.points || 0} Reward Points</span>
        </div>
      </div>

      <div className="space-y-10">
        <section>
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 ml-2">Clinical Data Layer</h3>
          <div className="grid grid-cols-1 gap-4">
            {clinicalArchives.map(record => (
              <div key={record.id} className="bg-slate-50 p-5 rounded-[2.5rem] border border-slate-100 flex items-center gap-4 active:scale-[0.98] transition-all cursor-pointer">
                <div className="size-11 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm">
                  <span className="material-symbols-outlined">{record.icon}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-black text-primary-dark">{record.title}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{record.type}</p>
                </div>
                <span className="text-[9px] font-black text-slate-300 uppercase">{record.date}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 ml-2">Child Personalization</h3>
          <div className="bg-slate-50 p-8 rounded-[44px] border border-slate-100 space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-white/50">
                 <span className="text-xs font-black text-slate-400 uppercase">Support Level</span>
                 <span className="text-sm font-black text-secondary">{childProfile?.severity}</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-xs font-black text-slate-400 uppercase">Primary Goals</span>
                 <span className="text-[13px] font-black text-primary text-right pl-4 line-clamp-1">{childProfile?.goals?.join(', ')}</span>
              </div>
          </div>
        </section>

        <section>
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 ml-2">Upcoming Sessions</h3>
          {appointments.length > 0 ? (
            <div className="space-y-3">
              {appointments.map((appt) => (
                <div key={appt.id} className="bg-white p-5 rounded-[2.5rem] shadow-soft border border-slate-50 flex items-center gap-4">
                   <img src={appt.expertImg} className="size-11 rounded-2xl object-cover" />
                   <div className="flex-1">
                      <p className="text-sm font-black text-primary-dark">{appt.expertName}</p>
                      <p className="text-[10px] font-bold text-primary uppercase">{appt.date} • {appt.time}</p>
                   </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50/50 border-2 border-dashed border-slate-100 rounded-[3rem] p-10 text-center">
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No Active Sessions</p>
            </div>
          )}
        </section>

        <div className="pt-8 pb-12">
          <button onClick={onLogout} className="w-full bg-rose-50 text-rose-500 py-6 rounded-[32px] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 active:scale-95 transition-all">
            <span className="material-symbols-outlined text-xl">logout</span> Sign Out
          </button>
          <p className="text-center text-[9px] font-black text-slate-300 uppercase tracking-widest mt-8">Version 2.5.0 • Encrypted HIPAA Compliant</p>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
