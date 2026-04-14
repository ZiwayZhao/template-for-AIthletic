
import React, { useState, useEffect } from 'react';
import { AppTab, Appointment, ChildProfile, UserRole, SubscriptionTier } from './types';
import CommunityView from './components/CommunityView';
import { PredictiveSupportView } from './components/PredictiveSupportView';
import VideoSupportView from './components/VideoSupportView';
import ServicesView from './components/ServicesView';
import ProfileView from './components/ProfileView';
import ChatView from './components/ChatView';
import ExpertSessionsView from './components/ExpertSessionsView';
import PricingView from './components/PricingView';
import LoginView from './components/LoginView';
import OnboardingView from './components/OnboardingView';
import TherapistsView from './components/TherapistsView';

const DEFAULT_PROFILE: ChildProfile = {
  role: 'parent',
  subscriptionTier: 'free',
  parentName: 'Parent',
  relationship: 'Parent',
  name: 'Andy',
  email: 'parent@heartbridge.ai',
  gender: 'Boy',
  age: '6',
  diagnosis: ['ASD (Autism)'],
  severity: 'Moderate',
  currentTherapies: ['ABA'],
  goals: ['Emotional Regulation'],
  points: 100
};

const PredictiveIcon = ({ active }: { active: boolean }) => (
  <svg width="24" height="24" viewBox="49 22 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M54 27H51C50.4477 27 50 27.4477 50 28V39C50 39.5523 50.4477 40 51 40H54C54.5523 40 55 39.5523 55 39V28C55 27.4477 54.5523 27 54 27Z" fill={active ? "#74A7E0" : "#9E9E9E"}/>
    <path d="M67 23H64C63.4477 23 63 23.4228 63 23.9444V39.0556C63 39.5772 63.4477 40 64 40H67C67.5523 40 68 39.5772 68 39.0556V23.9444C68 23.4228 67.5523 23 67 23Z" fill={active ? "#74A7E0" : "#9E9E9E"}/>
    <path d="M60.5 30H57.5C56.9477 30 56.5 30.4477 56.5 31V39C56.5 39.5523 56.9477 40 57.5 40H60.5C61.0523 40 61.5 39.5523 61.5 39V31C61.5 30.4477 61.0523 30 60.5 30Z" fill={active ? "#74A7E0" : "#9E9E9E"}/>
  </svg>
);

const ResourcesIcon = ({ active }: { active: boolean }) => (
  <svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.49511 21.2002C4.59863 21.2002 3.9401 20.9899 3.51952 20.5693C3.10448 20.1488 2.89697 19.4902 2.89697 18.5938V16.1782C2.89697 15.9569 2.81949 15.766 2.66454 15.6055L0.954582 13.8872C0.318189 13.2508 -7.62939e-06 12.6393 -7.62939e-06 12.0527C-7.62939e-06 11.4606 0.318189 10.8491 0.954582 10.2183L2.66454 8.4917C2.81949 8.33675 2.89697 8.1486 2.89697 7.92725V5.50342C2.89697 4.6014 3.10448 3.94287 3.51952 3.52783C3.9401 3.11279 4.59863 2.90527 5.49511 2.90527H7.91894C8.14029 2.90527 8.32844 2.8278 8.48339 2.67285L10.2017 0.962891C10.838 0.326497 11.4495 0.00830078 12.0361 0.00830078C12.6282 0.00276693 13.2397 0.320964 13.8706 0.962891L15.5972 2.67285C15.7521 2.8278 15.9403 2.90527 16.1616 2.90527H18.5854C19.4819 2.90527 20.1405 3.11556 20.561 3.53613C20.9816 3.95671 21.1919 4.61247 21.1919 5.50342V7.92725C21.1919 8.1486 21.2666 8.33675 21.416 8.4917L23.126 10.2183C23.7624 10.8491 24.0806 11.4606 24.0806 12.0527C24.0861 12.6393 23.7679 13.2508 23.126 13.8872L21.416 15.6055C21.2666 15.766 21.1919 15.9569 21.1919 16.1782V18.5938C21.1919 19.4958 20.9816 20.1543 20.561 20.5693C20.1405 20.9899 19.4819 21.2002 18.5854 21.2002H16.1616C15.9403 21.2002 15.7521 21.2777 15.5972 21.4326L13.8706 23.1343C13.2397 23.7707 12.6282 24.0889 12.0361 24.0889C11.4495 24.0944 10.8408 23.7762 10.21 23.1343L8.48339 21.4326C8.32844 21.2777 8.14029 21.2002 7.91894 21.2002H5.49511Z" fill={active ? "#74A7E0" : "#9E9E9E"}/>
  </svg>
);

const ChatbotIcon = ({ active }: { active: boolean }) => (
  <svg width="23" height="21" viewBox="0 0 23 21" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.77245 20.2871C2.19693 20.2871 1.70165 20.1654 1.28661 19.9219C0.871574 19.6784 0.553378 19.3464 0.332024 18.9258C0.110669 18.5107 -7.62939e-06 18.0487 -7.62939e-06 17.5396C-7.62939e-06 17.2905 0.0331955 17.0387 0.0996017 16.7842C0.166008 16.5352 0.271151 16.2917 0.415031 16.0537L8.80712 1.37793C9.06721 0.91862 9.41031 0.575521 9.83642 0.348633C10.2625 0.116211 10.708 0 11.1728 0C11.6322 0 12.0749 0.116211 12.501 0.348633C12.9271 0.575521 13.2729 0.91862 13.5386 1.37793L21.9307 16.0537C22.069 16.2917 22.1714 16.5352 22.2378 16.7842C22.3097 17.0387 22.3457 17.2905 22.3457 17.5396C22.3457 18.0487 22.2323 18.5107 22.0054 18.9258C21.784 19.3464 21.4658 19.6784 21.0508 19.9219C20.6413 20.1654 20.146 20.2871 19.5649 20.2871H2.77245Z" fill={active ? "#74A7E0" : "#9E9E9E"}/>
  </svg>
);

const App: React.FC = () => {
  const [authView, setAuthView] = useState<'login' | 'onboarding' | 'app'>('login');
  const [childProfile, setChildProfile] = useState<ChildProfile>(DEFAULT_PROFILE);
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.PREDICTIVE);
  const [previousTab, setPreviousTab] = useState<AppTab>(AppTab.COMMUNITY);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState<string | undefined>(undefined);
  const [therapistsFilter, setTherapistsFilter] = useState<'asap' | 'recommended'>('asap');
  const [targetTherapistId, setTargetTherapistId] = useState<string | undefined>(undefined);
  const [targetTherapistView, setTargetTherapistView] = useState<'chat' | 'profile' | undefined>(undefined);
  const [targetMediaContext, setTargetMediaContext] = useState<string | null>(null);
  const [communityInput, setCommunityInput] = useState<string | undefined>(undefined);
  const [pendingChatMedia, setPendingChatMedia] = useState<string | null>(null);

  useEffect(() => {
    const savedProfile = localStorage.getItem('heartbridge_user_profile');
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile);
        setChildProfile(parsed);
        setAuthView('app');
      } catch (e) {
        console.error("Failed to parse saved profile", e);
        setAuthView('login');
      }
    } else {
      setAuthView('login');
    }
  }, []);

  const handleLogin = () => {
    setChildProfile(DEFAULT_PROFILE);
    localStorage.setItem('heartbridge_user_profile', JSON.stringify(DEFAULT_PROFILE));
    setAuthView('app');
  };

  const handleSignup = () => {
    setAuthView('onboarding');
  };

  const handleOnboardingComplete = (profile: ChildProfile) => {
    setChildProfile(profile);
    localStorage.setItem('heartbridge_user_profile', JSON.stringify(profile));
    setAuthView('app');
  };

  const handleLogout = () => {
    localStorage.removeItem('heartbridge_user_profile');
    setChildProfile(DEFAULT_PROFILE);
    setActiveTab(AppTab.PREDICTIVE);
    setAuthView('login');
  };

  const handleUpdateSubscription = (tier: SubscriptionTier) => {
    const updated = { ...childProfile, subscriptionTier: tier };
    setChildProfile(updated);
    localStorage.setItem('heartbridge_user_profile', JSON.stringify(updated));
    setIsPricingOpen(false);
  };

  const handleAskAI = (prompt: string) => {
    setAiPrompt(prompt);
    setIsChatOpen(true);
  };

  const handleDailyTipClick = (tip: string) => {
    setCommunityInput(`Please explain today's daily tip: "${tip}"`);
    setActiveTab(AppTab.COMMUNITY);
  };

  const handleNavigate = (tab: AppTab) => {
    setActiveTab(tab);
  };
  
  const handleNavigateToTherapists = (filter: 'asap' | 'recommended', therapistId?: string, view?: 'chat' | 'profile', contextMedia?: string | null) => {
    setPreviousTab(activeTab);
    setTherapistsFilter(filter);
    setTargetTherapistId(therapistId);
    setTargetTherapistView(view);
    setTargetMediaContext(contextMedia || null);
    setActiveTab(AppTab.THERAPISTS);
  };

  const handleRecordClick = () => {
    setPreviousTab(AppTab.COMMUNITY);
    setActiveTab(AppTab.VIDEO);
  };

  const handleMediaFromVideo = (media: string) => {
    setPendingChatMedia(media);
    setActiveTab(AppTab.COMMUNITY);
  };

  const handleClearMedia = () => {
    setPendingChatMedia(null);
  };

  const isExpert = childProfile.role === 'expert';

  const renderContent = () => {
    if (isExpert) {
      switch (activeTab) {
        case AppTab.SESSIONS: return <ExpertSessionsView expertName={childProfile.parentName} />;
        case AppTab.COMMUNITY: return <CommunityView isExpert={true} />;
        default: return <ExpertSessionsView expertName={childProfile.parentName} />;
      }
    }

    if (activeTab === AppTab.PROFILE) {
      return <ProfileView childProfile={childProfile} appointments={appointments} onLogout={handleLogout} />;
    }

    switch (activeTab) {
      case AppTab.PREDICTIVE: 
        return <PredictiveSupportView 
          childName={childProfile.name} 
          tier={childProfile.subscriptionTier} 
          onUpgrade={() => setIsPricingOpen(true)} 
          onAskAI={handleAskAI}
          onDailyTipClick={handleDailyTipClick}
          onNavigate={handleNavigate}
        />;
      case AppTab.VIDEO: 
        return <VideoSupportView 
          childName={childProfile.name} 
          onConsult={() => setIsChatOpen(true)} 
          onClose={() => setActiveTab(previousTab || AppTab.PREDICTIVE)}
          onMediaSelected={handleMediaFromVideo}
        />;
      case AppTab.COMMUNITY: 
        return <CommunityView 
          isExpert={false} 
          onAskAI={handleAskAI} 
          childName={childProfile.name}
          onNavigateToTherapists={handleNavigateToTherapists}
          initialInput={communityInput}
          initialMedia={pendingChatMedia}
          onClearMedia={handleClearMedia}
          onRecordClick={handleRecordClick}
        />;
      case AppTab.RESOURCES: 
        return <ServicesView 
          onBook={(appt) => setAppointments(prev => [appt, ...prev])} 
          onNavigateToTherapists={handleNavigateToTherapists}
        />;
      case AppTab.THERAPISTS:
        return <TherapistsView 
          initialTab={therapistsFilter} 
          initialTherapistId={targetTherapistId}
          initialView={targetTherapistView}
          initialMediaContext={targetMediaContext}
          onBack={() => setActiveTab(previousTab)} 
        />;
      default: 
        return <PredictiveSupportView childName={childProfile.name} tier={childProfile.subscriptionTier} onAskAI={handleAskAI} onNavigate={handleNavigate} />;
    }
  };

  const navItems = isExpert ? [
    { id: AppTab.SESSIONS, label: 'Sessions', icon: 'event_available' },
    { id: AppTab.COMMUNITY, label: 'Community', icon: 'groups' },
  ] : [
    { 
      id: AppTab.PREDICTIVE, 
      label: 'Predictive', 
      isCustom: true,
      customComponent: PredictiveIcon,
      activeColor: 'text-[#74A7E0]' 
    },
    { 
      id: AppTab.COMMUNITY, 
      label: 'Chatbot', 
      isCustom: true, 
      customComponent: ChatbotIcon, 
      activeColor: 'text-[#74A7E0]' 
    },
    { 
      id: AppTab.RESOURCES, 
      label: 'Resources', 
      isCustom: true, 
      customComponent: ResourcesIcon,
      activeColor: 'text-[#74A7E0]' 
    },
  ];

  if (authView === 'login') return <LoginView onLogin={handleLogin} onSignup={handleSignup} />;
  
  if (authView === 'onboarding') return <OnboardingView onComplete={handleOnboardingComplete} />;

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-background-light overflow-hidden shadow-2xl relative border-x border-slate-100 font-display">
      
      <main className="flex-1 overflow-hidden">{renderContent()}</main>

      {!isExpert && !isChatOpen && activeTab !== AppTab.COMMUNITY && activeTab !== AppTab.PROFILE && activeTab !== AppTab.THERAPISTS && activeTab !== AppTab.VIDEO && (
        <div className="fixed bottom-32 right-6 flex flex-col items-center gap-2 z-[60]">
          <button 
            onClick={() => setIsChatOpen(true)} 
            className="size-16 bg-primary text-white rounded-full shadow-glow flex items-center justify-center active:scale-90 animate-float border-4 border-white overflow-hidden"
          >
             <svg width="34" height="34" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22C12 22 12 16 12 12C12 8 8 8 8 8C8 8 4 8 2 8C4 8 8 8 8 12C8 16 12 22 12 22Z" fill="white"/>
                <path d="M12 22C12 22 12 16 12 12C12 8 16 8 16 8C16 8 20 8 22 8C20 8 16 8 16 12C16 16 12 22 12 22Z" fill="white"/>
                <path d="M12 2C12 2 12 8 12 12C12 16 16 16 16 16C16 16 20 16 22 16C20 16 16 16 16 12C16 8 12 2 12 2Z" fill="white"/>
             </svg>
          </button>
          <span className="text-[10px] font-black text-primary uppercase tracking-[0.1em] select-none">Ask AI</span>
        </div>
      )}

      {isChatOpen && (
        <div className="fixed inset-0 z-[100] bg-black/30 backdrop-blur-sm flex items-end justify-center animate-fade-in-up">
          <div className="bg-white w-full max-w-md h-[90vh] rounded-t-[50px] shadow-5xl overflow-hidden flex flex-col relative">
            <button 
              onClick={() => { setIsChatOpen(false); setAiPrompt(undefined); }} 
              className="absolute top-6 right-6 z-[110] size-10 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            <ChatView childName={childProfile.name} prefilledPrompt={aiPrompt} />
          </div>
        </div>
      )}

      {isPricingOpen && (
        <div className="fixed inset-0 z-[200] bg-black/20 backdrop-blur-md flex items-end justify-center animate-fade-in-up">
           <div className="bg-white w-full max-w-md h-[95vh] rounded-t-[50px] overflow-hidden relative">
              <button onClick={() => setIsPricingOpen(false)} className="absolute top-8 right-8 z-[210] size-10 bg-slate-100 rounded-full flex items-center justify-center"><span className="material-symbols-outlined">close</span></button>
              <PricingView role={childProfile.role} childName={childProfile.name} onSelect={handleUpdateSubscription} />
           </div>
        </div>
      )}

      {activeTab !== AppTab.THERAPISTS && activeTab !== AppTab.VIDEO && (
      <footer className="absolute bottom-6 left-6 right-6 h-[72px] bg-white/80 backdrop-blur-xl rounded-[40px] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-white/50 flex items-center justify-around px-2 z-50">
        {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const activeColorClass = (item as any).activeColor || 'text-primary';
            
            return (
              <button 
                key={item.id} 
                onClick={() => handleNavigate(item.id as AppTab)} 
                className="flex-1 flex flex-col items-center justify-center h-full gap-1 active:scale-95 transition-transform group"
              >
                <div className="h-[26px] flex items-center justify-center w-full">
                  {(item as any).isCustom && (item as any).customComponent ? (
                    React.createElement((item as any).customComponent, { active: isActive })
                  ) : (
                    <span className={`material-symbols-outlined text-[24px] transition-colors duration-300 ${isActive ? `${activeColorClass} fill-1` : 'text-[#9E9E9E]'}`}>
                      {item.icon}
                    </span>
                  )}
                </div>
                
                <span className={`text-[10px] font-bold tracking-tight transition-colors duration-300 ${isActive ? activeColorClass : 'text-[#9E9E9E]'}`}>
                  {item.label}
                </span>
              </button>
            );
        })}
      </footer>
      )}
    </div>
  );
};

export default App;
