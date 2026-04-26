import React from 'react';
import { motion } from 'motion/react';
import { User as UserIcon, Calendar, Heart, ShieldCheck, ArrowLeft, Mail, Phone, ChevronRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import dayjs from '../../utils/date';

export default function ProfileScreen() {
  const { user, setEditingProfile } = useAuthStore();

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-xl font-bold">Please log in to view your profile.</h2>
        <Link to="/" className="text-blue-600 mt-4 underline">Back Home</Link>
      </div>
    );
  }

  const sections = [
    { label: 'Full Name', value: user.name, icon: UserIcon },
    { label: 'Birthday', value: user.dob ? dayjs(user.dob).format('MMM DD, YYYY') : 'Not set', icon: Calendar },
    { label: 'Age', value: user.age ? `${user.age} years` : (user.dob ? `${dayjs().diff(dayjs(user.dob), 'year')} years` : 'Not set'), icon: UserIcon },
    { label: 'Sex', value: user.sex || 'Not set', icon: UserIcon, className: 'capitalize' },
    { label: 'Blood group', value: user.bloodGroup || 'Not set', icon: Heart },
    { label: 'Address', value: user.address || 'Not set', icon: MapPin },
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="bg-white p-6 flex items-center gap-4 border-b border-slate-100">
        <Link to="/" className="p-2 -ml-2 text-slate-400 hover:text-slate-900 transition-colors">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-xl font-bold text-slate-900">Personal Information</h1>
      </div>

      <div className="p-6 space-y-6">
        {/* Profile Card */}
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-3xl bg-blue-50 border-2 border-white shadow-sm overflow-hidden shrink-0">
               <img src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt="Avatar" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded-full uppercase tracking-widest leading-none">
                  Verified Patient
                </span>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setEditingProfile(true)}
            className="p-3 rounded-2xl bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Info Grid */}
        <div className="space-y-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Profile Details</p>
          <div className="bg-white rounded-[32px] overflow-hidden border border-slate-100 shadow-sm divide-y divide-slate-50">
            {sections.map((sec, idx) => (
              <div key={idx} className="p-5 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center">
                    <sec.icon size={18} />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{sec.label}</label>
                    <p className={`text-sm font-bold text-slate-700 ${sec.className || ''}`}>{sec.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Info */}
        <div className="space-y-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Contact Information</p>
          <div className="bg-white rounded-[32px] overflow-hidden border border-slate-100 shadow-sm divide-y divide-slate-50">
            <div className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center">
                <Mail size={18} />
              </div>
              <div className="flex-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Email</label>
                <p className="text-sm font-bold text-slate-700">{user.email}</p>
              </div>
              <ShieldCheck className="text-emerald-500" size={18} />
            </div>
            <div className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center">
                <Phone size={18} />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Phone Number</label>
                <p className="text-sm font-bold text-slate-700">{user.phone || 'Not linked'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="space-y-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Emergency Contact</p>
          <div className="bg-rose-50 rounded-[32px] p-6 border border-rose-100 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-rose-600 shadow-sm shrink-0">
               <Heart size={24} />
            </div>
            <div>
              <h4 className="font-bold text-rose-900">{user.emergencyContact?.name || 'Not set'}</h4>
              <p className="text-xs text-rose-600 font-medium">
                {user.emergencyContact?.phone || 'Add this in profile settings for safety'}
              </p>
            </div>
          </div>
        </div>

        {/* Health Data (Placeholder for admin review context) */}
        <div className="bg-blue-600 rounded-[32px] p-6 text-white shadow-xl shadow-blue-100 flex items-center justify-between group relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="font-bold mb-1">Health Data Sync</h3>
            <p className="text-[11px] text-blue-100 opacity-80 leading-snug max-w-[200px]">
              Your profile data is periodically reviewed by our medical board for personalized health insights.
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center transition-transform group-hover:scale-110 relative z-10">
            <ChevronRight size={20} />
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16" />
        </div>
      </div>
    </div>
  );
}
