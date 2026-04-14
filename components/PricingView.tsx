
import React, { useState } from 'react';
import { UserRole, SubscriptionTier } from '../types';

interface PricingViewProps {
  role?: UserRole;
  childName?: string;
  onSelect: (tier: SubscriptionTier) => void;
}

const PricingView: React.FC<PricingViewProps> = ({ role = 'parent', childName = "Sammy", onSelect }) => {
  const [activeTab, setActiveTab] = useState<'Parents' | 'Clinicians'>(role === 'expert' ? 'Clinicians' : 'Parents');
  
  // Exact colors from design dump
  const orangeColor = '#F2C94C';
  const greyCheckBg = '#D1D5DC';
  const borderColor = '#EEEEEE';
  const darkText = '#0A0A0A';
  const subText = '#6A7282';

  const CheckIcon = ({ color = orangeColor, isGrey = false }: { color?: string, isGrey?: boolean }) => (
    <div 
      className="size-5 rounded-full flex items-center justify-center shrink-0"
      style={{ backgroundColor: isGrey ? greyCheckBg : color }}
    >
      <span className="material-symbols-outlined text-white text-[14px] font-bold">check</span>
    </div>
  );

  return (
    <div className="h-full bg-white relative flex flex-col overflow-hidden">
      
      {/* 3D Mask Overlay - Fixed at the top */}
      <div className="absolute top-0 left-0 right-0 h-[120px] z-20 pointer-events-none">
        <svg width="100%" height="100%" viewBox="0 0 390 120" fill="none" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 30C0 13.4315 13.4315 0 30 0H360C376.569 0 390 13.4315 390 30V120H0V30Z" fill="url(#paint0_linear_98_1415)"/>
          <defs>
            <linearGradient id="paint0_linear_98_1415" x1="195" y1="0" x2="195" y2="120" gradientUnits="userSpaceOnUse">
              <stop stopColor="white"/>
              <stop offset="1" stopColor="white" stopOpacity="0"/>
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Scrollable Content Container */}
      <div className="flex-1 overflow-y-auto scrollbar-hide px-5 pt-8 pb-32 font-sans relative z-10">
        
        {/* Header */}
        <div className="mb-8 relative">
          {/* Placeholder to maintain vertical spacing after removing greeting */}
          <div className="h-[30px]" /> 
          <h1 className="text-[22px] font-bold text-[#212121] leading-[30px] mb-8 font-inter">
            Choose the plan that fits<br />your family
          </h1>

          {/* Toggle - 350x50, radius 99px */}
          <div className="bg-[#F5F5F5] p-[5px] rounded-full flex relative w-full h-[50px]">
            <button 
              onClick={() => setActiveTab('Parents')}
              className={`flex-1 rounded-full text-[16px] font-semibold transition-all flex items-center justify-center ${
                activeTab === 'Parents' ? 'bg-white shadow-sm text-black' : 'text-black'
              }`}
            >
              Parents
            </button>
            <button 
              onClick={() => setActiveTab('Clinicians')}
              className={`flex-1 rounded-full text-[16px] font-semibold transition-all flex items-center justify-center ${
                activeTab === 'Clinicians' ? 'bg-white shadow-sm text-black' : 'text-black'
              }`}
            >
              Clinicians
            </button>
          </div>
        </div>

        {activeTab === 'Parents' ? (
          <>
            {/* Free Plan - Padding 20px, Gap 30px, Radius 20px */}
            <div className="bg-white rounded-[20px] border p-5 mb-5 relative flex flex-col gap-[30px]" style={{ borderColor: borderColor }}>
               <div>
                  <h3 className="text-[15px] font-semibold mb-0.5" style={{ color: subText }}>Free</h3>
                  <div className="flex items-baseline">
                      <span className="text-[40px] font-semibold tracking-tighter" style={{ color: darkText }}>$0</span>
                  </div>
               </div>

               <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                     <CheckIcon isGrey />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>Wearable & Context</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>Predictive Score</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>Recording</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>BCBA Access</span>
                  </div>
               </div>

               <button 
                 className="w-full h-[60px] rounded-full border-[2px] border-[#E5E7EB] text-[#99A1AF] font-semibold text-[16px] bg-white cursor-default flex items-center justify-center"
                 disabled
               >
                 Current Plan
               </button>
            </div>

            {/* Core Plan - Border 2px orange */}
            <div 
              className="bg-white rounded-[20px] border-[2px] p-5 mb-5 relative flex flex-col gap-[30px] shadow-sm" 
              style={{ borderColor: orangeColor }}
            >
               <div 
                 className="absolute -top-5 right-4 px-4 py-1.5 rounded-full text-[12px] font-bold uppercase tracking-wide shadow-sm z-20"
                 style={{ backgroundColor: '#FDF7E4', color: orangeColor }}
               >
                  Most Popular
               </div>
               
               <div>
                  <h3 className="text-[15px] font-semibold mb-0.5" style={{ color: orangeColor }}>Core</h3>
                  <div className="flex items-baseline gap-1">
                      <span className="text-[40px] font-semibold tracking-tighter" style={{ color: darkText }}>$29</span>
                      <span className="text-[15px] font-semibold text-[#9E9E9E]">/mo</span>
                  </div>
               </div>

               <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>Wearable & Context</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>Predictive Score</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>Recording</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>BCBA Access</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="size-5 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[20px]" style={{ color: orangeColor }}>package_2</span>
                     </div>
                     <span className="text-[16px] font-semibold" style={{ color: orangeColor, letterSpacing: '-0.3px' }}>Includes Free Wearable</span>
                  </div>
               </div>

               <button 
                 onClick={() => onSelect('core')}
                 className="w-full h-[56px] rounded-full text-white font-semibold text-[16px] active:scale-95 transition-transform flex items-center justify-center"
                 style={{ backgroundColor: orangeColor }}
               >
                 Select Core
               </button>
            </div>

            {/* Plus Plan */}
            <div className="bg-white rounded-[20px] border p-5 mb-5 relative flex flex-col gap-[30px]" style={{ borderColor: borderColor }}>
               <div>
                  <h3 className="text-[15px] font-semibold mb-0.5" style={{ color: orangeColor }}>Plus</h3>
                  <div className="flex items-baseline gap-1">
                      <span className="text-[40px] font-semibold tracking-tighter" style={{ color: darkText }}>$49</span>
                      <span className="text-[15px] font-semibold text-[#9E9E9E]">/mo</span>
                  </div>
               </div>

               <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>Wearable & Context</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>Predictive Score</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>Recording</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <CheckIcon />
                     <span className="text-[15px] font-semibold" style={{ color: darkText }}>BCBA Access</span>
                  </div>
               </div>
               
               <button 
                 onClick={() => onSelect('plus')}
                 className="w-full h-[56px] rounded-full border-[2px] font-semibold text-[16px] transition-colors active:scale-95 bg-white flex items-center justify-center"
                 style={{ borderColor: orangeColor, color: orangeColor }}
               >
                 Select Plus
               </button>
            </div>
          </>
        ) : (
          <>
            {/* Clinician Tab Content */}
            
            {/* Free Plan */}
            <div className="bg-white rounded-[20px] border p-6 mb-4 flex flex-col gap-4" style={{ borderColor: borderColor }}>
              <div>
                <h3 className="text-[15px] font-semibold mb-1" style={{ color: subText }}>Free</h3>
                <span className="text-[40px] font-semibold tracking-tighter" style={{ color: darkText }}>$0</span>
              </div>
              <p className="text-[16px] font-bold text-[#0A0A0A] leading-snug">
                Baseline features for new practitioners individual
              </p>
            </div>

            {/* Individual Plan */}
            <div className="bg-white rounded-[20px] border-[2px] p-6 mb-4 flex flex-col gap-4" style={{ borderColor: orangeColor }}>
              <div>
                <h3 className="text-[15px] font-semibold mb-1" style={{ color: orangeColor }}>individual</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-[40px] font-semibold tracking-tighter" style={{ color: darkText }}>$29</span>
                  <span className="text-[16px] font-medium text-[#9E9E9E]">/mo</span>
                </div>
              </div>
              <p className="text-[16px] font-bold text-[#0A0A0A] leading-snug">
                Full toolkit for solo clinicians
              </p>
            </div>

            {/* Clinic Bundle Plan */}
            <div className="bg-white rounded-[20px] border p-6 mb-4 flex flex-col gap-4" style={{ borderColor: borderColor }}>
               <div>
                <h3 className="text-[15px] font-semibold mb-1" style={{ color: orangeColor }}>clinic bundle</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-[40px] font-semibold tracking-tighter" style={{ color: darkText }}>$69</span>
                  <span className="text-[16px] font-medium text-[#9E9E9E]">/seat</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-[32px] font-semibold tracking-tighter" style={{ color: darkText }}>$669</span>
                  <span className="text-[15px] font-medium text-[#9E9E9E]">/yr for 10+ seats</span>
                </div>
              </div>
              <p className="text-[16px] font-bold text-[#0A0A0A] leading-snug">
                Enterprise solutions for large clinics
              </p>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default PricingView;
