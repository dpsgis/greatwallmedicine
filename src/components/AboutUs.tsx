import React from 'react';
import { motion } from 'motion/react';
import { Award, Compass, HeartHandshake, Eye, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { TESTIMONIALS, VALUES } from '../data';

export default function AboutUs() {
  return (
    <section id="about" className="py-20 lg:py-28 bg-stone-900 text-stone-100 relative overflow-hidden">
      
      {/* Background Graphic Patterns */}
      <div className="absolute left-[-200px] top-[-200px] w-[500px] h-[500px] border border-brand-gold/5 rounded-full pointer-events-none select-none" />
      <div className="absolute right-[-200px] bottom-[-200px] w-[500px] h-[500px] border border-brand-gold/5 rounded-full pointer-events-none select-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        
        {/* About Intro Title */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="font-mono text-xs text-brand-gold font-bold uppercase tracking-widest block font-sans">Our Corporate Journey & Heritage</span>
          <h2 className="font-display text-4xl font-bold tracking-wide text-white">The Legacy Behind Great Wall Medicine</h2>
          <div className="h-0.5 bg-brand-gold w-16 mx-auto" />
        </div>

        {/* Double Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
          
          {/* Left Column: Visual stats and heritage framework */}
          <div className="lg:col-span-5 space-y-6">
            <div className="relative p-8 rounded-lg bg-stone-950/60 border border-stone-800/80 shadow-2xl overflow-hidden">
              <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-brand-gold" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-brand-gold" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-brand-gold" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-brand-gold" />

              <h3 className="font-display text-lg text-brand-gold font-bold mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-brand-gold" />
                GW Key Milestones
              </h3>

              <div className="grid grid-cols-2 gap-6 pt-2 select-none">
                <div className="space-y-1">
                  <span className="font-mono text-3xl font-black text-white block">1971</span>
                  <span className="font-sans text-[11px] text-stone-400 uppercase tracking-wider block">Dispensary Opened</span>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-3xl font-black text-white block">50+</span>
                  <span className="font-sans text-[11px] text-stone-400 uppercase tracking-wider block">Years Pioneer</span>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-3xl font-black text-white block">120+</span>
                  <span className="font-sans text-[11px] text-stone-400 uppercase tracking-wider block">Standard Formulas</span>
                </div>
                <div className="space-y-1">
                  <span className="font-mono text-3xl font-black text-white block">ISO</span>
                  <span className="font-sans text-[11px] text-stone-400 uppercase tracking-wider block">Safety Standard</span>
                </div>
              </div>

              <div className="h-px bg-stone-800 my-6" />

              <div className="flex items-start gap-3 text-xs leading-relaxed text-stone-300 bg-brand-red/10 p-4 border border-brand-red/30 rounded">
                <ShieldCheck className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
                <div>
                  <span className="font-sans font-bold text-white block mb-0.5">Dual-Extraction Laboratory</span>
                  We isolate active secondary metabolites using standard chromatography. By bypassing modern synthetic chemical solvents, we secure pure traditional relief.
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Narrative company story, vision and mission */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <h3 className="font-display text-xl text-white tracking-widest uppercase font-bold">
                Great Wall Corporate Profile
              </h3>
              <p className="font-sans text-stone-300 leading-relaxed font-light text-[15px]">
                Founded in the early 1970s, Great Wall Traditional Medicine arose from a humble commitment to preserve and extend the ancient physical remedies passed down through generations of oriental herbalists. What began as a tiny, single-room apothecary filling raw root prescriptions has grown into an internationally respected emblem of herbal purity and safety.
              </p>
              <p className="font-sans text-stone-300 leading-relaxed font-light text-[15px]">
                Every single leaf, bark, and rhizome is loaded with protective properties. From soothing arthritis rubs to nourishing herbal extracts, we perform stringent testing to certify that our final liniments target dull aches, reduce tension, and rebalance the qi of your body.
              </p>
            </div>

            {/* Vision and Mission Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3">
              <div className="p-5 rounded bg-stone-950/40 border border-stone-800/50 space-y-2 hover:border-brand-gold/25 transition-all duration-300">
                <Compass className="w-5 h-5 text-brand-gold" />
                <h4 className="font-display text-sm text-white font-bold">Our Ultimate Vision</h4>
                <p className="font-sans text-xs text-stone-400 leading-relaxed">
                  To serve as Southeast Asia’s most trusted traditional wellness standard, marrying pristine botanical values with modern certified research.
                </p>
              </div>

              <div className="p-5 rounded bg-stone-950/40 border border-stone-800/50 space-y-2 hover:border-brand-gold/25 transition-all duration-300">
                <HeartHandshake className="w-5 h-5 text-brand-gold" />
                <h4 className="font-display text-sm text-white font-bold">Our Core Mission</h4>
                <p className="font-sans text-xs text-stone-400 leading-relaxed">
                  To deliver authentic, drug-free somatic comfort to millions, honoring ancient formulation lineage with zero synthetic compromises.
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Dynamic Values Pillar Blocks */}
        <div className="border-t border-stone-800 pt-16 mb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {VALUES.map((val, idx) => (
              <div key={idx} className="space-y-3 p-4 border-l border-brand-gold/40">
                <span className="font-mono text-xs text-brand-gold-light tracking-widest font-bold font-sans">PILLAR 0{idx+1}</span>
                <h4 className="font-display text-base font-bold text-white uppercase">{val.title}</h4>
                <p className="font-sans text-xs text-stone-400 leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Traditional Credentials Testimony Row */}
        <div className="border-t border-stone-800 pt-16">
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
            <span className="font-mono text-xs text-brand-gold uppercase tracking-wider block font-sans">Verified Business Reviews</span>
            <h3 className="font-display text-xl text-white font-bold">Empowering Farmers, Boosting National Commerce</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div 
                key={t.id} 
                className="bg-stone-950/45 border border-stone-800/80 p-6 rounded-lg flex flex-col justify-between hover:border-brand-gold/20 transition-all duration-300 hover:shadow-xl hover:shadow-brand-gold/5"
              >
                <div className="space-y-4">
                  
                  {/* Rating Stars */}
                  <div className="flex space-x-0.5 text-amber-500">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    ))}
                  </div>

                  {/* Commentary Quote */}
                  <p className="font-sans text-xs text-stone-300 leading-relaxed italic">
                    "{t.text}"
                  </p>
                </div>

                {/* Foot Credential profile info */}
                <div className="flex items-center gap-3 pt-6 border-t border-stone-800/60 mt-6 font-sans">
                  <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-brand-gold/20">
                    <img 
                      src={t.avatar} 
                      alt={t.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0">
                    <h5 className="font-display text-xs font-bold text-white truncate">{t.name}</h5>
                    <p className="font-sans text-[10px] text-stone-400 truncate">{t.role}</p>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
