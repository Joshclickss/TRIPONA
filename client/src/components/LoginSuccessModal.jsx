import React, { useState, useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginSuccessModal() {
  const { loginSuccess, clearLoginSuccess } = useAuth();
  const [closing, setClosing] = useState(false);
  const timerStartedForRef = useRef(null);

  useEffect(() => {
    if (!loginSuccess) {
      setClosing(false);
      timerStartedForRef.current = null;
      document.body.style.overflow = '';
      return;
    }

    // Prevent re-triggering timers if already running for the current login event
    const eventKey = loginSuccess.timestamp || loginSuccess.name || 'login-event';
    if (timerStartedForRef.current === eventKey) {
      return;
    }
    timerStartedForRef.current = eventKey;
    setClosing(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // 2.9s active view + 0.3s smooth fade/exit = 3.2s total (1-4s window)
    const fadeTimer = setTimeout(() => {
      setClosing(true);
    }, 2900);

    const finishTimer = setTimeout(() => {
      document.body.style.overflow = prevOverflow || '';
      if (clearLoginSuccess) clearLoginSuccess();
      setClosing(false);
    }, 3200);

    // ESC key closes immediately and returns to website
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        document.body.style.overflow = prevOverflow || '';
        if (clearLoginSuccess) clearLoginSuccess();
        setClosing(false);
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow || '';
    };
  }, [loginSuccess, clearLoginSuccess]);

  if (!loginSuccess) return null;

  const handleDismiss = () => {
    document.body.style.overflow = '';
    setClosing(true);
    setTimeout(() => {
      if (clearLoginSuccess) clearLoginSuccess();
      setClosing(false);
    }, 100);
  };

  return (
    <div 
      className={`fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm transition-opacity duration-300 ${
        closing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleDismiss();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-live="polite"
    >
      <div 
        className={`relative w-full max-w-sm rounded-2xl p-7 sm:p-8 bg-[#111316] border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.75)] flex flex-col items-center text-center transition-all duration-300 ${
          closing ? 'scale-95 translate-y-2 opacity-0' : 'animate-fadeSlideUp scale-100 opacity-100'
        }`}
      >
        <style>{`
          @keyframes fadeSlideUp { 
            0% { opacity: 0; transform: translateY(14px) scale(0.98); } 
            100% { opacity: 1; transform: translateY(0) scale(1); } 
          }
          @keyframes popIn { 
            0% { transform: scale(0.6); opacity: 0; } 
            100% { transform: scale(1); opacity: 1; } 
          }
          @keyframes ringPulse { 
            0%, 100% { box-shadow: 0 0 0 0 rgba(16,185,129,0.2); } 
            50% { box-shadow: 0 0 0 10px rgba(16,185,129,0); } 
          }
          @keyframes sparkle { 
            0%, 100% { opacity: 0; } 
            50% { opacity: 0.4; } 
          }
          @keyframes progressBar3s { 
            from { width: 0%; } 
            to { width: 100%; } 
          }
          .animate-fadeSlideUp {
            animation: fadeSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          @media (prefers-reduced-motion: reduce) {
            .animate-fadeSlideUp, * {
              animation: none !important;
              transition: none !important;
            }
          }
        `}</style>

        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          title="Return to website"
          aria-label="Return to website"
          type="button"
        >
          <X size={14} />
        </button>

        {/* Clean Checkmark Indicator */}
        <div className="mb-5">
          <div 
            className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center"
            style={{ animation: 'ringPulse 2s ease-in-out infinite' }}
          >
            <Check 
              size={26} 
              className="text-emerald-400" 
              strokeWidth={2.5}
              style={{ animation: 'popIn 0.3s cubic-bezier(0.16,1,0.3,1) 0.1s both' }} 
            />
          </div>
        </div>

        <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight mb-1 font-heading">
          {loginSuccess.isNew ? 'Account Created' : 'Signed In'}
        </h2>
        <p className="text-sm font-medium text-white/90 mb-1 truncate max-w-full">
          {loginSuccess.name}
        </p>
        <p className="text-white/50 text-xs max-w-[260px] leading-relaxed">
          {loginSuccess.isNew 
            ? 'Your TRIPONA account is ready. Taking you to your workspace.' 
            : 'Session verified. Returning you to TRIPONA.'}
        </p>

        {/* Clean Progress Bar */}
        <div className="w-full mt-5 h-1 rounded-full bg-white/[0.08] overflow-hidden">
          <div 
            className="h-full bg-white/80 rounded-full"
            style={{ animation: 'progressBar3s 3.2s linear forwards' }} 
          />
        </div>

        <button
          onClick={handleDismiss}
          type="button"
          className="mt-3.5 text-[11px] text-white/45 hover:text-white/80 transition-colors cursor-pointer"
        >
          Redirecting automatically • <span className="text-white/80 underline underline-offset-2 font-medium">Continue now</span>
        </button>
      </div>
    </div>
  );
}
