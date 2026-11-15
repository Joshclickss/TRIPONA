import React, { useEffect } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginSuccessModal() {
  const { loginSuccess } = useAuth();

  useEffect(() => {
    if (loginSuccess) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [loginSuccess]);

  if (!loginSuccess) return null;

  return (
    <div 
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-live="polite"
    >
      <div 
        className="relative w-full max-w-md rounded-3xl p-8 sm:p-10 bg-[#0d0d14] border border-white/20 shadow-[0_25px_80px_rgba(0,0,0,0.95),0_0_60px_rgba(168,85,247,0.4)] flex flex-col items-center text-center animate-fadeSlideUp"
      >
        <style>{`
          @keyframes fadeSlideUp { 
            0% { opacity: 0; transform: translateY(22px) scale(0.96); } 
            100% { opacity: 1; transform: translateY(0) scale(1); } 
          }
          @keyframes popIn { 
            0% { transform: scale(0); opacity: 0; } 
            60% { transform: scale(1.15); } 
            100% { transform: scale(1); opacity: 1; } 
          }
          @keyframes ringPulse { 
            0%, 100% { box-shadow: 0 0 0 0 rgba(168,85,247,0.6); } 
            50% { box-shadow: 0 0 0 18px rgba(168,85,247,0); } 
          }
          @keyframes sparkle { 
            0%, 100% { opacity: 0; transform: scale(0) rotate(0deg); } 
            50% { opacity: 1; transform: scale(1) rotate(180deg); } 
          }
          @keyframes progressBar3s { 
            from { width: 0%; } 
            to { width: 100%; } 
          }
          .animate-fadeSlideUp {
            animation: fadeSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          @media (prefers-reduced-motion: reduce) {
            .animate-fadeSlideUp, * {
              animation: none !important;
              transition: none !important;
            }
          }
        `}</style>

        {/* Animated glowing ring + pop-in checkmark */}
        <div className="relative mb-6">
          <div 
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-purple-600 via-pink-500 to-orange-400 flex items-center justify-center"
            style={{ animation: 'ringPulse 1.6s ease-in-out infinite' }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#0d0d14] flex items-center justify-center">
              <Check 
                size={38} 
                className="text-emerald-400" 
                strokeWidth={3}
                style={{ animation: 'popIn 0.45s cubic-bezier(0.175,0.885,0.32,1.275) 0.15s both' }} 
              />
            </div>
          </div>
          {/* Orbiting Sparkles */}
          {['-top-2 -right-1', 'top-0 -left-3', '-bottom-1 right-0'].map((pos, i) => (
            <Sparkles 
              key={i} 
              size={16} 
              className="absolute text-yellow-400 pointer-events-none"
              style={{ 
                animation: `sparkle 1.2s ease-in-out ${i * 0.25}s infinite` 
              }} 
            />
          ))}
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-white mb-1.5 font-heading">
          {loginSuccess.isNew ? '🎉 Welcome to TRIPONA!' : '✈️ Welcome Back!'}
        </h2>
        <p className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300 font-bold text-base sm:text-lg mb-1.5 truncate max-w-full">
          {loginSuccess.name}
        </p>
        <p className="text-white/60 text-xs sm:text-sm max-w-xs">
          {loginSuccess.isNew 
            ? 'Your voyager profile is verified & ready to explore' 
            : 'Synchronizing your journeys & intelligence data...'}
        </p>

        {/* 3.2-Second Countdown Progress Bar */}
        <div className="w-full mt-6 h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-emerald-400 rounded-full"
            style={{ animation: 'progressBar3s 3.2s linear forwards' }} 
          />
        </div>

        <p className="text-[10px] text-white/40 mt-2 font-mono uppercase tracking-wider">
          Entering TRIPONA Travel Portal...
        </p>
      </div>
    </div>
  );
}
