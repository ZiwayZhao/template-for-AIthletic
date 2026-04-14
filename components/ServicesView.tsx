
import React, { useState } from 'react';
import { Appointment } from '../types';

interface ServicesViewProps {
  onBook?: (appt: Appointment) => void;
  onNavigateToTherapists?: (filter: 'asap' | 'recommended', therapistId?: string) => void;
}

interface ResourcePost {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  videoUrl?: string; // Added support for video
  commentCount: number;
  likeCount: number;
  authorName: string;
  authorRole: string;
  readTime: string;
  content: string[];
  tags: string[];
  date: string;
}

const ServicesView: React.FC<ServicesViewProps> = ({ onBook, onNavigateToTherapists }) => {
  const [selectedPost, setSelectedPost] = useState<ResourcePost | null>(null);
  const [isRSVP, setIsRSVP] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [questionInput, setQuestionInput] = useState('');
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

  const toggleLike = (id: string) => {
    setLikedPosts(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Mock data aligned with TherapistsView IDs and images
  const therapists = [
    { id: '2', name: 'Dr. Sarah', role: 'Psychiatrist', image: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=200', isOnline: true },
    { id: '4', name: 'Emily', role: 'BCBA', image: 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=200', isOnline: false },
    { id: '3', name: 'Dr. Ross', role: 'Family Therapy', image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200', isOnline: true },
    { id: '7', name: 'Sophia', role: 'Speech Path', image: 'https://images.pexels.com/photos/762020/pexels-photo-762020.jpeg?auto=compress&cs=tinysrgb&w=200', isOnline: false },
    { id: '8', name: 'Dr. Elena', role: 'Occupational', image: 'https://images.pexels.com/photos/5215024/pexels-photo-5215024.jpeg?auto=compress&cs=tinysrgb&w=200', isOnline: true },
  ];

  const posts: ResourcePost[] = [
    {
      id: '1',
      title: 'How to handle melt downs',
      subtitle: 'BCBA, Summer has mentioned..',
      // Using a direct download link for the Google Drive video
      videoUrl: 'https://drive.google.com/uc?export=download&id=1xNofOhgiPa1tNYJnMwrcUKvcuSM919WX',
      imageUrl: 'https://images.pexels.com/photos/6918515/pexels-photo-6918515.jpeg?auto=compress&cs=tinysrgb&w=800', 
      commentCount: 7,
      likeCount: 24,
      authorName: 'Summer Gilbert',
      authorRole: 'BCBA Specialist',
      readTime: '4 min read',
      date: 'Oct 24',
      tags: ['Behavior', 'Crisis', 'Calming'],
      content: [
        "Meltdowns are often misunderstood as tantrums, but they are a physiological response to sensory or emotional overload. The most critical step for a parent is to remain the 'calm in the storm'.",
        "1. Check for Safety: Ensure the environment is safe. Remove sharp objects or guide your child to a padded area.",
        "2. Reduce Input: Dim lights, turn off music, and minimize verbal commands. Your child's processing brain is offline.",
        "3. Co-Regulation: Sit nearby, model deep breathing, and offer a weighted blanket if they find it soothing. Do not try to reason until the storm has fully passed."
      ]
    },
    {
      id: '2',
      title: 'Sensory friendly activities',
      subtitle: 'Dr. Sarah, recommended..',
      imageUrl: 'https://images.pexels.com/photos/3661266/pexels-photo-3661266.jpeg?auto=compress&cs=tinysrgb&w=800',
      commentCount: 12,
      likeCount: 45,
      authorName: 'Dr. Sarah Chen',
      authorRole: 'Occupational Therapist',
      readTime: '6 min read',
      date: 'Oct 20',
      tags: ['Sensory', 'Play', 'Motor Skills'],
      content: [
        "Sensory play isn't just fun—it's essential brain work. Here are three activities to try this weekend:",
        "Rainbow Rice Bin: Dye rice with vinegar and food coloring. Hiding puzzle pieces inside encourages fine motor searching.",
        "Shaving Cream Writing: Practice letters or shapes on a tray of shaving cream. It provides strong tactile feedback and can be calming.",
        "Heavy Work Course: Have your child push a laundry basket filled with books across the room. This proprioceptive input organizes the nervous system."
      ]
    },
    {
      id: '3',
      title: 'Sleep routines that work',
      subtitle: 'Sleep Expert, tips shared..',
      imageUrl: 'https://images.pexels.com/photos/5206253/pexels-photo-5206253.jpeg?auto=compress&cs=tinysrgb&w=800',
      commentCount: 5,
      likeCount: 18,
      authorName: 'Dr. Emily Sleep',
      authorRole: 'Sleep Specialist',
      readTime: '5 min read',
      date: 'Oct 18',
      tags: ['Sleep', 'Routine', 'Health'],
      content: [
        "A consistent bedtime routine is the signal your child's brain needs to produce melatonin. Start 45 minutes before sleep.",
        "Visual Schedule: Use a simple strip showing 'Bath -> Pajamas -> Book -> Bed'. This reduces anxiety about what comes next.",
        "Sensory Prep: A warm bath and a compression sheet can help settle a restless body. Avoid screens for at least an hour before bed to prevent blue light interference."
      ]
    }
  ];

  return (
    <div className="h-full bg-white flex flex-col font-display overflow-hidden relative">
      {/* Header */}
      <div className="pt-16 px-6 pb-2">
        <h1 className="text-2xl font-bold text-slate-900 font-nunito">Resources</h1>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide px-6 pb-40">
        
        {/* Therapists Horizontal List */}
        <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-900">Therapist</h2>
                <button 
                  onClick={() => onNavigateToTherapists?.('recommended')}
                  className="text-[#74A7E0] font-bold text-sm flex items-center gap-1 active:opacity-60 transition-opacity"
                >
                    View all <span className="material-symbols-outlined text-sm font-bold">chevron_right</span>
                </button>
            </div>
            
            <div className="flex gap-4 overflow-x-auto scrollbar-hide -mx-6 px-6 pb-2">
                {therapists.map((t) => (
                    <div 
                      key={t.id} 
                      className="flex flex-col items-center min-w-[72px] cursor-pointer group active:scale-95 transition-transform"
                      onClick={() => onNavigateToTherapists?.('recommended', t.id)}
                    >
                         <div className={`size-[72px] rounded-full p-[2px] mb-2 relative ${t.isOnline ? 'border-2 border-[#74A7E0]' : 'border border-slate-50'}`}>
                            <img src={t.image} className="w-full h-full rounded-full object-cover" alt={t.name} />
                            {t.isOnline && <div className="absolute bottom-1 right-1 size-3.5 bg-[#74A7E0] rounded-full border-2 border-white"></div>}
                         </div>
                         <span className="text-[14px] font-bold text-slate-900 text-center leading-tight">{t.name}</span>
                         <span className="text-[10px] text-slate-400 truncate w-full text-center mt-0.5 font-bold">{t.role}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Featured Card */}
        <div className="w-full rounded-[24px] p-6 mb-6 relative overflow-hidden shadow-lg shadow-blue-200 bg-gradient-to-r from-[#74A7E0] to-[#3B82F6]">
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-white leading-tight">BCBA Q&A</h2>
              <p className="text-lg font-medium text-white/90">2/18 6pm</p>
            </div>
            <button 
              onClick={() => setIsRSVP(!isRSVP)}
              className={`px-6 py-2.5 rounded-full text-sm font-bold active:scale-95 transition-all border ${
                isRSVP 
                  ? 'bg-white text-primary border-white' 
                  : 'bg-white/20 backdrop-blur-md border-white/30 text-white hover:bg-white/30'
              }`}
            >
              {isRSVP ? 'Going ✓' : 'RSVP here'}
            </button>
          </div>
          
          {/* Decorative Elements */}
          <div className="absolute -top-10 -right-10 size-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 size-32 bg-blue-900/10 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* Comment Bar */}
        <button 
          onClick={() => setShowQuestionModal(true)}
          className="w-full bg-[#F5F5F5] rounded-2xl p-4 flex items-center justify-between mb-8 active:scale-[0.98] transition-transform group"
        >
          <span className="text-[#74A7E0] font-bold text-[15px]">Comment any questions!</span>
          <span className="material-symbols-outlined text-[#74A7E0] group-hover:translate-x-1 transition-transform">chevron_right</span>
        </button>

        {/* Feed List */}
        <div className="space-y-8">
          {posts.map((post) => {
            const isLiked = likedPosts.has(post.id);
            return (
              <div 
                key={post.id} 
                className="group cursor-pointer active:opacity-90 transition-opacity"
                onClick={() => setSelectedPost(post)}
              >
                <div className="mb-3">
                  <h3 className="text-lg font-bold text-slate-900 leading-tight mb-1">{post.title}</h3>
                  <p className="text-sm text-slate-500 font-medium">{post.subtitle}</p>
                </div>
                
                <div className="w-full aspect-[16/10] rounded-[24px] overflow-hidden bg-slate-100 shadow-sm mb-3 relative">
                   {post.videoUrl ? (
                     <div className="w-full h-full relative">
                        <img 
                          src={post.imageUrl} 
                          alt={post.title} 
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
                           <div className="size-16 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center border border-white/40 shadow-xl group-hover:scale-110 transition-transform">
                              <span className="material-symbols-outlined text-white text-3xl fill-1">play_circle</span>
                           </div>
                        </div>
                     </div>
                   ) : (
                     <img 
                       src={post.imageUrl} 
                       alt={post.title} 
                       className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                     />
                   )}
                   <div className="absolute inset-0 ring-1 ring-inset ring-black/5 rounded-[24px] pointer-events-none" />
                </div>

                <div className="flex items-center gap-4 text-slate-500">
                  <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[20px]">chat_bubble_outline</span>
                      <span className="text-xs font-bold">{post.commentCount}</span>
                  </div>
                  <button 
                    className="flex items-center gap-1.5 group/like z-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleLike(post.id);
                    }}
                  >
                      <span className={`material-symbols-outlined text-[20px] transition-all duration-300 ${isLiked ? 'text-rose-500 fill-1 scale-110' : 'text-slate-500 group-hover/like:text-rose-400'}`}>
                        favorite
                      </span>
                      <span className={`text-xs font-bold transition-colors ${isLiked ? 'text-rose-500' : 'text-slate-500'}`}>
                        {post.likeCount + (isLiked ? 1 : 0)}
                      </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Article Detail View */}
      {selectedPost && (
        <div className="fixed inset-0 z-[100] bg-white overflow-y-auto animate-fade-in-up">
           {/* Header with Video or Image */}
           <div className="relative h-80 w-full bg-black">
              {selectedPost.videoUrl ? (
                <video 
                  src={selectedPost.videoUrl} 
                  controls 
                  className="w-full h-full object-contain bg-black"
                  autoPlay
                />
              ) : (
                <img src={selectedPost.imageUrl} className="w-full h-full object-cover" alt="Cover" />
              )}
              
              {!selectedPost.videoUrl && <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />}
              
              <button 
                onClick={() => setSelectedPost(null)}
                className="absolute top-12 left-6 size-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white active:scale-90 transition-transform border border-white/20 z-10"
              >
                <span className="material-symbols-outlined font-bold">arrow_back</span>
              </button>

              {!selectedPost.videoUrl && (
                <div className="absolute bottom-14 left-6 right-6 text-white">
                   <div className="flex flex-wrap gap-2 mb-3">
                      {selectedPost.tags.map(tag => (
                        <span key={tag} className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-widest border border-white/20">
                          {tag}
                        </span>
                      ))}
                   </div>
                   <h2 className="text-3xl font-black leading-tight mb-2 shadow-sm">{selectedPost.title}</h2>
                </div>
              )}
           </div>

           {/* Content Body */}
           <div className={`relative ${selectedPost.videoUrl ? 'mt-0' : '-mt-10'} bg-white rounded-t-[40px] px-8 pt-10 pb-32 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] min-h-[50vh]`}>
              {selectedPost.videoUrl && (
                <div className="mb-8">
                   <div className="flex flex-wrap gap-2 mb-3">
                      {selectedPost.tags.map(tag => (
                        <span key={tag} className="px-3 py-1 rounded-full bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/10">
                          {tag}
                        </span>
                      ))}
                   </div>
                   <h2 className="text-3xl font-black leading-tight mb-2 text-slate-900">{selectedPost.title}</h2>
                </div>
              )}
              
              {/* Author Row */}
              <div className="flex items-center justify-between mb-8 pb-8 border-b border-slate-100">
                 <div className="flex items-center gap-3">
                    <div className="size-12 rounded-full bg-primary-light flex items-center justify-center text-primary font-black text-xl">
                       {selectedPost.authorName[0]}
                    </div>
                    <div>
                       <p className="text-sm font-black text-slate-900">{selectedPost.authorName}</p>
                       <p className="text-[10px] font-bold text-slate-400 uppercase">{selectedPost.authorRole} • {selectedPost.date}</p>
                    </div>
                 </div>
                 <button className="text-primary font-black text-xs uppercase tracking-widest bg-primary/5 px-4 py-2 rounded-full">Follow</button>
              </div>

              {/* Text */}
              <div className="space-y-6 text-slate-600 font-medium text-lg leading-relaxed">
                 {selectedPost.content.map((paragraph, i) => (
                   <p key={i}>{paragraph}</p>
                 ))}
              </div>

              {/* Interactions */}
              <div className="mt-12 flex items-center gap-4">
                 <button 
                   onClick={() => toggleLike(selectedPost.id)}
                   className="flex-1 bg-slate-50 py-4 rounded-2xl flex items-center justify-center gap-2 text-slate-600 font-bold active:scale-95 transition-transform"
                 >
                    <span className={`material-symbols-outlined ${likedPosts.has(selectedPost.id) ? 'text-rose-500 fill-1' : 'text-rose-500'}`}>favorite</span>
                    {likedPosts.has(selectedPost.id) ? 'Liked' : 'Like'}
                 </button>
                 <button className="flex-1 bg-slate-50 py-4 rounded-2xl flex items-center justify-center gap-2 text-slate-600 font-bold active:scale-95 transition-transform">
                    <span className="material-symbols-outlined text-blue-500">share</span>
                    Share
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Question Modal */}
      {showQuestionModal && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-end justify-center animate-fade-in-up">
           <div className="bg-white w-full rounded-t-[40px] p-8 max-w-md shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                 <h3 className="text-xl font-black text-slate-900">Ask the Community</h3>
                 <button onClick={() => setShowQuestionModal(false)} className="p-2 bg-slate-100 rounded-full text-slate-500">
                    <span className="material-symbols-outlined">close</span>
                 </button>
              </div>
              <textarea 
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="What's on your mind? (e.g., 'Best sensory toys for 5yo?')"
                className="w-full h-32 bg-slate-50 rounded-2xl p-4 text-sm font-bold text-slate-900 placeholder-slate-400 outline-none border-none resize-none mb-6 focus:ring-2 focus:ring-primary/20"
              />
              <button 
                onClick={() => { setShowQuestionModal(false); setQuestionInput(''); }}
                className="w-full bg-primary text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-glow active:scale-95 transition-transform"
              >
                Post Question
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default ServicesView;
