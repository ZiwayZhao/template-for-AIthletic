
import React, { useState, useEffect, useRef } from 'react';

interface VideoSupportViewProps {
  childName?: string;
  onUpdatePoints?: (points: number) => void;
  onConsult?: () => void;
  onClose?: () => void;
  onMediaSelected?: (media: string) => void;
}

const VideoSupportView: React.FC<VideoSupportViewProps> = ({ 
  childName = "Andy", 
  onConsult, 
  onClose,
  onMediaSelected 
}) => {
  const [recording, setRecording] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [showPermissionPopup, setShowPermissionPopup] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (recording) {
      timerRef.current = window.setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setElapsedTime(0);
    }
  }, [recording]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const startCamera = async () => {
    setPermissionError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }, 
        audio: true 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(console.error);
        };
      }
      setPermissionGranted(true);
      setShowPermissionPopup(false);
    } catch (err: any) {
      console.error("Error accessing camera:", err);
      setPermissionError(err.message || "Could not access camera");
      setPermissionGranted(false);
      setShowPermissionPopup(false);
    }
  };

  const handleCaptureToggle = () => {
    if (!permissionGranted) {
      startCamera(); // Re-try if somehow not granted
      return;
    }

    if (recording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setRecording(false);
    } else {
      if (streamRef.current) {
        chunksRef.current = [];
        const recorder = new MediaRecorder(streamRef.current);
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'video/mp4' });
          const url = URL.createObjectURL(blob);
          setSelectedMedia(url);
        };
        recorder.start();
        mediaRecorderRef.current = recorder;
        setRecording(true);
      }
    }
  };

  const handleAlbumClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setSelectedMedia(url);
    }
  };

  const handleAnalysis = () => {
    if (selectedMedia) {
      onMediaSelected?.(selectedMedia);
    }
  };

  const handlePermission = (allowed: boolean) => {
    if (allowed) {
      startCamera();
    } else {
      setShowPermissionPopup(false);
    }
  };

  const isVideo = (url?: string | null) => {
    if (!url) return false;
    return url.startsWith('blob:') || url.includes('.mp4') || url.includes('.webm') || url.includes('.mov');
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="h-full w-full bg-black relative flex flex-col font-sans overflow-hidden">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="video/*,image/*" 
        onChange={handleFileChange} 
      />

      {/* Main Viewport */}
      <div className="absolute inset-0 z-0 bg-zinc-950">
         {selectedMedia ? (
             <div className="w-full h-full flex items-center justify-center">
                {isVideo(selectedMedia) ? (
                    <video src={selectedMedia} autoPlay loop muted className="w-full h-full object-cover" />
                ) : (
                    <img src={selectedMedia} className="w-full h-full object-cover" alt="Preview" />
                )}
             </div>
         ) : (
             permissionGranted ? (
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover transform scale-x-[-1]" 
                />
             ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 px-12 text-center">
                    <span className="material-symbols-outlined text-zinc-700 text-7xl mb-4">photo_camera</span>
                    <p className="text-zinc-500 font-bold">
                      {permissionError ? permissionError : "Camera access required."}
                    </p>
                    {permissionError && (
                      <button 
                        onClick={startCamera}
                        className="mt-6 px-6 py-3 bg-primary text-white rounded-full font-bold"
                      >
                        Try Again
                      </button>
                    )}
                </div>
             )
         )}
         <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60 pointer-events-none" />
      </div>

      {/* Recording UI: Red Bar and Timer */}
      {recording && (
        <div className="absolute top-0 left-0 right-0 z-50 pt-14 px-6 flex flex-col gap-2">
           <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-red-500" style={{ width: '100%' }} />
           </div>
           <div className="flex justify-center">
              <span className="text-white font-black text-sm drop-shadow-md">{formatTime(elapsedTime)}</span>
           </div>
        </div>
      )}

      {/* Top Bar Controls */}
      {!recording && (
        <div className="relative z-10 flex justify-between items-center p-4 pt-14 text-white">
           <button 
             onClick={onClose} 
             className="size-11 bg-black/30 backdrop-blur-xl rounded-full flex items-center justify-center active:scale-90 transition-transform border border-white/10"
           >
             <span className="material-symbols-outlined text-[24px]">close</span>
           </button>
           <div className="size-11" />
        </div>
      )}

      {/* Center Label */}
      <div className="flex-1 flex items-center justify-center relative z-10 pointer-events-none px-10 text-center">
         {!recording && !selectedMedia && !showPermissionPopup && !permissionError && (
           <h2 className="text-white/80 text-[26px] font-bold tracking-tight drop-shadow-xl animate-fade-in-up">Capture behaviors.</h2>
         )}
      </div>

      {/* Permission Popup */}
      {showPermissionPopup && (
         <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-md px-8">
            <div className="bg-[#E9E9E9]/95 backdrop-blur-2xl rounded-[28px] p-6 text-center w-full max-w-[280px] shadow-2xl border border-white/20">
               <div className="mb-5 flex flex-col items-center">
                 <div className="size-16 bg-white rounded-[18px] shadow-lg flex items-center justify-center mb-5 ring-1 ring-black/5">
                    <img src="https://api.dicebear.com/7.x/shapes/svg?seed=HeartBridge&backgroundColor=74A7E0" className="size-10 rounded-lg" alt="App Logo" />
                 </div>
                 <h3 className="text-[17px] font-bold text-slate-900 mb-2 leading-tight px-2">
                    "HeartBridge" Would Like to Access the Camera
                 </h3>
                 <p className="text-[13px] text-slate-600 leading-tight px-1">
                    This allows you to record behavior samples and get instant AI-powered guidance for {childName}.
                 </p>
               </div>
               <div className="flex border-t border-slate-300 -mx-6 -mb-6">
                  <button onClick={() => handlePermission(false)} className="flex-1 py-4 text-[17px] font-medium text-[#007AFF] border-r border-slate-300">Don't Allow</button>
                  <button onClick={() => handlePermission(true)} className="flex-1 py-4 text-[17px] font-bold text-[#007AFF]">Allow</button>
               </div>
            </div>
         </div>
      )}

      {/* Bottom Interface Controls */}
      <div className="relative z-10 pb-14 pt-4 px-6 flex items-center justify-between">
         <div className="w-[84px] flex justify-center">
            {!recording && (
              <button 
                onClick={handleAlbumClick} 
                className="size-14 rounded-2xl overflow-hidden border-2 border-white/40 shadow-xl bg-zinc-800 flex items-center justify-center active:scale-90 transition-transform relative"
              >
                 <img src="https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=200&h=200&auto=format&fit=crop" className="w-full h-full object-cover opacity-50" alt="Album" />
                 <div className="absolute inset-0 flex items-center justify-center">
                    <span className="material-symbols-outlined text-white text-[28px]">photo_library</span>
                 </div>
              </button>
            )}
         </div>

         <div className="flex justify-center">
             <button 
               onClick={handleCaptureToggle} 
               className={`size-[84px] rounded-full border-[6px] flex items-center justify-center transition-all duration-300 ${
                 recording ? 'border-white' : 'border-white active:scale-95'
               }`}
             >
                <div className={`transition-all duration-300 ${
                  recording 
                    ? 'size-9 bg-red-600 rounded-lg' 
                    : 'size-[68px] bg-red-600 rounded-full'
                }`} />
             </button>
         </div>

         <div className="w-[84px] flex justify-center">
             {selectedMedia ? (
                 <button 
                   onClick={handleAnalysis} 
                   className="h-10 px-4 bg-[#007AFF] text-white rounded-full flex items-center gap-1 shadow-lg active:scale-95 transition-all animate-fade-in-up"
                 >
                    <span className="text-[11px] font-black uppercase tracking-wider">Analysis</span>
                    <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                 </button>
             ) : (
                !recording && (
                  <button className="size-12 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white/70 active:scale-90 border border-white/5">
                     <span className="material-symbols-outlined text-[24px]">flip_camera_ios</span>
                  </button>
                )
             )}
         </div>
      </div>
    </div>
  );
};

export default VideoSupportView;
