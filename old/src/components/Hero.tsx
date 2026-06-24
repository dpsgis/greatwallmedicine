import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Leaf, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data';

interface HeroProps {
  onNavigateProducts?: () => void;
  onNavigateAbout?: () => void;
  theme?: string;
}

export default function Hero({ onNavigateProducts, onNavigateAbout, theme = 'clean' }: HeroProps) {
  const handleClickProducts = () => {
    if (onNavigateProducts) {
      onNavigateProducts();
    } else {
      const el = document.getElementById('products');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleClickAbout = () => {
    if (onNavigateAbout) {
      onNavigateAbout();
    } else {
      const el = document.getElementById('about');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isParchment = theme === 'parchment';

  return (
    <section 
      id="home" 
      className="relative min-h-screen flex items-center bg-theme-body overflow-hidden pt-16 transition-colors duration-400"
    >
      {/* Background Image with Crisp, Soft Sunshine Light Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src={HERO_IMAGE_URL}
          alt="Great Wall Traditional Medicine Background"
          className="w-full h-full object-cover object-center opacity-30 sm:opacity-40 scale-102 select-none"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-theme-body via-theme-body/90 to-transparent pointer-events-none transition-colors duration-400" />
        <div className="absolute inset-0 bg-gradient-to-t from-theme-body via-transparent to-transparent pointer-events-none transition-colors duration-400" />
      </div>

      {/* Decorative Traditional Border Detail */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 hidden xl:flex flex-col items-center space-y-4 text-brand-red/40 text-xs tracking-widest uppercase [writing-mode:vertical-lr] font-serif select-none pointer-events-none">
        <span className="w-1 h-12 bg-gradient-to-b from-transparent to-brand-gold" />
        <span>SINCE 1971 • GREAT WALL HERBAL</span>
        <span className="w-1 h-12 bg-gradient-to-t from-transparent to-brand-gold" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Content Left */}
          <div className="lg:col-span-8 space-y-8 text-left">
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="inline-flex items-center gap-2 bg-brand-red/5 border border-brand-gold/40 text-brand-red px-4 py-1.5 rounded-full select-none"
            >
              <Sparkles className="w-4 h-4 text-brand-gold animate-bounce" />
              <span className="font-sans text-xs uppercase tracking-wider font-bold">Genuine Botanical Purity</span>
            </motion.div>

            <div className="space-y-4 max-w-3xl">
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="font-display text-4xl sm:text-5xl md:text-6xl text-brand-red font-bold leading-tight tracking-wide"
              >
                Pristine Herbal Liniments.<br />
                <span className="text-brand-green font-serif italic text-3xl sm:text-4xl md:text-5xl font-medium tracking-normal block mt-2">
                  Pure Traditional Formulations.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.4 }}
                className="font-sans text-base sm:text-lg text-theme-text/90 leading-relaxed font-semibold max-w-2xl"
              >
                For over five decades, Great Wall Traditional Medicine has unified ancient Ayurvedic and oriental formulas with modern chromatography, bringing deep natural relief and restoring bodily qi to thousands of families across Myanmar.
              </motion.p>
            </div>

            {/* Quick CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex flex-wrap items-center gap-4"
            >
              <button
                id="hero-explore-cta"
                onClick={handleClickProducts}
                className="group flex items-center space-x-2 bg-brand-red hover:bg-brand-red-dark text-white px-7 py-3.5 rounded-md font-sans text-sm font-bold tracking-wider uppercase transition-all duration-300 shadow-lg hover:shadow-brand-red/20 cursor-pointer"
              >
                <span>Explore Catalog & Order</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              
              <button
                id="hero-heritage-cta"
                onClick={handleClickAbout}
                className="font-sans text-sm font-bold tracking-wider uppercase text-theme-text/80 hover:text-brand-red px-5 py-3.5 hover:bg-black/5 rounded-md transition-all duration-300 cursor-pointer"
              >
                Our Corporate Journey
              </button>
            </motion.div>

            {/* Quality Seals in Row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.8 }}
              className="pt-8 border-t border-theme-card-border grid grid-cols-3 gap-6 max-w-2xl select-none"
            >
              <div className="flex items-start space-x-2.5">
                <ShieldCheck className="w-5 h-5 text-brand-red shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-serif font-bold text-xs text-theme-text">100% Wild Sourced</h4>
                  <p className="font-sans text-[11px] text-theme-text/70">Pure active properties</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-2.5">
                <UserCheck className="w-5 h-5 text-brand-red shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <h4 className="font-serif font-bold text-xs text-theme-text">Traditional Clinicians</h4>
                  <p className="font-sans text-[11px] text-theme-text/70">Formulated by experts</p>
                </div>
              </div>

              <div className="flex items-start space-x-2.5">
                <Leaf className="w-5 h-5 text-brand-green shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-serif font-bold text-xs text-theme-text font-serif">No Harmful Metals</h4>
                  <p className="font-sans text-[11px] text-theme-text/70">Safe dual extractives</p>
                </div>
              </div>
            </motion.div>

          </div>

          {/* Intro Seal Frame Right for visual balance */}
          <div className="hidden lg:col-span-4 lg:flex justify-center items-center select-none">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="relative p-5 rounded-lg border border-brand-gold/40 bg-theme-card backdrop-blur-md max-w-xs text-center overflow-hidden group hover:border-brand-red/40 transition-all duration-300 shadow-xl w-full"
            >
              {/* Corner Accents */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-brand-gold" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-brand-gold" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-brand-gold" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-brand-gold" />
              
              <div className="space-y-4">
                {/* Image of U Maung Maung Oo */}
                <div className="relative w-48 h-60 mx-auto rounded overflow-hidden border border-brand-gold/30 bg-stone-100">
                  <img
                    src="/src/assets/images/u_maung_maung_oo_actual_1782098716222.jpeg"
                    alt="U Maung Maung Oo"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white/10 via-transparent to-transparent" />
                </div>

                <div className="space-y-1.5 px-1 pb-1">
                  <h4 className="font-display text-theme-text text-base sm:text-lg font-bold tracking-wide">U Maung Maung Oo</h4>
                  <p className="font-sans text-xs text-theme-text/80 leading-normal italic font-semibold">
                    (The owner of Great Wall Traditional Medicine Production, MYANMAR .)
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
