/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import OrderSection from './components/OrderSection';
import AboutUs from './components/AboutUs';
import GalleryActivities from './components/GalleryActivities';
import AdminPanel from './components/AdminPanel';
import { PRODUCTS } from './data';
import { Product, BasketItem } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  CheckCircle,
  Leaf,
  ChevronRight,
  Award,
  BookOpen
} from 'lucide-react';

export default function App() {
  // Shopping Cart State
  const [basket, setBasket] = useState<BasketItem[]>([]);
  // Active page state: 'home' | 'products' | 'order' | 'about' | 'gallery'
  const [activePage, setActivePage] = useState<string>('home');
  // Active category filter tab inside products
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'external' | 'internal' | 'wellness'>('all');
  
  // Active Theme State: 'clean' | 'parchment' | 'dark'
  const [theme, setTheme] = useState<string>(() => {
    return localStorage.getItem('gw-theme') || 'clean';
  });

  // Apply theme onto HTML element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('gw-theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme(prev => {
      if (prev === 'clean') return 'parchment';
      if (prev === 'parchment') return 'dark';
      return 'clean';
    });
  };
  
  // Executive admin panel open state
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  // Dynamic botanical products state
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch verified medicines catalog from database API
  const fetchCatalog = () => {
    setLoading(true);
    fetch('/api/products')
      .then(res => {
        if (!res.ok) throw new Error('API server returned error');
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        } else {
          setProducts(PRODUCTS); // seed fallback
        }
      })
      .catch(err => {
        console.warn('Backend offline or database initializing, using default metadata catalog:', err);
        setProducts(PRODUCTS);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  // Basket Handlers
  const handleAddToBasket = (product: Product) => {
    setBasket(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setBasket(prev => 
      prev.map(item => {
        if (item.product.id === productId) {
          const nextQty = item.quantity + delta;
          return nextQty > 0 ? { ...item, quantity: nextQty } : item;
        }
        return item;
      })
    );
  };

  const handleRemoveItem = (productId: string) => {
    setBasket(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleClearBasket = () => {
    setBasket([]);
  };

  // Filter Catalog
  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.category === selectedCategory);

  // Quick navigation helpers to render on Home
  const handleNavigate = (page: string) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-theme-body text-theme-text font-sans selection:bg-brand-gold/30 selection:text-stone-900 flex flex-col justify-between transition-colors duration-300">
      
      <div>
        {/* Dynamic Sticky Header */}
        <Header 
          basket={basket} 
          onOpenAdmin={() => setIsAdminOpen(true)} 
          activePage={activePage}
          onChangePage={setActivePage}
          theme={theme}
         
        />

        {/* PAGE RENDERS WRAPPED IN SMOOTH MOTION TRANSITIONS */}
        <AnimatePresence mode="wait">
          
          {/* 1. HOME VIEW */}
          {activePage === 'home' && (
            <motion.div
              key="home-page"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
            >
              {/* Hero Section */}
              <Hero 
                theme={theme}
                onNavigateProducts={() => handleNavigate('products')}
                onNavigateAbout={() => handleNavigate('about')}
              />

              {/* Brief Introduction Grid Accent Section */}
              <section className="py-16 bg-theme-card border-b border-theme-card-border transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    
                    <div className="md:col-span-5 border-l-4 border-brand-red pl-5 py-2">
                      <h3 className="font-display text-lg font-bold uppercase tracking-widest leading-relaxed">
                        Empowered by Herbs.<br />
                        Trusted by Generations.
                      </h3>
                    </div>

                    <div className="md:col-span-12 lg:col-span-7">
                      <p className="font-sans text-sm leading-relaxed opacity-90">
                        Great Wall Traditional Medicine holds a sacred mission to support organic wellness. Through precise formulation, rigorous raw-ingredient chromatography, and dual-extraction methods, we protect the structural properties of each beneficial herb. We bring you direct relief you can count on in every spray, liniment, and tea capsule.
                      </p>
                    </div>

                  </div>
                </div>
              </section>

              {/* Three Pillar Core Values Quick Block */}
              <section className="py-16 bg-theme-body border-b border-theme-card-border select-none transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="p-6 bg-theme-card rounded border border-theme-card-border shadow-sm space-y-3 transition-colors duration-300">
                      <div className="w-10 h-10 rounded-full bg-brand-green/10 flex items-center justify-center text-brand-green">
                        <Leaf className="w-4.5 h-4.5" />
                      </div>
                      <h4 className="font-display text-sm font-bold uppercase">100% Wild Sourced</h4>
                      <p className="font-sans text-[12px] opacity-80 leading-relaxed">
                        We collect botanical crops sustainably from pristine forest reserves in Myanmar, preserving high-yielding active metabolites.
                      </p>
                    </div>

                    <div className="p-6 bg-theme-card rounded border border-theme-card-border shadow-sm space-y-3 transition-colors duration-300">
                      <div className="w-10 h-10 rounded-full bg-brand-red/10 flex items-center justify-center text-brand-red">
                        <Award className="w-4.5 h-4.5" />
                      </div>
                      <h4 className="font-display text-sm font-bold uppercase">Safe Certification</h4>
                      <p className="font-sans text-[12px] opacity-80 leading-relaxed">
                        Certified chromatography standards rule out chemical solvents, toxic stabilizers, and artificial heavy metals in all batches.
                      </p>
                    </div>

                    <div className="p-6 bg-theme-card rounded border border-theme-card-border shadow-sm space-y-3 transition-colors duration-300">
                      <div className="w-10 h-10 rounded-full bg-brand-gold/20 flex items-center justify-center text-brand-red">
                        <Sparkles className="w-4.5 h-4.5 text-brand-gold" />
                      </div>
                      <h4 className="font-display text-sm font-bold uppercase">Ancient Lineage</h4>
                      <p className="font-sans text-[12px] opacity-80 leading-relaxed">
                        Merging classic botanical medicine concepts with modern refining processes since 1971, appreciated of Myanmar families.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Quick Featured Remedy Section */}
              <section className="py-20 bg-theme-card transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
                    <div className="space-y-2">
                      <span className="font-mono text-xs text-brand-red font-bold uppercase tracking-widest block">Featured Selections</span>
                      <h3 className="font-display text-2xl font-bold">Signature Dispensary Remedies</h3>
                    </div>
                    <button
                      onClick={() => handleNavigate('products')}
                      className="inline-flex items-center gap-1.5 text-xs text-brand-red font-bold uppercase tracking-widest hover:underline cursor-pointer"
                    >
                      <span>Explore Full Catalog</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Highlights Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.slice(0, 3).map(prod => {
                      const isInBasket = basket.some(b => b.product.id === prod.id);
                      return (
                        <div key={prod.id}>
                          <ProductCard
                            product={prod}
                            onAddToBasket={handleAddToBasket}
                            isInBasket={isInBasket}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Call To Action Buttons to switch */}
                  <div className="mt-14 p-8 rounded bg-stone-900 text-stone-100 flex flex-col md:flex-row gap-6 justify-between items-center border border-brand-gold/15">
                    <div className="text-left space-y-2">
                      <h4 className="font-display text-lg font-bold text-white uppercase tracking-wider">Explore Activities & Sourcing</h4>
                      <p className="font-sans text-xs text-stone-300 max-w-xl">
                        Interested in understanding how we process wild ginseng crops, dehydrated rhizomes, and how Dr. Hein Min Oo hosts complementary diagnostic pulse check clinics?
                      </p>
                    </div>
                    <button 
                      onClick={() => handleNavigate('gallery')}
                      className="bg-brand-red hover:bg-brand-red-dark text-white text-xs font-bold uppercase tracking-widest px-6 py-3.5 rounded transition-colors whitespace-nowrap cursor-pointer shrink-0"
                    >
                      Explore Our Gallery
                    </button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* 2. PRODUCTS DISPLAY VIEW */}
          {activePage === 'products' && (
            <motion.div
              key="products-page"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="pt-24 lg:pt-28"
            >
              {/* Products Catalog Section */}
              <section className="py-12 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                  
                  {/* Section Header */}
                  <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
                    <span className="font-mono text-xs text-brand-red font-bold uppercase tracking-widest block">
                      Active Botanical Formulations
                    </span>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-wide">
                      The Grand Dispensary Rack
                    </h2>
                    <div className="h-0.5 bg-brand-gold w-16 mx-auto" />
                    <p className="font-sans text-sm opacity-85">
                      Select premium dual-extract liniments, cooling aerosols, and nourishing organic vitality tonics formulated by our certified traditional medicine practitioners.
                    </p>
                  </div>

                  {/* Elegant Category Tab Selector */}
                  <div className="flex justify-center space-x-3 mb-12 select-none">
                    {[
                      { id: 'all', label: 'All Remedies' },
                      { id: 'external', label: 'External Liniments' },
                      { id: 'wellness', label: 'Nourishing Wellness' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        id={`filter-tab-${tab.id}`}
                        onClick={() => setSelectedCategory(tab.id as any)}
                        className={`px-4 sm:px-5 py-2.5 rounded text-xs uppercase tracking-wider font-bold transition-all duration-300 relative border cursor-pointer ${
                          selectedCategory === tab.id
                            ? 'bg-brand-red text-white shadow-md border-brand-red'
                            : 'bg-theme-card text-theme-text/85 border-theme-card-border hover:bg-brand-red/5 hover:text-brand-red'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Product Grid Layout */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <AnimatePresence mode="popLayout">
                      {filteredProducts.map(prod => {
                        const isInBasket = basket.some(b => b.product.id === prod.id);
                        return (
                          <motion.div
                            key={prod.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.4 }}
                          >
                            <ProductCard
                              product={prod}
                              onAddToBasket={handleAddToBasket}
                              isInBasket={isInBasket}
                            />
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>

                  {/* Direct CTA link to checkout */}
                  {basket.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-12 text-center"
                    >
                      <button
                        onClick={() => handleNavigate('order')}
                        className="inline-flex items-center gap-2.5 bg-brand-green hover:bg-brand-green-dark text-white text-xs font-bold uppercase tracking-widest px-8 py-4 rounded-full shadow-lg transition-all duration-300 cursor-pointer"
                      >
                        <CheckCircle className="w-4 h-4 text-brand-gold animate-bounce" />
                        Proceed to Checkout ({basket.reduce((a, b) => a + b.quantity, 0)} Items)
                      </button>
                    </motion.div>
                  )}

                </div>
              </section>
            </motion.div>
          )}

          {/* 3. ORDER / CHECKOUT VIEW */}
          {activePage === 'order' && (
            <motion.div
              key="order-page"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35 }}
              className="pt-24 lg:pt-30"
            >
              <OrderSection
                basket={basket}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onClearBasket={handleClearBasket}
                onOrderPlaced={fetchCatalog}
              />
            </motion.div>
          )}

          {/* 4. ABOUT US VIEW */}
          {activePage === 'about' && (
            <motion.div
              key="about-page"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="pt-20 lg:pt-16"
            >
              <AboutUs />
            </motion.div>
          )}

          {/* 5. GALLERY & ACTIVITES VIEW */}
          {activePage === 'gallery' && (
            <motion.div
              key="gallery-page"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="pt-24 lg:pt-28"
            >
              <GalleryActivities />
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* GORGEOUS PREMIUM ORIENTAL FOOTER */}
      <footer className="bg-theme-footer text-theme-footer-text py-16 border-t border-theme-footer-border select-none relative overflow-hidden shrink-0 transition-colors duration-400">
        
        {/* Subtle decorative oriental border lines */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-red via-brand-gold to-brand-green opacity-80" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-12">
            
            {/* Column 1: Brand Pitch (5 cols) */}
            <div className="md:col-span-5 space-y-5">
              <div className="flex items-center space-x-3.5">
                <div className="bg-brand-red text-white flex items-center justify-center w-11 h-11 rounded-sm shadow-md border border-brand-red-dark">
                  <span className="font-display font-bold text-lg">長</span>
                </div>
                <div>
                  <h4 className="font-display text-theme-footer-heading text-lg tracking-wider font-bold mb-0">GREAT WALL</h4>
                  <p className="font-sans text-[10px] text-brand-gold tracking-widest uppercase font-semibold">Traditional Chinese Medicine</p>
                </div>
              </div>
              <p className="font-sans text-xs opacity-90 leading-relaxed max-w-sm font-semibold">
                Blending botanical forest wisdom with pristine laboratory standards since 1971. We represent premium therapeutic purity that supports vitality, resolves pains, and strengthens bodily qi.
              </p>
              <div className="flex items-center space-x-2 text-[11px] text-brand-red font-sans font-bold bg-brand-red/5 px-3 py-1.5 rounded border border-brand-gold/20 inline-block">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Licensed Traditional Pharmacy Practitioner: No. GW-94A-2026</span>
              </div>
            </div>

            {/* Column 2: Navigation Links (3 cols) */}
            <div className="md:col-span-3 space-y-4">
              <h5 className="font-display text-sm text-theme-footer-heading uppercase tracking-wider font-extrabold font-bold">DISPENSARY NAV</h5>
              <div className="flex flex-col space-y-2.5 text-xs font-sans">
                {[
                  { id: 'home', label: 'Home Page' },
                  { id: 'products', label: 'Products Catalog' },
                  { id: 'order', label: 'Order / Checkout' },
                  { id: 'about', label: 'About Us Heritage' },
                  { id: 'gallery', label: 'Gallery & Activities' }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setIsAdminOpen(false);
                      setActivePage(item.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`text-left hover:text-brand-red transition-colors block cursor-pointer font-bold ${
                      activePage === item.id ? 'text-brand-red' : 'opacity-80'
                    }`}
                  >
                    &bull; {item.label}
                  </button>
                ))}
                
                {/* Director quick trigger entrance */}
                <button
                  onClick={() => setIsAdminOpen(true)}
                  className="text-left text-brand-red hover:text-[#9c27b0] font-extrabold transition-colors block cursor-pointer text-xs mt-2"
                >
                  &bull; Director Admin panel
                </button>
              </div>
            </div>

            {/* Column 3: Contact Details (4 cols) */}
            <div className="md:col-span-4 space-y-4">
              <h5 className="font-display text-sm text-theme-footer-heading uppercase tracking-wider font-extrabold font-bold">ACTIVES & OPERATIONAL</h5>
              
              <div className="space-y-3.5 text-xs font-sans">
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-brand-red shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-theme-footer-heading block">Operational Hours</span>
                    <span className="opacity-95">Monday &ndash; Saturday: 09:00 AM &ndash; 06:00 PM</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-brand-red shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-theme-footer-heading block">Practitioner Dispatch Desk</span>
                    <span className="opacity-95">+95 9 781 853 200 (Dispensary Line)</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-brand-red shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-theme-footer-heading block">Enquiries & Consultations</span>
                    <span className="opacity-95 font-semibold">support@greatwallherbal.com</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Regulatory Notice & Legal fine prints */}
          <div className="border-t border-theme-footer-border pt-8 flex flex-col sm:flex-row justify-between items-center text-[11px] opacity-75 gap-4">
            <div>
              <p className="font-sans font-semibold">&copy; {new Date().getFullYear()} Great Wall Traditional Medicine Co., Ltd. All rights preserved.</p>
              <p className="mt-0.5 font-sans">Disclaimer: Traditional medicine formulations. Results may vary depending on bodily qi equilibrium.</p>
            </div>
            
            <div className="flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5 text-brand-green animate-bounce" />
              <span className="font-semibold text-brand-green">Pristine Botanical Integrity</span>
            </div>
          </div>

        </div>
      </footer>

      {/* Dynamic Admin Control Dashboard Overlay */}
      <AnimatePresence>
        {isAdminOpen && (
          <AdminPanel 
            onClose={() => setIsAdminOpen(false)} 
            onRefreshCatalog={fetchCatalog}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
