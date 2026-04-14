
import React, { useState, useMemo, useEffect } from 'react';
import { SubscriptionTier, AppTab } from '../types';

interface PredictiveSupportViewProps {
  childName?: string;
  tier?: SubscriptionTier;
  onUpgrade?: () => void;
  onAskAI?: (prompt: string) => void;
  onDailyTipClick?: (tip: string) => void;
  onNavigate?: (tab: AppTab) => void;
}

type MetricKey = 'sleep' | 'meltdown' | 'communication';

// --- Sub-components for Daily Journal ---

const TogglePill: React.FC<{ 
  value: boolean | null; 
  onChange: (val: boolean) => void 
}> = ({ value, onChange }) => (
  <div className="flex gap-2">
    <button 
      onClick={() => onChange(false)}
      className={`px-4 py-2 rounded-xl text-[13px] font-black uppercase tracking-wider transition-all border ${
        value === false ? 'bg-[#1A1A1A] text-white border-transparent' : 'bg-white text-slate-400 border-slate-100'
      }`}
    >
      No
    </button>
    <button 
      onClick={() => onChange(true)}
      className={`px-4 py-2 rounded-xl text-[13px] font-black uppercase tracking-wider transition-all border ${
        value === true ? 'bg-[#007AFF] text-white border-transparent' : 'bg-white text-slate-400 border-slate-100'
      }`}
    >
      Yes
    </button>
  </div>
);

const IntensitySlider: React.FC<{ 
  label: string; 
  value: number; 
  minLabel?: string;
  maxLabel?: string;
  onChange: (val: number) => void 
}> = ({ label, value, minLabel = "Low", maxLabel = "High", onChange }) => {
  return (
    <div className="mt-2 animate-fade-in-up">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[13px] font-bold text-slate-400 font-['Inter']">{label}</span>
        <span className="text-[14px] font-black text-slate-900">{value}%</span>
      </div>
      <div className="relative h-6 flex items-center mb-2">
        <div className="absolute inset-x-0 h-1.5 bg-slate-100 rounded-full overflow-hidden">
           <div 
             className="h-full bg-slate-400 transition-all duration-300" 
             style={{ width: `${value}%` }} 
           />
        </div>
        <input 
          type="range" 
          min="0" 
          max="100" 
          value={value} 
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="absolute inset-x-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <div 
          className="absolute size-6 bg-white rounded-full shadow-md border-2 border-slate-300 transition-all duration-75 pointer-events-none z-20"
          style={{ left: `calc(${value}% - 12px)` }}
        />
      </div>
      <div className="flex justify-between text-[10px] font-black text-slate-300 uppercase tracking-widest">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
};

// --- Ring Component ---

const AnimatedRing: React.FC<{ 
  label: string; 
  value: number; 
  color: string;
}> = ({ label, value, color }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime: number;
    const duration = 1200;
    const targetValue = value;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(ease * targetValue);
      if (progress < 1) requestAnimationFrame(animate);
    };
    const handle = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(handle);
  }, [value]);

  const radius = 39;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayValue / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
        <div className="relative size-[86px]">
          <svg className="size-full -rotate-90 transform" viewBox="0 0 86 86">
              <circle cx="43" cy="43" r="39" stroke="#F1F5F9" strokeWidth="8" fill="none" />
              <circle 
                cx="43" 
                cy="43" 
                r="39" 
                stroke={color} 
                strokeWidth="8" 
                fill="none" 
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center pt-1">
              <span className="text-[17px] font-black text-[#1A1A1A] leading-none">
                {displayValue.toFixed(0)}<span className="text-[11px] font-bold text-slate-400">%</span>
              </span>
          </div>
        </div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{label}</span>
    </div>
  );
};

// --- Refined Trend Chart Module ---

const MetricTrendChart: React.FC<{
  title: string;
  score: number;
  color: string;
  optimalValue: number;
  bars: number[];
  advice: string;
}> = ({ title, score, color, optimalValue, bars, advice }) => {
  return (
    <div className="bg-white rounded-[32px] border border-slate-100 p-7 mb-6 shadow-[0_4px_20px_rgba(0,0,0,0.02)] animate-fade-in-up">
      <div className="flex flex-col mb-8">
        <h3 className="text-[12px] font-black text-slate-300 uppercase tracking-widest mb-1">{title} Trends</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-[32px] font-black text-slate-900 leading-none">{score.toFixed(1)}%</span>
        </div>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1.5 opacity-60">WEEKLY OVERVIEW</p>
      </div>

      <div className="relative h-40 w-full mb-8 px-1">
        {/* Weekly Bars */}
        <div className="absolute inset-0 flex items-end justify-between px-2 z-10 gap-1">
          {['M','T','W','T','F','S','S'].map((day, i) => {
            const h = bars[i] || 15;
            const isToday = i === 6;
            return (
              <div key={i} className="flex flex-col items-center gap-2.5 flex-1 h-full justify-end">
                <div 
                  className="w-1.5 rounded-full transition-all duration-1000 ease-out" 
                  style={{ 
                    height: `${h}%`, 
                    backgroundColor: color, 
                    opacity: isToday ? 1 : 0.25,
                    boxShadow: isToday ? `0 4px 12px ${color}33` : 'none'
                  }} 
                />
                <span className={`text-[10px] font-black uppercase ${isToday ? 'text-slate-900' : 'text-slate-300'}`}>{day}</span>
              </div>
            );
          })}
        </div>

        {/* Optimal Trend Line - Foreground */}
        <div className="absolute w-full border-t-[1.5px] border-dashed border-primary/40 z-20 pointer-events-none" style={{ bottom: `${optimalValue}%` }}>
           <div className="flex justify-between items-center -translate-y-1/2">
             <div className="bg-white/95 backdrop-blur-sm px-2 py-0.5 rounded shadow-sm text-[9px] font-black text-primary uppercase tracking-wider">Optimal</div>
             <span className="text-[10px] font-black text-primary pr-1 bg-white/95 backdrop-blur-sm rounded px-1">{optimalValue}%</span>
           </div>
        </div>
      </div>

      <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100/50">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5">What to do</p>
        <p className="text-[13px] font-bold text-slate-700 leading-relaxed">{advice}</p>
      </div>
    </div>
  );
};

// --- Main View ---

export const PredictiveSupportView: React.FC<PredictiveSupportViewProps> = ({ 
  childName = "Andy", 
  onAskAI,
  onNavigate
}) => {
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [journalData, setJournalData] = useState<any>({
    q1: null, q2: null, q3: null, q4: 50,
    q5: null, q6: 0, q7: null,
    q8: null, q9: null, q10: 50
  });

  const [scores, setScores] = useState({ sleepScore: 72.4, meltdownRisk: 42.1, socialScore: 88.5 });

  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem(`journal:${childName}:${todayStr}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      setJournalData(parsed);
      setScores(calculateScores(parsed));
      setIsJournalOpen(false);
    } else {
      setIsJournalOpen(true);
    }
  }, [childName]);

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

    return { 
      sleepScore: Number(sleepScore.toFixed(1)), 
      meltdownRisk: Number(meltdownRisk.toFixed(1)), 
      socialScore: Number(socialScore.toFixed(1)) 
    };
  };

  const handleSaveJournal = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    localStorage.setItem(`journal:${childName}:${todayStr}`, JSON.stringify(journalData));
    setScores(calculateScores(journalData));
    setIsJournalOpen(false);
  };

  // Color logic updated per user request
  const getSleepColor = (s: number) => s < 40 ? "#F87171" : "#007AFF";
  const getMeltdownColor = (m: number) => m > 60 ? "#F87171" : "#007AFF";
  const getSocialColor = (c: number) => c < 40 ? "#F87171" : "#007AFF";

  // Simplified Advice for Chart Details
  const sleepAdvice = scores.sleepScore < 60 
    ? `${childName} might be more sensitive today due to sleep quality. Stay patient.` 
    : `${childName} is well-rested. Stick to the routine to keep him comfortable.`;

  const meltdownAdvice = scores.meltdownRisk > 40 
    ? `He might feel overwhelmed this morning. Keep the house quiet and avoid busy places.` 
    : `Meltdown risk is low. Today is a safe day for small adventures.`;

  const socialAdvice = scores.socialScore < 60 
    ? `Social energy is low today. Don't push for interaction or visits.` 
    : `${childName} is ready to connect! Good day for turn-taking games.`;

  if (isJournalOpen) {
    return (
      <div className="fixed inset-0 z-[100] bg-white flex flex-col animate-fade-in-up font-sans">
        <header className="px-6 pt-14 pb-4 flex items-center justify-between sticky top-0 z-10 bg-white border-b border-slate-50">
          <button onClick={() => setIsJournalOpen(false)} className="text-slate-400 font-bold text-sm">Skip</button>
          <span className="text-[14px] font-black text-slate-900 uppercase tracking-widest">Daily Journal</span>
          <div className="w-10" />
        </header>
        <div className="flex-1 overflow-y-auto px-6 pt-8 pb-32 scrollbar-hide">
          <h2 className="text-[26px] font-black text-slate-900 mb-10 leading-tight tracking-tight">How was {childName}'s day?</h2>
          <div className="space-y-12">
            <section className="space-y-6">
                <h3 className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">bedtime</span> 1. Sleep Quality
                </h3>
                <JournalQuestion label="Slept at least 7 hours last night?" value={journalData.q1} onChange={v => setJournalData({...journalData, q1: v})} />
                <JournalQuestion label="Fall asleep within 30 minutes?" value={journalData.q2} onChange={v => setJournalData({...journalData, q2: v})} />
                <JournalQuestion label="Wake up during the night?" value={journalData.q3} onChange={v => setJournalData({...journalData, q3: v})} />
                <IntensitySlider label="How rested did they seem this morning?" value={journalData.q4} minLabel="Very tired" maxLabel="Well-rested" onChange={v => setJournalData({...journalData, q4: v})} />
            </section>
            <section className="space-y-6 pt-8 border-t border-slate-50">
                <h3 className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">bolt</span> 2. Meltdown Level
                </h3>
                <JournalQuestion label="Emotional outburst today?" value={journalData.q5} onChange={v => setJournalData({...journalData, q5: v})} />
                {journalData.q5 && (
                    <div className="space-y-6 animate-fade-in-up">
                        <IntensitySlider label="How intense was the meltdown?" value={journalData.q6} minLabel="Very mild" maxLabel="Very intense" onChange={v => setJournalData({...journalData, q6: v})} />
                        <JournalQuestion label="Recovered without adult help?" value={journalData.q7} onChange={v => setJournalData({...journalData, q7: v})} />
                    </div>
                )}
            </section>
            <section className="space-y-6 pt-8 border-t border-slate-50">
                <h3 className="text-[11px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">groups</span> 3. Social Readiness
                </h3>
                <JournalQuestion label="Initiated communication today?" value={journalData.q8} onChange={v => setJournalData({...journalData, q8: v})} />
                <JournalQuestion label="Responded to instructions?" value={journalData.q9} onChange={v => setJournalData({...journalData, q9: v})} />
                <IntensitySlider label="Social comfort level today?" value={journalData.q10} minLabel="Overwhelmed" maxLabel="Comfortable" onChange={v => setJournalData({...journalData, q10: v})} />
            </section>
          </div>
        </div>
        <div className="p-6 bg-white border-t border-slate-100 pb-12 sticky bottom-0">
          <button onClick={handleSaveJournal} className="w-full bg-[#007AFF] text-white py-5 rounded-[22px] font-black text-sm uppercase tracking-widest shadow-lg active:scale-95 transition-all">Save Journal</button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-[#F9FBFF] scrollbar-hide font-sans pb-40">
      <header className="px-6 pt-14 pb-4 flex items-center justify-between bg-white/70 backdrop-blur-md sticky top-0 z-50 border-b border-slate-50">
        <span className="text-[18px] font-bold text-slate-900 font-['Plus_Jakarta_Sans']">Predictive</span>
        <div className="flex items-center gap-5">
          <button className="text-slate-900"><span className="material-symbols-outlined text-[20px]">chevron_left</span></button>
          <span className="text-[13px] font-bold text-slate-900">Today</span>
          <button className="text-slate-200"><span className="material-symbols-outlined text-[20px]">chevron_right</span></button>
        </div>
        <button className="text-slate-900"><span className="material-symbols-outlined text-[20px] fill-1">calendar_month</span></button>
      </header>

      <div className="px-6 py-8">
        <h2 className="text-[24px] font-black text-slate-900 mb-10 tracking-tight leading-none">{childName}’s doing great!</h2>

        <div className="flex justify-between items-center mb-12 px-2">
          <AnimatedRing label="sleep" value={scores.sleepScore} color={getSleepColor(scores.sleepScore)} />
          <AnimatedRing label="meltdown" value={scores.meltdownRisk} color={getMeltdownColor(scores.meltdownRisk)} />
          <AnimatedRing label="communication" value={scores.socialScore} color={getSocialColor(scores.socialScore)} />
        </div>

        {/* Updated Today's Action Plan based on User Request */}
        <button 
          onClick={() => onNavigate?.(AppTab.COMMUNITY)}
          className="w-full bg-[#EEF6FF] rounded-[28px] p-7 mb-6 border border-[#D9E9FF] shadow-soft text-left group active:scale-[0.98] transition-all"
        >
           <div className="flex items-center justify-between mb-4 text-[#007AFF]">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[20px] fill-1">bolt</span>
                <span className="text-[11px] font-black uppercase tracking-[0.15em]">Today's Action Plan</span>
              </div>
              <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1.5 transition-transform">arrow_forward</span>
           </div>
           
           <p className="text-[16px] font-black text-slate-900 leading-tight mb-5">
             {scores.meltdownRisk > 40 || scores.socialScore < 60 
               ? `Keep things calm and familiar for ${childName} today.` 
               : `Today looks like a wonderful day for learning!`}
           </p>

           <ul className="space-y-4">
              <li className="flex items-start gap-3 text-[14px] font-bold text-slate-600">
                <div className="size-2 rounded-full bg-[#007AFF] mt-1.5 shrink-0" />
                <span>
                  {scores.meltdownRisk > 40 
                    ? `${childName} is likely to have a meltdown before 11am; try not to take ${childName} out during this time.`
                    : `${childName} is unlikely to have a meltdown this morning; a morning walk is a great idea!`}
                </span>
              </li>
              <li className="flex items-start gap-3 text-[14px] font-bold text-slate-600">
                <div className="size-2 rounded-full bg-[#007AFF] mt-1.5 shrink-0" />
                <span>
                  {scores.socialScore < 60 
                    ? `He's not ready for social or meeting new people today; try not to introduce new toys or visit strange places.`
                    : `He's feeling social and ready for new experiences today! Good day to visit a friend or try a new park.`}
                </span>
              </li>
           </ul>
        </button>

        <button 
          onClick={() => setIsJournalOpen(true)}
          className="w-full bg-white rounded-[28px] p-7 mb-10 border border-slate-100 flex items-center justify-between shadow-soft active:scale-[0.98] transition-all group"
        >
          <div className="text-left">
             <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-1.5">Journal</h4>
             <p className="text-[15px] font-black text-slate-900">Any meltdowns for {childName} today?</p>
          </div>
          <span className="material-symbols-outlined text-slate-300 group-hover:text-primary transition-colors">chevron_right</span>
        </button>

        <MetricTrendChart 
          title="Sleep" 
          score={scores.sleepScore} 
          color={getSleepColor(scores.sleepScore)} 
          optimalValue={85} 
          bars={[55, 68.2, 82.5, 45, 90.1, 72.3, scores.sleepScore]} 
          advice={sleepAdvice}
        />

        <MetricTrendChart 
          title="Meltdown Risk" 
          score={scores.meltdownRisk} 
          color={getMeltdownColor(scores.meltdownRisk)} 
          optimalValue={20} 
          bars={[35, 52.4, 15.2, 68, 38.6, 25.1, scores.meltdownRisk]} 
          advice={meltdownAdvice}
        />

        <MetricTrendChart 
          title="Social Ready" 
          score={scores.socialScore} 
          color={getSocialColor(scores.socialScore)} 
          optimalValue={80} 
          bars={[48, 72.1, 55.4, 92.5, 85.3, 65, scores.socialScore]} 
          advice={socialAdvice}
        />

        <div className="text-center mt-16">
           <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest leading-loose">Powered by HeartBridge Clinical AI<br/>SECURE & ENCRYPTED</p>
        </div>
      </div>
    </div>
  );
};

const JournalQuestion: React.FC<{ label: string; value: boolean | null; onChange: (v: boolean) => void }> = ({ label, value, onChange }) => (
    <div className="flex items-center justify-between">
        <span className="text-[15px] font-bold text-slate-700 leading-tight pr-4">{label}</span>
        <TogglePill value={value} onChange={onChange} />
    </div>
);
