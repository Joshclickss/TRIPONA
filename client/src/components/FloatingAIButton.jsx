import React from 'react';
import { Compass } from 'lucide-react';

export default function FloatingAIButton({ onClick }) {
  return (
    <div className="fixed bottom-6 right-6 z-40">
      <button
        onClick={onClick}
        className="group relative flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold text-[#08090A] bg-white hover:bg-neutral-200 shadow-lg transition-all duration-200 active:scale-95 border border-white/20"
        aria-label="Open Trip Planner"
      >
        <Compass size={15} className="text-[#08090A] group-hover:rotate-45 transition-transform" />
        <span className="tracking-wide">Trip Planner</span>
      </button>
    </div>
  );
}
