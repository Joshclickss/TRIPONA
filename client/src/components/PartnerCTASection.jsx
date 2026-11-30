import React from 'react';
import { ArrowRight, Handshake } from 'lucide-react';

export default function PartnerCTASection({ onPartnerClick }) {
  return (
    <section className="relative py-28 md:py-36 overflow-hidden flex items-center justify-center text-center">
      
      {/* Cinematic Mountain Landscape Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2200&q=85"
          alt="Sunset Mountains"
          className="w-full h-full object-cover opacity-30 scale-105"
        />
        {/* Clean Editorial Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090A] via-[#08090A]/80 to-[#08090A]" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-6 flex flex-col items-center space-y-6">
        
        {/* Clean Minimal Emblem */}
        <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/15 flex items-center justify-center mb-1">
          <Handshake size={20} className="text-white/90" />
        </div>

        {/* Heading */}
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-white tracking-tight font-heading leading-tight">
          Partner With TRIPONA
        </h2>

        {/* Supporting text */}
        <p className="text-base sm:text-lg text-white/60 max-w-xl leading-relaxed">
          Connect your airline, hospitality group, or regional experience platform to our curated global network.
        </p>

        {/* CTA Button */}
        <div className="pt-2">
          <button
            onClick={onPartnerClick}
            className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-semibold text-[#08090A] bg-white hover:bg-neutral-200 transition-all duration-200 shadow-sm active:scale-95"
          >
            <span>Become a Partner</span>
            <ArrowRight size={15} className="text-[#08090A] group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

      </div>

    </section>
  );
}
