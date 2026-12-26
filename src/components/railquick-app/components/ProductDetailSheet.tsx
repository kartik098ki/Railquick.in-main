import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Clock, ShieldCheck, PackageCheck, TrainFront, CheckCircle2, Share2 } from 'lucide-react';
import { shareContentNative } from '../lib/supabase';
import type { AppTheme, ProductItem } from '../types';

interface ProductDetailSheetProps {
  product: ProductItem | null;
  quantity: number;
  theme?: AppTheme;
  storeOpen?: boolean;
  isOrderingClosed?: boolean;
  onClose: () => void;
  onAdd: (product: ProductItem) => void;
  onRemove: (productId: string) => void;
}

function getCategoryAssurance(product: ProductItem): {
  storage: string;
  handling: string;
  originNote: string;
} {
  const cat = (product.category_id || '').toLowerCase();
  if (cat.includes('med') || cat.includes('pharma') || cat.includes('health')) {
    return {
      storage: 'Cool & dry pharmacy storage',
      handling: 'Factory-sealed OTC strip',
      originNote: 'Authorized pharmacy partner',
    };
  }
  if (cat.includes('elec') || cat.includes('tech') || cat.includes('cable')) {
    return {
      storage: 'Original sealed box',
      handling: 'Tested prior to packing',
      originNote: 'Genuine brand accessory',
    };
  }
  if (cat.includes('water') || cat.includes('drink') || cat.includes('bev')) {
    return {
      storage: 'Chilled cold-room storage',
      handling: 'Sealed bottle / can',
      originNote: 'Original MRP batch',
    };
  }
  return {
    storage: 'Fresh hygienically stored',
    handling: 'Clean packed bag',
    originNote: 'Original MRP stock',
  };
}

export const ProductDetailSheet: React.FC<ProductDetailSheetProps> = ({
  product,
  quantity,
  theme = 'light',
  storeOpen = true,
  isOrderingClosed = false,
  onClose,
  onAdd,
  onRemove,
}) => {
  if (!product) return null;

  const isLight = theme === 'light';
  const [showFullDetails, setShowFullDetails] = useState(true);
  const [sharedCopied, setSharedCopied] = useState(false);
  const hasDiscount = product.mrp > product.price;
  const savings = hasDiscount ? product.mrp - product.price : 0;
  const pctOff = hasDiscount
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;
  const specs = getCategoryAssurance(product);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end justify-center"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-[430px] overflow-x-clip rounded-t-[28px] max-h-[88dvh] flex flex-col ${
            isLight
              ? 'bg-[#F4F6F8] text-[#0F172A] border-t border-slate-200'
              : 'bg-[#12161E] text-white border-t border-white/10'
          }`}
        >
          {/* Clean Studio Product Image Showcase */}
          <div
            className={`relative h-[238px] shrink-0 flex flex-col justify-between p-4 border-b ${
              isLight
                ? 'bg-white border-slate-100'
                : 'bg-[#181D27] border-white/[0.06]'
            }`}
          >
            <div className="flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                {(product.is_veg ?? true) && (
                  <span className="w-4 h-4 rounded-[4px] border-[1.5px] border-[#0C831F] flex items-center justify-center bg-white shrink-0">
                    <span className="w-2 h-2 rounded-full bg-[#0C831F]" />
                  </span>
                )}
                {pctOff > 0 ? (
                  <span className="bg-[#2563EB] text-white text-[11px] font-black px-2.5 py-0.5 rounded-md shadow-2xs">
                    {pctOff}% OFF
                  </span>
                ) : (
                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-md ${
                      isLight
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {product.brand}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await shareContentNative({
                      title: `${product.name} on RailQuick`,
                      text: `Check out ${product.name} (${product.unit}) for ₹${product.price} on RailQuick — delivered straight to your train seat!`,
                    });
                    setSharedCopied(true);
                    window.setTimeout(() => setSharedCopied(false), 2000);
                  }}
                  aria-label="Share product"
                  className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
                    sharedCopied
                      ? 'bg-[#0C831F] text-white'
                      : isLight
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-black/40 text-white hover:bg-black/60'
                  }`}
                >
                  {sharedCopied ? <CheckCircle2 className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close product details"
                  className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform ${
                    isLight
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-black/40 text-white hover:bg-black/60'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center px-4 overflow-hidden">
              <img
                src={product.image_url}
                alt={product.name}
                className={`max-h-[168px] w-auto object-contain ${
                  isLight ? 'mix-blend-multiply' : 'rounded-2xl drop-shadow-[0_14px_26px_rgba(0,0,0,0.3)]'
                }`}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
              <span>{product.unit}</span>
              <span className="inline-flex items-center gap-1 text-[#0C831F]">
                <Clock className="w-3.5 h-3.5" />
                {product.delivery_eta}
              </span>
            </div>
          </div>

          {/* Scrollable Structured Details */}
          <div className="p-4 overflow-y-auto space-y-3">
            {/* Title + Instant Price Block */}
            <div
              className={`rounded-2xl p-4 border space-y-2.5 ${
                isLight
                  ? 'bg-white border-slate-200/80 shadow-2xs'
                  : 'bg-[#171C26] border-white/[0.07]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0C831F]">
                  {product.brand}
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    isLight ? 'bg-slate-100 text-slate-700' : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {product.unit}
                </span>
              </div>

              <h2 className="text-[18.5px] font-black leading-snug tracking-tight">
                {product.name}
              </h2>

              <div className="flex items-center gap-2 pt-0.5">
                <span className="text-[20px] font-black leading-none">₹{product.price}</span>
                {hasDiscount && (
                  <>
                    <span className="text-xs text-slate-400 line-through font-semibold">
                      MRP ₹{product.mrp}
                    </span>
                    <span className="text-[10.5px] font-black bg-emerald-500/12 text-[#0C831F] px-2 py-0.5 rounded-md">
                      Save ₹{savings}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 3 Quick Highlight Tiles */}
            <div className="grid grid-cols-3 gap-2">
              <div
                className={`rounded-2xl border p-2.5 text-center space-y-1 ${
                  isLight ? 'bg-white border-slate-200/80' : 'bg-[#171C26] border-white/[0.07]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-[#0C831F] mx-auto" />
                <p className="text-[10.5px] font-extrabold leading-tight">Fresh Batch</p>
              </div>
              <div
                className={`rounded-2xl border p-2.5 text-center space-y-1 ${
                  isLight ? 'bg-white border-slate-200/80' : 'bg-[#171C26] border-white/[0.07]'
                }`}
              >
                <PackageCheck className="w-4 h-4 text-[#0C831F] mx-auto" />
                <p className="text-[10.5px] font-extrabold leading-tight">Clean Pack</p>
              </div>
              <div
                className={`rounded-2xl border p-2.5 text-center space-y-1 ${
                  isLight ? 'bg-white border-slate-200/80' : 'bg-[#171C26] border-white/[0.07]'
                }`}
              >
                <TrainFront className="w-4 h-4 text-[#0C831F] mx-auto" />
                <p className="text-[10.5px] font-extrabold leading-tight">At Your Seat</p>
              </div>
            </div>

            {/* Structured Blinkit Product Information Table */}
            <div
              className={`rounded-2xl border overflow-hidden ${
                isLight ? 'bg-white border-slate-200/80' : 'bg-[#171C26] border-white/[0.07]'
              }`}
            >
              <button
                type="button"
                onClick={() => setShowFullDetails((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer"
              >
                <span className="text-[13.5px] font-black tracking-tight">Product Details</span>
                <span className="text-[11px] font-extrabold text-[#0C831F]">
                  {showFullDetails ? 'Hide' : 'View'}
                </span>
              </button>

              {showFullDetails && (
                <div
                  className={`border-t divide-y text-xs ${
                    isLight
                      ? 'border-slate-100 divide-slate-100'
                      : 'border-white/[0.06] divide-white/[0.06]'
                  }`}
                >
                  <div className="px-4 py-2.5 flex justify-between gap-4">
                    <span className="text-slate-400 font-semibold shrink-0">Unit / Size</span>
                    <span className="font-bold text-right">{product.unit}</span>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between gap-4">
                    <span className="text-slate-400 font-semibold shrink-0">Brand</span>
                    <span className="font-bold text-right">{product.brand}</span>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between gap-4">
                    <span className="text-slate-400 font-semibold shrink-0">Storage</span>
                    <span className="font-bold text-right">{specs.storage}</span>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between gap-4">
                    <span className="text-slate-400 font-semibold shrink-0">Packaging</span>
                    <span className="font-bold text-right">{specs.handling}</span>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between gap-4">
                    <span className="text-slate-400 font-semibold shrink-0">Stock Source</span>
                    <span className="font-bold text-right">{specs.originNote}</span>
                  </div>
                  <div className="px-4 py-3 space-y-1">
                    <span className="block text-slate-400 font-semibold">About item</span>
                    <p
                      className={`leading-relaxed font-medium ${
                        isLight ? 'text-slate-700' : 'text-slate-300'
                      }`}
                    >
                      {product.description}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 px-1 text-[11px] font-semibold text-slate-400">
              <ShieldCheck className="w-4 h-4 text-[#0C831F] shrink-0" />
              <span>Fresh packed before your ANVT station halt</span>
            </div>
          </div>

          {/* Sticky Bottom Price + Action Bar */}
          <div
            className={`px-4 py-3.5 border-t flex items-center justify-between gap-4 shrink-0 ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#12161E] border-white/10'
            }`}
          >
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-black">₹{product.price}</span>
                {hasDiscount && (
                  <span className="text-xs text-slate-400 line-through font-semibold">
                    ₹{product.mrp}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-bold text-[#0C831F]">
                {isOrderingClosed
                  ? 'Locked (< 20m to ANVT)'
                  : !storeOpen
                  ? 'Currently unavailable — add to cart now'
                  : `${product.unit} • Ready at ANVT`}
              </span>
            </div>

            {quantity === 0 ? (
              <motion.button
                whileTap={{ scale: 0.96 }}
                disabled={isOrderingClosed}
                onClick={() => onAdd(product)}
                className="px-6 h-12 rounded-2xl bg-[#0C831F] hover:bg-[#0A6F1A] border border-[#075813] border-b-[4px] border-b-[#04390B] text-white font-black text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isOrderingClosed ? 'Portal Locked' : 'Add to cart'}
              </motion.button>
            ) : (
              <div className="flex items-center bg-[#0C831F] text-white rounded-2xl border-b-[4px] border-[#04390B] overflow-hidden h-12">
                <button
                  onClick={() => onRemove(product.id)}
                  className="px-4 h-full hover:bg-black/15 cursor-pointer flex items-center justify-center"
                >
                  <Minus className="w-4 h-4 stroke-[2.8]" />
                </button>
                <span className="px-3 text-base font-black tabular-nums">{quantity}</span>
                <button
                  disabled={isOrderingClosed}
                  onClick={() => onAdd(product)}
                  className="px-4 h-full hover:bg-black/15 cursor-pointer flex items-center justify-center disabled:opacity-50"
                >
                  <Plus className="w-4 h-4 stroke-[2.8]" />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
