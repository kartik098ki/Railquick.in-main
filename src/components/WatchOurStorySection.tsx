"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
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
    caption: "Essentials Handed Right at Your Coach Door",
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

  // Smooth scroll carousel to active reel card
  const scrollToReel = useCallback((index: number) => {
    if (containerRef.current) {
      const container = containerRef.current;
      const cards = container.children;
      if (cards[index]) {
        const card = cards[index] as HTMLElement;
        const scrollLeft =
          card.offsetLeft - container.offsetWidth / 2 + card.offsetWidth / 2;
        container.scrollTo({
          left: Math.max(0, scrollLeft),
          behavior: "smooth",
        });
      }
    }
  }, []);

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
      { threshold: 0.25 }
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
      className="pt-8 pb-16 sm:pt-12 sm:pb-20 bg-white relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-7 sm:mb-9 relative z-10 text-center">
        <h2 className="text-[30px] sm:text-5xl lg:text-[54px] font-black tracking-[-0.035em] text-[#09090b] mb-2.5 leading-[1.06]">
          Watch Our{" "}
          <span className="text-[#16a34a] font-serif italic font-bold">
            Story
          </span>
        </h2>
        <p className="text-xs sm:text-base lg:text-[17px] text-slate-600 max-w-xl mx-auto leading-relaxed font-medium">
          <strong className="font-extrabold text-slate-900">Real passenger deliveries</strong>, platform runner drops, and{" "}
          <strong className="font-extrabold text-slate-900">live station journeys</strong> across Indian Railways.
        </p>
      </div>

      {/* Reels Carousel */}
      <div className="relative max-w-6xl mx-auto px-4">
        {/* Left Arrow (Desktop) */}
        <button
          type="button"
          onClick={handlePrevReel}
          className="absolute -left-3 sm:-left-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex w-12 h-12 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-full items-center justify-center text-slate-900 shadow-xl transition-all hover:scale-110 active:scale-95"
          aria-label="Previous reel"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Right Arrow (Desktop) */}
        <button
          type="button"
          onClick={handleNextReel}
          className="absolute -right-3 sm:-right-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex w-12 h-12 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-full items-center justify-center text-slate-900 shadow-xl transition-all hover:scale-110 active:scale-95"
          aria-label="Next reel"
        >
          <ArrowRight className="w-5 h-5" />
        </button>

        {/* Scrolling Track */}
        <div
          ref={containerRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory py-4 sm:py-6 px-4 no-scrollbar scroll-smooth"
          style={{ touchAction: "pan-x pan-y" }}
        >
          {REELS.map((reel, index) => {
            const isActive = index === activeReelIndex;
            const shouldMountVideo = Math.abs(index - activeReelIndex) <= 1;
            return (
              <div
                key={reel.id}
                onClick={() => handleSelectReel(index)}
                className={`flex-shrink-0 w-[265px] sm:w-[315px] aspect-[9/16] snap-center rounded-[26px] sm:rounded-[32px] overflow-hidden relative cursor-pointer transition-all duration-300 bg-slate-950 ${
                  isActive
                    ? "border-[3px] border-slate-900 ring-4 ring-slate-900/15 z-20 shadow-[0_20px_50px_rgba(15,23,42,0.28)] scale-[1.02]"
                    : "border-2 border-slate-200/80 opacity-85 hover:opacity-100 hover:border-slate-300 shadow-lg"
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

                {/* Bottom Caption & Controls on Active Reel */}
                <div className="absolute bottom-3.5 inset-x-3.5 z-30 flex flex-col gap-2">
                  <p className="text-white text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 drop-shadow-xs text-left">
                    {reel.caption}
                  </p>

                  {isActive && (
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                      <span className="text-[10px] font-mono text-white/70">
                        {index + 1} / {REELS.length}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <a
                          href={`https://www.instagram.com/p/${reel.shortcode}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-md transition-all active:scale-90 shrink-0"
                          title="View Reel on Instagram"
                        >
                          <Instagram className="w-3.5 h-3.5 text-pink-300" />
                        </a>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNextReel();
                          }}
                          className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 text-slate-950 flex items-center justify-center shadow-lg transition-all active:scale-90 cursor-pointer shrink-0"
                          aria-label="Next reel"
                          title="Next Video"
                        >
                          <ArrowRight className="w-4 h-4 text-slate-900" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Carousel Dot Indicators */}
        <div className="flex justify-center items-center gap-2 mt-6">
          {REELS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectReel(idx)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === activeReelIndex
                  ? "bg-slate-900 shadow-md w-7"
                  : "bg-slate-300 hover:bg-slate-400 w-2.5"
              }`}
              aria-label={`Go to reel ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
