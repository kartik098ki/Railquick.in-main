"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Instagram,
  Volume2,
  VolumeX,
  ExternalLink,
  Play,
} from "lucide-react";

interface ReelItem {
  id: number;
  shortcode: string;
  videoSrc: string;
  posterSrc: string;
  caption: string;
}

const REELS: ReelItem[] = [
  {
    id: 1,
    shortcode: "DghIA5zhLwm",
    videoSrc: "/reels/DghIA5zhLwm.mp4",
    posterSrc: "/reels/posters/DghIA5zhLwm.jpg",
    caption: "Live From the Platform • RailQuick Seat Delivery",
  },
  {
    id: 2,
    shortcode: "DfoZ7EuirUE",
    videoSrc: "/reels/DfoZ7EuirUE.mp4",
    posterSrc: "/reels/posters/DfoZ7EuirUE.jpg",
    caption: "Water, Chargers & Essentials Delivered Straight to Seat",
  },
  {
    id: 3,
    shortcode: "Dfl9eXXup96",
    videoSrc: "/reels/Dfl9eXXup96.mp4",
    posterSrc: "/reels/posters/Dfl9eXXup96.jpg",
    caption: "Inside ANVT Station Operations • Zero Platform Rush",
  },
  {
    id: 4,
    shortcode: "De6qIuOiW2O",
    videoSrc: "/reels/De6qIuOiW2O.mp4",
    posterSrc: "/reels/posters/De6qIuOiW2O.jpg",
    caption: "1 Year of Building RailQuick • Making Train Journeys Better",
  },
  {
    id: 5,
    shortcode: "Dd_XK35iJ7p",
    videoSrc: "/reels/Dd_XK35iJ7p.mp4",
    posterSrc: "/reels/posters/Dd_XK35iJ7p.jpg",
    caption: "On-Seat Train Delivery Experience",
  },
  {
    id: 6,
    shortcode: "Dd4Dk1dCNk8",
    videoSrc: "/reels/Dd4Dk1dCNk8.mp4",
    posterSrc: "/reels/posters/Dd4Dk1dCNk8.jpg",
    caption: "Live Station Halt Delivery in 2 Minutes",
  },
  {
    id: 7,
    shortcode: "Ddf39K9mBeU",
    videoSrc: "/reels/Ddf39K9mBeU.mp4",
    posterSrc: "/reels/posters/Ddf39K9mBeU.jpg",
    caption: "100% Printed MRP Essentials at Your Berth",
  },
  {
    id: 8,
    shortcode: "DdBSEesq5u_",
    videoSrc: "/reels/DdBSEesq5u_.mp4",
    posterSrc: "/reels/posters/DdBSEesq5u_.jpg",
    caption: "Real Passenger Smiles Across Indian Railways",
  },
  {
    id: 9,
    shortcode: "DbQrnvXiHwg",
    videoSrc: "/reels/DbQrnvXiHwg.mp4",
    posterSrc: "/reels/posters/DbQrnvXiHwg.jpg",
    caption: "Behind the Scenes: RailQuick Runners",
  },
  {
    id: 10,
    shortcode: "Da2edDWCq3_",
    videoSrc: "/reels/Da2edDWCq3_.mp4",
    posterSrc: "/reels/posters/Da2edDWCq3_.jpg",
    caption: "Fast Coach Handoff During Station Halt",
  },
  {
    id: 11,
    shortcode: "DaI7oi8CGq5",
    videoSrc: "/reels/DaI7oi8CGq5.mp4",
    posterSrc: "/reels/posters/DaI7oi8CGq5.jpg",
    caption: "Verified Travel Essentials Delivered Live",
  },
  {
    id: 12,
    shortcode: "DZ-p8WzC4I3",
    videoSrc: "/reels/DZ-p8WzC4I3.mp4",
    posterSrc: "/reels/posters/DZ-p8WzC4I3.jpg",
    caption: "Solving Train Travel Needs in Real Time",
  },
  {
    id: 13,
    shortcode: "DZ2DnOsiAAQ",
    videoSrc: "/reels/DZ2DnOsiAAQ.mp4",
    posterSrc: "/reels/posters/DZ2DnOsiAAQ.jpg",
    caption: "Direct Berth Delivery at New Delhi Station",
  },
  {
    id: 14,
    shortcode: "DZsQDrzi_Xq",
    videoSrc: "/reels/DZsQDrzi_Xq.mp4",
    posterSrc: "/reels/posters/DZsQDrzi_Xq.jpg",
    caption: "Zero Platform Rush — Delivered to Seat",
  },
  {
    id: 15,
    shortcode: "DZKSVyJiORs",
    videoSrc: "/reels/DZKSVyJiORs.mp4",
    posterSrc: "/reels/posters/DZKSVyJiORs.jpg",
    caption: "Top 60 Startups Recognition at Delhi Yuva Festival",
  },
  {
    id: 16,
    shortcode: "DZHX9mNiPjD",
    videoSrc: "/reels/DZHX9mNiPjD.mp4",
    posterSrc: "/reels/posters/DZHX9mNiPjD.jpg",
    caption: "Chargers, Snacks & OTC Medicine at Your Berth",
  },
  {
    id: 17,
    shortcode: "DSdBNYVjlBc",
    videoSrc: "/reels/DSdBNYVjlBc.mp4",
    posterSrc: "/reels/posters/DSdBNYVjlBc.jpg",
    caption: "Day 2 – Test Phase 1 • Passenger Feedback on Ground",
  },
  {
    id: 18,
    shortcode: "DSaYD3yjjcP",
    videoSrc: "/reels/DSaYD3yjjcP.mp4",
    posterSrc: "/reels/posters/DSaYD3yjjcP.jpg",
    caption: "Day 1 at Hazrat Nizamuddin • Building on Platform",
  },
];

export default function WatchOurStorySection() {
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [isSectionInView, setIsSectionInView] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [reelProgress, setReelProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const programmaticScrollUntilRef = useRef<number>(0);

  // Smooth scroll carousel to active reel card
  const scrollToReel = useCallback((index: number) => {
    if (containerRef.current) {
      const container = containerRef.current;
      const cards = container.children;
      if (cards[index]) {
        const card = cards[index] as HTMLElement;
        const scrollLeft =
          card.offsetLeft - container.offsetWidth / 2 + card.offsetWidth / 2;
        programmaticScrollUntilRef.current = Date.now() + 550;
        container.scrollTo({
          left: Math.max(0, scrollLeft),
          behavior: "smooth",
        });
      }
    }
  }, []);

  // Sync active reel dynamically as user swipes or scrolls horizontally ("circle home-screen" feel)
  const handleCarouselScroll = useCallback(() => {
    if (Date.now() < programmaticScrollUntilRef.current) return;
    const container = containerRef.current;
    if (!container) return;

    const containerCenter = container.scrollLeft + container.offsetWidth / 2;
    let closestIdx = activeReelIndex;
    let minDistance = Infinity;

    for (let i = 0; i < container.children.length; i++) {
      const card = container.children[i] as HTMLElement;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardCenter - containerCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = i;
      }
    }

    if (closestIdx !== activeReelIndex) {
      setReelProgress(0);
      setActiveReelIndex(closestIdx);
    }
  }, [activeReelIndex]);

  const handleNextReel = useCallback(() => {
    setReelProgress(0);
    setActiveReelIndex((prev) => {
      const next = (prev + 1) % REELS.length;
      scrollToReel(next);
      return next;
    });
  }, [scrollToReel]);

  const handlePrevReel = useCallback(() => {
    setReelProgress(0);
    setActiveReelIndex((prev) => {
      const next = prev === 0 ? REELS.length - 1 : prev - 1;
      scrollToReel(next);
      return next;
    });
  }, [scrollToReel]);

  const handleSelectReel = (index: number) => {
    if (index === activeReelIndex) {
      // Toggle play/pause if clicking active reel
      const vid = videoRefs.current[index];
      if (vid) {
        if (vid.paused) {
          vid.play().catch(() => {});
          setIsPlaying(true);
        } else {
          vid.pause();
          setIsPlaying(false);
        }
      }
      return;
    }
    setReelProgress(0);
    setActiveReelIndex(index);
    scrollToReel(index);
  };

  // Detect when user scrolls into the Instagram Video section
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSectionInView(entry.isIntersecting);
      },
      { threshold: 0.05, rootMargin: "220px 0px" }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Automatically play the active video when section is in view, pause all others
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === activeReelIndex && isSectionInView) {
        vid.muted = isMuted;
        vid.defaultMuted = isMuted;
        vid.volume = isMuted ? 0 : 1.0;
        vid.currentTime = 0;
        const playPromise = vid.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
            })
            .catch(() => {
              // Browser requires muted autoplay if unmuted play was blocked on initial load
              vid.muted = true;
              vid.defaultMuted = true;
              setIsMuted(true);
              vid.play().catch(() => {});
              setIsPlaying(true);
            });
        }
      } else {
        vid.pause();
      }
    });
  }, [activeReelIndex, isSectionInView]);

  // Keep active video DOM element synchronized with mute state
  useEffect(() => {
    const activeVid = videoRefs.current[activeReelIndex];
    if (activeVid) {
      activeVid.muted = isMuted;
      activeVid.defaultMuted = isMuted;
      activeVid.volume = isMuted ? 0 : 1.0;
    }
  }, [isMuted, activeReelIndex]);

  // Immediately toggle real audio/voice when user clicks Mute/Unmute button
  const handleToggleMute = (e?: React.SyntheticEvent) => {
    if (e && typeof e.stopPropagation === "function") {
      e.stopPropagation();
    }
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    const activeVid = videoRefs.current[activeReelIndex];
    if (activeVid) {
      activeVid.muted = nextMuted;
      activeVid.defaultMuted = nextMuted;
      activeVid.volume = nextMuted ? 0 : 1.0;
      if (activeVid.paused) {
        activeVid.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  };

  return (
    <section
      ref={sectionRef}
      id="watch-our-story"
      className="pt-6 pb-6 sm:pt-9 sm:pb-8 bg-white relative overflow-hidden"
    >
      {/* Compact Section Spacing So Heading, Raised Active Card & Watch Next Stay Together */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.25 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 mb-2 sm:mb-4 relative z-10 text-center"
      >
        <h2 className="text-[30px] sm:text-5xl lg:text-[54px] font-black tracking-[-0.035em] text-[#09090b] mb-2 leading-[1.06]">
          Watch Our{" "}
          <span className="text-[#16a34a] font-serif italic font-bold">
            Story
          </span>
        </h2>
        <p className="text-xs sm:text-base lg:text-[17px] text-slate-600 max-w-xl mx-auto leading-relaxed font-medium">
          <strong className="font-extrabold text-slate-900">Real passenger deliveries</strong>, platform runner drops, and{" "}
          <strong className="font-extrabold text-slate-900">live station journeys</strong> across Indian Railways.
        </p>
      </motion.div>

      {/* Reels Carousel */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.25, delay: 0.03 }}
        className="relative max-w-6xl mx-auto px-4"
      >
        {/* Left Arrow (Desktop) */}
        <button
          type="button"
          onClick={handlePrevReel}
          className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex w-11 h-11 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-full items-center justify-center text-slate-900 shadow-lg transition-all hover:scale-110 active:scale-95"
          aria-label="Previous reel"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Right Arrow (Desktop) */}
        <button
          type="button"
          onClick={handleNextReel}
          className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex w-11 h-11 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-full items-center justify-center text-slate-900 shadow-lg transition-all hover:scale-110 active:scale-95"
          aria-label="Next reel"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        {/* Scrolling Track — Active Card Distinctly Elevated Higher, Resting Videos Clearly Lower, Straight Upright */}
        <div
          ref={containerRef}
          onScroll={handleCarouselScroll}
          className="flex items-center gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory pt-6 pb-4 sm:pt-7 sm:pb-5 px-5 sm:px-8 no-scrollbar scroll-smooth"
          style={{ touchAction: "pan-x pan-y" }}
        >
          {REELS.map((reel, index) => {
            const isActive = index === activeReelIndex;
            const distance = index - activeReelIndex;
            const absDist = Math.abs(distance);
            const targetY = isActive ? -16 : 16;
            const targetScale = isActive ? 1.03 : 0.94;
            const targetOpacity = isActive ? 1 : 0.88;
            const shouldMountVideo = absDist <= 1;
            return (
              <motion.div
                key={reel.id}
                onClick={() => handleSelectReel(index)}
                animate={{
                  y: targetY,
                  scale: targetScale,
                  rotate: 0,
                  opacity: targetOpacity,
                }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 25,
                  mass: 0.85,
                }}
                className={`flex-shrink-0 w-[246px] sm:w-[274px] aspect-[9/16] snap-center rounded-[24px] sm:rounded-[28px] overflow-hidden relative cursor-pointer bg-white ${
                  isActive
                    ? "border-[2.5px] border-[#16a34a] ring-4 ring-emerald-500/12 z-20 shadow-[0_14px_30px_rgba(22,163,74,0.14)]"
                    : "border border-slate-200/90 hover:border-emerald-300 shadow-[0_8px_20px_rgba(15,23,42,0.08)] z-10"
                }`}
              >
                {/* Instant Lightweight Poster Image Underneath So Low-Network Mobile Devices Never See Black Boxes */}
                <img
                  src={reel.posterSrc}
                  alt={reel.caption}
                  loading={index <= 4 ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Stream Video ONLY for Active + Adjacent Card to Save Bandwidth on Slow Networks */}
                {shouldMountVideo && (
                  <video
                    ref={(el) => {
                      videoRefs.current[index] = el;
                    }}
                    src={reel.videoSrc}
                    poster={reel.posterSrc}
                    playsInline
                    muted={isActive ? isMuted : true}
                    preload={isActive ? "auto" : "metadata"}
                    onWaiting={() => {
                      if (isActive) setIsBuffering(true);
                    }}
                    onCanPlay={() => {
                      if (isActive) setIsBuffering(false);
                    }}
                    onPlaying={() => {
                      if (isActive) setIsBuffering(false);
                    }}
                    onTimeUpdate={(e) => {
                      if (isActive) {
                        const vid = e.currentTarget;
                        if (vid.duration > 0) {
                          setReelProgress(
                            Math.min(100, (vid.currentTime / vid.duration) * 100)
                          );
                        }
                      }
                    }}
                    onEnded={() => {
                      if (isActive) {
                        handleNextReel();
                      }
                    }}
                    className="relative z-10 w-full h-full object-cover"
                  />
                )}

                {isActive && isBuffering && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                    <span className="w-9 h-9 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  </div>
                )}

                {/* Subtle top & bottom gradient overlays for UI legibility */}
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/65 via-black/25 to-transparent pointer-events-none z-10" />
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none z-10" />

                {/* Top Bar: Clean @railquick profile badge + Attached Circular Mute Toggle */}
                <div className="absolute top-3.5 inset-x-3.5 z-30 flex items-center justify-between gap-2">
                  <a
                    href="https://www.instagram.com/railquick/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold transition-all"
                  >
                    <span className="w-4 h-4 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 flex items-center justify-center">
                      <Instagram className="w-2.5 h-2.5 text-white" />
                    </span>
                    <span>@railquick</span>
                  </a>

                  {/* Circular Floating Mute / Unmute Button: ONLY visible on the active video */}
                  {isActive && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleMute(e);
                      }}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center backdrop-blur-md border shadow-xl transition-all cursor-pointer active:scale-90 ${
                        !isMuted
                          ? "bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.45)]"
                          : "bg-black/60 hover:bg-black/80 text-white border-white/25"
                      }`}
                      aria-label={isMuted ? "Unmute video" : "Mute video"}
                      title={isMuted ? "Unmute Audio" : "Mute Audio"}
                    >
                      {!isMuted ? (
                        <Volume2 className="w-4 h-4 text-white animate-pulse" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-rose-400" />
                      )}
                    </button>
                  )}
                </div>

                {/* Play overlay icon on inactive cards or when paused */}
                {(!isActive || !isPlaying) && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                    <div className="w-14 h-14 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shadow-2xl">
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    </div>
                  </div>
                )}

                {/* Bottom Caption & Controls on Active Reel (NO 1/11 Numbering!) */}
                <div className="absolute bottom-3.5 inset-x-3.5 z-30 flex flex-col gap-2">
                  <p className="text-white text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 drop-shadow-xs text-left">
                    {reel.caption}
                  </p>

                  {isActive && (
                    <>
                      <div className="w-full h-[2.5px] rounded-full bg-white/25 overflow-hidden">
                        <div
                          className="h-full bg-[#4ade80] rounded-full transition-[width] duration-150"
                          style={{ width: `${Math.max(4, reelProgress)}%` }}
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-0.5">
                        <a
                          href={`https://www.instagram.com/p/${reel.shortcode}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white text-[10.5px] font-bold transition-all"
                          title="Watch on Instagram"
                        >
                          <Instagram className="w-3 h-3 text-pink-300" />
                          <span>Watch Reel</span>
                        </a>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })}

          {/* Final Carousel Card: Watch More Stories -> Opens @railquick Instagram */}
          <motion.a
            href="https://www.instagram.com/railquick/"
            target="_blank"
            rel="noopener noreferrer"
            animate={{ y: 16, scale: 0.94, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 25 }}
            className="flex-shrink-0 w-[224px] sm:w-[250px] aspect-[9/16] snap-center rounded-[24px] sm:rounded-[28px] overflow-hidden relative bg-gradient-to-br from-[#0e1b13] via-[#13291b] to-[#166534] border-2 border-emerald-500/35 shadow-xl flex flex-col items-center justify-center p-5 text-center text-white group z-10"
          >
            <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 flex items-center justify-center shadow-lg mb-4 group-hover:scale-105 transition-transform">
              <Instagram className="w-6.5 h-6.5 text-white" />
            </div>
            <span className="text-[10.5px] font-black uppercase tracking-[0.18em] text-[#86efac] mb-2">
              @railquick
            </span>
            <h3 className="text-lg sm:text-xl font-black tracking-tight leading-snug mb-2">
              Watch More Stories
            </h3>
            <p className="text-xs text-emerald-100/80 font-medium mb-5 max-w-[180px]">
              See all platform drops, passenger reviews &amp; daily updates on Instagram.
            </p>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-[#091a11] font-black text-xs shadow-lg group-hover:bg-emerald-50 transition-colors">
              <span>Open Instagram</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#16a34a] group-hover:translate-x-0.5 transition-transform" />
            </span>
          </motion.a>
        </div>

        {/* Homepage-Theme Mechanical Keycap Watch Next Button Spaced Cleanly Below */}
        <div className="flex items-center justify-center mt-3.5 sm:mt-4 pb-2 relative z-20">
          <button
            type="button"
            onClick={handleNextReel}
            className="inline-flex items-center gap-2.5 pl-2.5 pr-5 py-2 rounded-full bg-white hover:bg-[#f0fdf4] text-[#09090b] border-[1.5px] border-[#16a34a] border-b-[4px] border-b-[#15803d] active:border-b-[1.5px] active:translate-y-[2.5px] shadow-[0_8px_18px_rgba(22,163,74,0.16)] text-xs sm:text-sm font-black tracking-tight transition-all duration-100 cursor-pointer select-none"
          >
            <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#16a34a] text-white flex items-center justify-center shadow-2xs shrink-0">
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.8]" />
            </span>
            <span>Watch Next</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
