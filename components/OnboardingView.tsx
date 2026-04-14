
import React, { useState, useEffect, useRef } from 'react';
import { ChildProfile, UserRole } from '../types';
import { HeartBridgeLogo } from './ChatView';

interface OnboardingViewProps {
  onComplete: (profile: ChildProfile) => void;
}

export default function OnboardingView({ onComplete }: OnboardingViewProps) {
  // Step 0: Role Selection (Landing)
  // Step 1: Parent Name
  // Step 2: Child Name (Parent only)
  // Step 3: Phone Number
  // Step 4: Verification Code
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<UserRole>('parent');
  const [hasError, setHasError] = useState(false);
  
  // Form Data
  const [parentName, setParentName] = useState('');
  const [childName, setChildName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  
  // Timer for resend code
  const [timer, setTimer] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input on step change
  useEffect(() => {
    if (step > 0) {
      // Small timeout to allow transition/render
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [step]);

  // Initialize timer when entering Step 4
  useEffect(() => {
    if (step === 4) {
      setTimer(60);
    }
  }, [step]);

  // Countdown logic
  useEffect(() => {
    if (step === 4 && timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [step, timer]);

  const handleNext = () => {
    if (step === 0) {
      setStep(1);
    } else if (step === 1) {
      // If expert, skip child name step
      setStep(role === 'parent' ? 2 : 3);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    } else if (step === 4) {
      // Validation Logic for Demo
      if (code !== '123456') {
        setHasError(true);
        // Vibrating effect could go here
        return;
      }
      
      // Complete
      const profile: ChildProfile = {
        role,
        parentName,
        name: role === 'parent' ? childName : 'N/A', // Expert doesn't have a child profile
        email: `${parentName.toLowerCase().replace(/\s/g, '')}@example.com`,
        relationship: role === 'parent' ? 'Parent' : 'Specialist',
        subscriptionTier: 'free',
        gender: 'Boy',
        age: '6',
        diagnosis: ['ASD'],
        severity: 'Moderate',
        currentTherapies: [],
        goals: []
      };
      onComplete(profile);
    }
  };

  const handleBack = () => {
    setHasError(false);
    if (step === 1) setStep(0);
    else if (step === 2) setStep(1);
    else if (step === 3) setStep(role === 'parent' ? 2 : 1);
    else if (step === 4) setStep(3);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const oldVal = phone;
    
    // Check if it starts with +1 for US formatting
    if (val.startsWith('+1')) {
       // Allow user to delete formatting characters (like ' ', '(', ')', '-') without strict enforcement fighting back
       // If length decreased but digits are same, user deleted a separator.
       const currentDigits = val.replace(/\D/g, '');
       const previousDigits = oldVal.replace(/\D/g, '');

       if (val.length < oldVal.length && currentDigits === previousDigits) {
           setPhone(val);
           return;
       }

       // Extract digits after the +1
       // We limit to 10 digits for the US number part
       const raw = val.substring(2).replace(/\D/g, '').slice(0, 10);
       
       let formatted = '+1';
       if (raw.length > 0) {
           formatted += ' (' + raw.substring(0, 3);
       }
       if (raw.length >= 3) {
           formatted += ') ' + raw.substring(3, 6);
       }
       if (raw.length >= 6) {
           formatted += '-' + raw.substring(6);
       }
       setPhone(formatted);
    } else {
       // Allow free typing for other country codes
       setPhone(val);
    }
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value.slice(0, 6);
      setCode(val);
      if (hasError) setHasError(false);
  };

  const handleResendCode = () => {
    if (timer > 0) return;
    setHasError(false);
    setCode('');
    // Simulate resend
    alert("Verification code resent to your phone!");
    setTimer(60);
    inputRef.current?.focus();
  };

  const renderStep0 = () => (
    <div className="flex-1 flex flex-col items-center justify-center p-8 pt-20 animate-fade-in-up">
      <div className="flex-1 flex flex-col items-center justify-center w-full">
        <div className="p-6 bg-white rounded-[40px] shadow-soft border border-slate-100 mb-8 animate-float">
            <HeartBridgeLogo size="size-32" animated={true} />
        </div>
        <h1 className="text-3xl font-black text-slate-800 mb-4 tracking-tight font-nunito text-center">HeartBridge</h1>
        <p className="text-base font-bold text-slate-400 mb-12 px-4 text-center leading-relaxed">
          A supportive companion for your autism care journey.
        </p>

        <div className="grid grid-cols-1 gap-4 w-full">
            <button 
              onClick={() => { setRole('parent'); handleNext(); }}
              className="p-5 rounded-[24px] bg-slate-50 border border-slate-100 flex items-center gap-5 transition-all active:scale-95 hover:bg-slate-100 group text-left"
            >
              <div className="size-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-2xl">family_history</span>
              </div>
              <div className="flex-1">
                <span className="block font-black text-slate-900 text-lg mb-0.5">I am a Parent</span>
                <span className="text-xs font-bold text-slate-400">Managing care for my child</span>
              </div>
            </button>
            
            <button 
              onClick={() => { setRole('expert'); handleNext(); }}
              className="p-5 rounded-[24px] bg-slate-50 border border-slate-100 flex items-center gap-5 transition-all active:scale-95 hover:bg-slate-100 group text-left"
            >
              <div className="size-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-2xl">clinical_notes</span>
              </div>
              <div className="flex-1">
                <span className="block font-black text-slate-900 text-lg mb-0.5">I am a Specialist</span>
                <span className="text-xs font-bold text-slate-400">Therapist, BCBA, or Teacher</span>
              </div>
            </button>
        </div>
      </div>
      <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest mt-8">Select your role to continue</p>
    </div>
  );

  const getStepContent = () => {
    switch (step) {
      case 1: // Name
        return {
          title: "How should we address you?",
          placeholder: "Your name",
          value: parentName,
          onChange: (e: any) => setParentName(e.target.value),
          isValid: parentName.length > 0,
          type: "text",
          keyboardType: "text"
        };
      case 2: // Child Name
        return {
          title: "Who is your amazing child?",
          placeholder: "Child's name",
          value: childName,
          onChange: (e: any) => setChildName(e.target.value),
          isValid: childName.length > 0,
          type: "text",
          keyboardType: "text"
        };
      case 3: // Phone
        return {
          title: "What's your number?",
          placeholder: "+1 (555) 000-0000",
          value: phone,
          onChange: handlePhoneChange,
          isValid: phone.replace(/\D/g, '').length >= 10,
          type: "tel",
          keyboardType: "tel"
        };
      case 4: // Code
        return {
          title: "Enter your code",
          placeholder: "123456",
          value: code,
          onChange: handleCodeChange,
          isValid: code.length === 6,
          type: "number",
          keyboardType: "number"
        };
      default:
        return { title: "", placeholder: "", value: "", onChange: () => {}, isValid: false };
    }
  };

  const renderFormStep = () => {
    const content = getStepContent();
    return (
      <div className="h-full flex flex-col p-6 pt-safe relative">
        <div className="pt-4 mb-8">
          <button 
            onClick={handleBack}
            className="size-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-900 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-lg font-bold">arrow_back_ios_new</span>
          </button>
        </div>

        <div className="flex-1 flex flex-col">
          <h2 className="text-[28px] font-bold text-slate-900 mb-8 leading-tight tracking-tight">
            {content.title}
          </h2>

          {step === 4 ? (
            <div className="relative mt-2 w-full">
                {/* Visual Representation for Code */}
                <div className="flex gap-4 items-center justify-start pointer-events-none max-w-[320px]">
                    {[0, 1, 2, 3, 4, 5].map((index) => {
                        const isFilled = index < content.value.length;
                        return (
                            <div key={index} className={`text-[40px] font-black leading-none w-8 text-center flex items-center justify-center ${hasError ? 'text-danger' : (isFilled ? 'text-slate-900' : 'text-slate-200')}`}>
                                {isFilled ? content.value[index] : '*'}
                            </div>
                        );
                    })}
                </div>
                
                {/* Hidden Input for Functionality */}
                <input
                    ref={inputRef}
                    autoFocus
                    type="tel"
                    inputMode="numeric"
                    maxLength={6}
                    value={content.value}
                    onChange={content.onChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-text z-10"
                />

                {/* Error Message */}
                {hasError && (
                  <div className="mt-6 flex items-center gap-2 animate-fade-in-up">
                    <span className="material-symbols-outlined text-danger text-sm">error</span>
                    <p className="text-danger text-[13px] font-bold leading-tight">
                      Incorrect code. Please check and try again.
                    </p>
                  </div>
                )}

                {/* Resend Button - Added relative z-20 to ensure it's above the hidden input mask */}
                <div className="mt-12 relative z-20">
                   <button 
                     onClick={handleResendCode}
                     disabled={timer > 0}
                     className={`px-8 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-lg transition-all ${
                       timer > 0 
                         ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                         : 'bg-slate-800 text-white cursor-pointer active:scale-95 hover:bg-slate-700'
                     }`}
                   >
                     {timer > 0 ? `Resend Code (${timer}s)` : 'Resend Code'}
                   </button>
                </div>
            </div>
          ) : (
            <div className="flex items-center">
              <input
                ref={inputRef}
                autoFocus
                type={content.type === 'number' ? 'tel' : content.type}
                inputMode={step === 3 ? "tel" : "text"}
                value={content.value}
                onChange={content.onChange}
                placeholder={content.placeholder}
                className={`w-full text-[28px] font-bold text-slate-900 placeholder-slate-200 outline-none border-none bg-transparent p-0 caret-[#5856D6]`}
                spellCheck={false}
              />
            </div>
          )}
        </div>

        <div className="pb-safe pt-4 bg-white">
          <button
            onClick={handleNext}
            disabled={!content.isValid}
            className={`w-full py-4 rounded-full text-white font-bold text-[17px] transition-all active:scale-[0.98] shadow-lg shadow-indigo-200 ${
              content.isValid ? 'bg-[#5856D6] opacity-100' : 'bg-[#5856D6] opacity-30'
            }`}
          >
            Continue
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white overflow-hidden shadow-2xl relative border-x border-slate-100">
      {step === 0 ? renderStep0() : renderFormStep()}
    </div>
  );
}
