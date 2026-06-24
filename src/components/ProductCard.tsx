import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Check, Info, ShieldAlert, Sparkles, X, ChevronRight, Scale } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToBasket: (prod: Product) => void;
  isInBasket: boolean;
}

export default function ProductCard({ product, onAddToBasket, isInBasket }: ProductCardProps) {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAdding(true);
    onAddToBasket(product);
    setTimeout(() => setIsAdding(false), 850);
  };

  return (
    <>
      <div 
        id={`product-card-${product.id}`}
        className="bg-theme-card rounded-lg overflow-hidden border border-theme-card-border shadow-sm transition-all duration-300 hover:shadow-lg hover:border-brand-gold/50 flex flex-col group h-full relative"
      >
        {/* Category sticker */}
        <div className="absolute top-4 left-4 z-10">
          <span className={`text-[10px] font-sans font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm shadow-sm ${
            product.category === 'external' 
              ? 'bg-brand-red text-white' 
              : product.category === 'internal'
                ? 'bg-amber-700 text-white'
                : 'bg-brand-green text-white'
          }`}>
            {product.category === 'external' ? 'External Analgesic' : product.category === 'internal' ? 'Internal Essence' : 'Nourishing Tonic'}
          </span>
        </div>

        {/* Product Volume Badge */}
        <div className="absolute top-4 right-4 z-10">
          <span className="bg-stone-900/80 backdrop-blur-md text-stone-100 text-[10px] font-mono px-2 py-0.5 rounded flex items-center gap-1">
            <Scale className="w-3 h-3 text-brand-gold" />
            {product.volume}
          </span>
        </div>

        {/* Styled Image Container */}
        <div className="aspect-square w-full relative overflow-hidden bg-stone-100 cursor-pointer" onClick={() => setIsDetailOpen(true)}>
          <img
            src={product.imgUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/5 group-hover:bg-black/0 transition-colors duration-300" />
          
          {/* Quick Info Action on Image Hover */}
          <div className="absolute inset-0 bg-stone-900/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsDetailOpen(true);
              }}
              className="bg-white/95 hover:bg-white text-stone-900 px-4 py-2 rounded-full text-xs font-semibold tracking-wide flex items-center gap-1.5 shadow-md transform translate-y-2 group-hover:translate-y-0 transition-all duration-300"
            >
              <Info className="w-3.5 h-3.5 text-brand-red" />
              Formula Details
            </button>
          </div>
        </div>

        {/* Product Details Area */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start gap-2 mb-1">
              <h3 
                id={`product-title-${product.id}`}
                className="font-display text-base font-bold text-stone-900 group-hover:text-brand-red transition-colors cursor-pointer"
                onClick={() => setIsDetailOpen(true)}
              >
                {product.name}
              </h3>
            </div>
            <p className="font-sans text-xs text-brand-gold-dark font-medium tracking-wide mb-2.5 italic">
              {product.tagline}
            </p>
            <p className="font-sans text-[13px] text-stone-600 line-clamp-3 leading-relaxed mb-4">
              {product.description}
            </p>

            {/* Quick Benefits Tick marks */}
            <div className="space-y-1.5 mb-5 select-none">
              {product.benefits.slice(0, 2).map((benefit, idx) => (
                <div key={idx} className="flex items-start text-[12px] text-stone-700">
                  <Check className="w-3.5 h-3.5 text-brand-green shrink-0 mr-1.5 mt-0.5" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200/60 flex items-center justify-between mt-auto">
            {/* Price Box */}
            <div className="flex flex-col">
              <span className="font-mono text-stone-400 text-[11px] uppercase tracking-wider">Price</span>
              <div className="flex items-baseline space-x-1.5">
                <span className="font-mono text-base font-bold text-stone-900">{product.price.toLocaleString()} Ks</span>
                {product.originalPrice && (
                  <span className="font-mono text-xs text-stone-400 line-through">{product.originalPrice.toLocaleString()} Ks</span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              <button
                id={`add-to-basket-${product.id}`}
                onClick={handleAddAction}
                disabled={isAdding}
                className={`relative px-4 py-2.5 rounded text-xs font-semibold uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
                  isAdding
                    ? 'bg-brand-gold text-stone-950 scale-95'
                    : 'bg-brand-red hover:bg-brand-red-dark text-white'
                }`}
              >
                {isAdding ? (
                  <>
                    <Check className="w-3.5 h-3.5 animate-bounce" />
                    <span>Added!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add to Basket</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Detail Modal (Lightbox and Traditional Stamp Layout) */}
      <AnimatePresence>
        {isDetailOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailOpen(false)}
              className="absolute inset-0 bg-stone-950/70 backdrop-blur-sm"
            />

            {/* Container Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative bg-white max-w-2xl w-full rounded-lg overflow-hidden border border-brand-gold/20 shadow-2xl z-10 max-h-[90vh] flex flex-col"
            >
              {/* Gold border accent in modal */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-brand-red" />
              
              {/* Clear close button */}
              <button
                id={`close-modal-${product.id}`}
                onClick={() => setIsDetailOpen(false)}
                className="absolute top-4 right-4 p-1.5 bg-stone-100 hover:bg-brand-red hover:text-white rounded-full transition-colors z-20"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
                
                {/* Product Layout Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                  
                  {/* Image Left */}
                  <div className="sm:col-span-5 rounded overflow-hidden shadow-inner border border-stone-200">
                    <img 
                      src={product.imgUrl} 
                      alt={product.name} 
                      className="w-full h-auto object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Context Right */}
                  <div className="sm:col-span-7 space-y-3">
                    <span className="text-[10px] bg-stone-100 text-stone-700 font-mono font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-stone-200">
                      SKU: {product.sku}
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900 leading-tight">
                      {product.name}
                    </h2>
                    <p className="font-sans text-xs text-brand-gold-dark font-semibold tracking-wide italic">
                      {product.tagline}
                    </p>
                    <div className="flex items-baseline space-x-2 pt-1">
                      <span className="font-mono text-xl font-black text-stone-900">{product.price.toLocaleString()} Ks</span>
                      <span className="text-stone-500 font-sans text-xs">/ Bottle ({product.volume})</span>
                    </div>
                  </div>

                </div>

                {/* Benefits Checklists */}
                <div className="space-y-3 bg-stone-50 p-4 rounded border border-stone-100">
                  <h4 className="font-display text-xs uppercase tracking-wider text-brand-red font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-brand-gold text-bold" />
                    Therapeutic Efficacy & Action
                  </h4>
                  <ul className="space-y-2">
                    {product.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-start text-xs text-stone-700 leading-relaxed">
                        <Check className="w-4 h-4 text-brand-green stroke-[3.0] shrink-0 mr-2 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Ingredients Stamps & List */}
                <div className="space-y-3">
                  <h4 className="font-display text-xs uppercase tracking-wider text-brand-red font-bold">
                    Natural Active Botanical Ingredients
                  </h4>
                  <p className="font-sans text-xs text-stone-600 leading-relaxed">
                    Great Wall Traditional Medicine prides itself on utilizing pure materials. Our dual-extracted essences are derived naturally without toxic chemicals.
                  </p>
                  
                  {/* Ingredients badging */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {product.ingredients.map((ing, idx) => (
                      <span key={idx} className="bg-amber-500/10 hover:bg-amber-500/15 border border-brand-gold/35 text-brand-red font-sans text-xs font-medium px-2.5 py-1 rounded">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Disclaimer/Instructions */}
                <div className="pt-4 border-t border-stone-100 flex items-start gap-2.5 text-[11px] text-stone-500 leading-relaxed bg-amber-50/30 p-3.5 rounded border border-brand-gold/10">
                  <ShieldAlert className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="font-sans font-bold text-stone-700 block mb-0.5">Directions of Use & Safety:</span>
                    {product.category === 'external' 
                      ? 'For external application only. Do not spray or rub near open eyes, wounds or mucous membranes. Consult with practitioners if skin hypersensitivity occurs as we use genuine active oils.' 
                      : 'Take orally. Measure precisely adhering to package doses or consult with a traditional health professional. Keep in dry cool settings.'}
                  </div>
                </div>

              </div>

              {/* Modal Footer Trigger */}
              <div className="bg-stone-50 p-4 border-t border-stone-100 flex items-center justify-between">
                <span className="font-sans text-xs text-stone-500 font-medium">Quick Order Action:</span>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setIsDetailOpen(false)}
                    className="px-4 py-2 text-stone-700 hover:text-stone-900 text-xs font-semibold uppercase tracking-wider"
                  >
                    Close
                  </button>
                  <button
                    id={`modal-add-${product.id}`}
                    onClick={(e) => {
                      handleAddAction(e);
                      setIsDetailOpen(false);
                    }}
                    className="bg-brand-green hover:bg-brand-green-dark text-white px-5 py-2.5 rounded text-xs font-semibold uppercase tracking-wider shadow-md transition-all duration-300"
                  >
                    Add to Basket ({product.price.toLocaleString()} Ks)
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
