
export enum AppTab {
  PREDICTIVE = 'predictive',
  VIDEO = 'video',
  RESOURCES = 'resources',
  COMMUNITY = 'community',
  SESSIONS = 'sessions',
  PROFILE = 'profile',
  THERAPISTS = 'therapists'
}

export type UserRole = 'parent' | 'expert';
export type SubscriptionTier = 'free' | 'core' | 'plus' | 'individual' | 'bundle';

export interface Message {
  id: string;
  text: string;
  sender: 'nomi' | 'user' | 'expert' | 'parent';
  timestamp: Date;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: 'parent' | 'specialist';
  title: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  timestamp: string;
  likes: number;
  comments: number;
  tags: string[];
}

export interface ChildProfile {
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  parentName: string;
  relationship: string;
  name: string;
  email: string;
  gender: string;
  age: string;
  diagnosis: string[];
  severity: string;
  currentTherapies: string[]; 
  goals: string[];
  points?: number;
}

export interface Appointment {
  id: string;
  expertId: string;
  expertName: string;
  expertRole: string;
  expertImg: string;
  date: string;
  time: string;
  clientName?: string;
}

// --- Shared Therapist Data ---

export interface Therapist {
  id: string;
  name: string;
  role: string;
  clinic: string;
  tags: string[];
  reviews: number;
  consults: number;
  image: string;
  isHot?: boolean;
  isOnline?: boolean;
  // Extended Profile Data
  bio?: string;
  philosophy?: string;
  specialties?: string[];
  education?: string;
  experience?: string;
  minutesCoached?: string;
  followers?: string;
  rating?: string;
  price?: string;
  headline?: string;
}

// Helper to ensure all fields exist
const enhanceTherapist = (t: Partial<Therapist>): Therapist => {
  return {
    id: t.id || '0',
    name: t.name || 'Therapist',
    role: t.role || 'Specialist',
    clinic: t.clinic || 'HeartBridge Clinic',
    tags: t.tags || [],
    reviews: t.reviews || 100,
    consults: t.consults || 500,
    image: t.image || '',
    isHot: t.isHot,
    isOnline: t.isOnline,
    bio: t.bio || `Specializing in ${t.tags?.[0] || 'behavioral health'}, ${t.name} brings over 10 years of clinical experience.`,
    philosophy: t.philosophy || "Empowering families through understanding and consistent support.",
    specialties: t.specialties || t.tags || ['Autism', 'Behavioral Therapy'],
    education: t.education || 'Ph.D. in Clinical Psychology',
    experience: t.experience || '10+ Years',
    minutesCoached: t.minutesCoached || '10,000+',
    followers: t.followers || '2k',
    rating: t.rating || '4.9',
    price: t.price || '$100/session',
    headline: t.headline || `${t.role} | ${t.clinic}`
  };
};

export const MOCK_THERAPISTS: Therapist[] = [
  {
    id: '1',
    name: 'Dr. Janice Wilson',
    role: 'Clinical Psychologist',
    clinic: 'Mindful Wellness Clinic',
    tags: ['Anxiety', 'PTSD', 'CBT'],
    reviews: 2328,
    consults: 2429,
    image: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=200',
    isOnline: true,
    price: '$140/session',
    headline: 'Expert Trauma & Anxiety Specialist',
    isHot: true
  },
  {
    id: '3',
    name: 'Dr. Michelle Ross',
    role: 'Family Therapist',
    clinic: 'Harmony Family Center',
    tags: ['Family', 'Autism', 'Support'],
    reviews: 1850,
    consults: 1900,
    image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=200',
    isOnline: true,
    price: '$110/session',
    headline: 'Restoring Balance in Family Systems'
  },
  {
    id: '5',
    name: 'Linda Martinez',
    role: 'Crisis Counselor, LCSW',
    clinic: 'SafeHaven Support',
    tags: ['Crisis', 'Trauma', 'Grief'],
    reviews: 3200,
    consults: 4100,
    image: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=200',
    isOnline: true,
    price: '$95/session',
    headline: 'Immediate Support for Acute Distress'
  },
  {
    id: '2',
    name: 'Dr. Sarah Chen',
    role: 'Psychiatrist, MD',
    clinic: 'Serenity Health Partners',
    tags: ['Depression', 'Insomnia', 'Medication'],
    reviews: 10000, 
    consults: 5814,
    image: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=200',
    price: '$160/session',
    headline: 'Holistic Psychiatry & Sleep Medicine',
  },
  {
     id: '4',
     name: 'Emily Davis',
     role: 'BCBA Specialist',
     clinic: 'Bright Futures',
     tags: ['Early Intervention', 'ABA'],
     reviews: 890,
     consults: 1200,
     image: 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=200',
     price: '$85/session',
     headline: 'Early Learner Behavioral Success',
  }
].map(enhanceTherapist);
