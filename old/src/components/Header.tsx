import React, { useState, useEffect } from 'react';
import { ShoppingBag, Menu, X, Leaf, Palette, Sparkles } from 'lucide-react';
import { BasketItem } from '../types';
import logo from '../assets/images/logo.png';
interface HeaderProps {
  basket: BasketItem[];
  onOpenCart?: () => void;
  onOpenAdmin?: () => void;
  activePage: string;
  onChangePage: (page: string) => void;
  theme?: string;
  onToggleTheme?: () => void;
}

export default function Header({ 
  basket, 
  onOpenAdmin, 
  activePage, 
  onChangePage,
  theme = 'clean',
  onToggleTheme 
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const totalQuantity = basket.reduce((acc, item) => acc + item.quantity, 0);
  const totalCost = basket.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (pageId: string) => {
    setIsMobileMenuOpen(false);
    onChangePage(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'products', label: 'Products' },
    { id: 'order', label: 'Order' },
    { id: 'about', label: 'About' },
    { id: 'gallery', label: 'Gallery & Activities' }
  ];

  const isLightTextHeader = theme === 'dark' || (theme === 'parchment' && (isScrolled || activePage !== 'home'));

  return (
    <header
      id="site-header"
      className={`fixed top-0 left-0 w-full transition-all duration-300 z-50 ${
        isScrolled || activePage !== 'home'
          ? theme === 'parchment'
            ? 'bg-[#8B1E16] shadow-md border-b-2 border-[#D4AF37] py-3 text-white'
            : theme === 'dark'
            ? 'bg-[#0c0a09]/95 shadow-md border-b border-[#D4AF37]/35 backdrop-blur-md py-3 text-stone-200'
            : 'bg-theme-header/95 shadow-sm border-b border-theme-header-border/65 backdrop-blur-md py-3 text-stone-850'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">

          {/* Brand Logo */}
          <div
            onClick={() => handleNavClick('home')}
            className="flex items-center space-x-3 cursor-pointer group select-none"
          >
            <div className="flex items-center justify-center w-12 h-12 rounded-full shadow-md border-2 border-brand-red transition-transform duration-300 group-hover:scale-105 overflow-hidden bg-white">
              <img src={logo} alt="Great Wall Logo" className="h-full w-full object-cover" />
            </div>
            <div>
              <h1 className={`font-display text-base sm:text-lg tracking-wider font-bold mb-0 flex items-center gap-1.5 ${
                isLightTextHeader ? 'text-white' : 'text-brand-red'
              }`}>
                GREAT WALL
                <Leaf className="w-3.5 h-3.5 text-brand-green fill-brand-green/20" />
              </h1>
              <p className={`font-sans text-[10px] tracking-widest uppercase font-medium ${
                isLightTextHeader ? 'text-brand-gold' : 'text-stone-550'
              }`}>Traditional Medicine</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-5 lg:space-x-8 items-center font-sans">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`font-sans text-xs lg:text-sm font-semibold tracking-wide transition-colors duration-200 relative py-1 cursor-pointer select-none ${
                    isActive
                      ? isLightTextHeader ? 'text-brand-gold font-bold' : 'text-brand-red font-bold'
                      : isLightTextHeader ? 'text-stone-100 hover:text-brand-gold' : 'text-stone-650 hover:text-brand-red'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className={`absolute bottom-0 left-0 w-full h-0.5 rounded-full animate-fade-in ${
                      isLightTextHeader ? 'bg-brand-gold' : 'bg-brand-red'
                    }`} />
                  )}
                </button>
              );
            })}
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="font-sans text-[10px] font-bold uppercase tracking-widest text-[#9c27b0] hover:text-[#7b1fa2] bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-sm border border-purple-200/40 transition-colors cursor-pointer select-none shrink-0"
              >
                Admin
              </button>
            )}
          </nav>

          {/* Right Side Buttons */}
          <div className="flex items-center space-x-3.5">

            {/* Theme Toggle */}
            {onToggleTheme && (
              <button
                id="theme-toggle-switch"
                onClick={onToggleTheme}
                title={`Current theme: ${theme}. Click to switch theme.`}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs uppercase tracking-wider font-bold transition-all duration-300 cursor-pointer shadow-sm ${
                  theme === 'parchment'
                    ? 'bg-[#FAF3DF] hover:bg-[#F3EAD3] text-[#8B1E16] border-[#D4AF37] hover:border-[#8B1E16]'
                    : theme === 'dark'
                    ? 'bg-stone-900 hover:bg-stone-800 text-[#D4AF37] border-stone-700 hover:border-[#D4AF37]'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200 hover:border-brand-red/30'
                }`}
              >
                <Palette className={`w-3.5 h-3.5 shrink-0 ${theme === 'parchment' ? 'text-[#8B1E16]' : theme === 'dark' ? 'text-[#D4AF37]' : 'text-brand-red'}`} />
                <span className="hidden sm:inline font-sans text-[10px] font-bold shrink-0">
                  {theme === 'clean' ? 'Parchment Mode' : theme === 'parchment' ? 'Dark Mode' : 'Clean Mode'}
                </span>
              </button>
            )}

            {/* Basket Button */}
            <button
              id="header-basket-btn"
              onClick={() => handleNavClick('order')}
              className="group flex items-center space-x-2 bg-brand-green hover:bg-brand-green-dark text-white px-3 py-2 rounded-md shadow-sm transition-all duration-300 transform active:scale-95 cursor-pointer shrink-0"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-white stroke-[2.2]" />
                {totalQuantity > 0 && (
                  <span className="absolute -top-2.5 -right-2.5 bg-brand-red text-white text-[9px] font-bold w-4.5 h-4.5 flex items-center justify-center rounded-full border border-brand-green animate-pulse">
                    {totalQuantity}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline font-mono text-[10.5px] font-bold text-brand-gold-light font-sans">
                {totalQuantity > 0 ? `${totalCost.toLocaleString()} Ks` : 'Cart'}
              </span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`md:hidden p-1.5 rounded-md hover:bg-stone-100 transition-colors cursor-pointer shrink-0 ${
                isLightTextHeader ? 'text-white hover:text-brand-gold hover:bg-white/10' : 'text-stone-700 hover:text-brand-red'
              }`}
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div id="mobile-navigation" className="md:hidden bg-theme-card border-b border-theme-card-border shadow-lg px-4 pt-2 pb-6 absolute top-full left-0 w-full transition-all duration-300">
          <div className="flex flex-col space-y-3">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  id={`mobile-nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`text-left font-sans text-sm font-semibold py-2 px-3 rounded-md transition-all cursor-pointer ${
                    isActive
                      ? 'bg-brand-red/10 text-brand-red font-bold border-l-4 border-brand-red pl-2'
                      : 'text-theme-text opacity-90 hover:bg-brand-red/5 hover:text-brand-red'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {onOpenAdmin && (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="text-left font-sans text-xs font-bold py-2.5 px-3 rounded-md text-[#9c27b0] bg-purple-50 hover:bg-purple-100 transition-colors cursor-pointer border border-purple-100/40"
              >
                Admin Command Center
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}