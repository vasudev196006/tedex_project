"use client";

import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { HeroLayers } from "./HeroLayers";

export interface LandingHeroProps {
  onContainerRefReady?: (ref: React.RefObject<HTMLDivElement | null>) => void;
  onLoadStateChange?: (isLoaded: boolean) => void;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  isIntroComplete?: boolean;
}

const GLYPHS = [
  { char: "T", cls: "is-ted" },
  { char: "E", cls: "is-ted" },
  { char: "D", cls: "is-ted" },
  { char: "x", cls: "is-x", maskCls: "is-x" },
  { char: "V", cls: "is-vjcet" },
  { char: "J", cls: "is-vjcet" },
  { char: "C", cls: "is-vjcet" },
  { char: "E", cls: "is-vjcet" },
  { char: "T", cls: "is-vjcet" },
] as const;

const TaglineText = () => (
  <p className="ascend-tagline">
    Outgrowing who you were to{" "}
    <span className="text-[#EB0028]">discover</span> who you can{" "}
    <span className="text-[#EB0028]">become.</span>
    <br className="hidden md:inline" />{" "}
    Every version of you is a step towards{" "}
    <span className="text-[#EB0028]">becoming.</span>
  </p>
);

export const LandingHero: React.FC<LandingHeroProps> = ({
  onContainerRefReady,
  onLoadStateChange,
  isIntroComplete = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const ascendRef = useRef<HTMLDivElement>(null);
  const mobileTaglineRef = useRef<HTMLDivElement>(null);

  // Notify parent of container ref ready
  useEffect(() => {
    if (onContainerRefReady && containerRef.current) {
      onContainerRefReady(containerRef);
    }
    if (isIntroComplete) {
      onLoadStateChange?.(true);
    }
  }, [onContainerRefReady, onLoadStateChange, isIntroComplete]);

  // Reveal bottom-left TEDxVJCET & ASCEND theme block cleanly right after hero zoom settles
  useEffect(() => {
    if (!isIntroComplete || !titleRef.current) return;

    const chars = titleRef.current.querySelectorAll<HTMLElement>(".char");
    const fadeTargets = [ascendRef.current, mobileTaglineRef.current].filter(
      (el): el is HTMLDivElement => el !== null
    );

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        if (chars.length) gsap.set(chars, { y: 0, yPercent: 0 });
        if (fadeTargets.length) gsap.set(fadeTargets, { opacity: 1, y: 0 });
        if (bgRef.current) gsap.set(bgRef.current, { scale: 1 });
        return;
      }

      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1 },
          {
            scale: 1.06,
            duration: 1.8,
            ease: "power2.out",
            force3D: true,
          }
        );
      }

      if (chars.length) {
        gsap.fromTo(
          chars,
          { y: 0, yPercent: 115 },
          {
            y: 0,
            yPercent: 0,
            duration: 0.42,
            stagger: 0.018,
            delay: 0.04,
            ease: "expo.out",
            force3D: true,
          }
        );
      }

      if (fadeTargets.length) {
        gsap.fromTo(
          fadeTargets,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            delay: 0.14,
            ease: "power3.out",
            force3D: true,
          }
        );
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [isIntroComplete]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-dvh min-h-[600px] overflow-hidden bg-[#050505] flex items-end justify-start select-none"
    >
      <HeroLayers bgRef={bgRef} />

      {/* ASCEND Theme Title + Decorative Divider (Top-Left on Mobile, Centered Middle on Desktop with Tagline) */}
      <div
        ref={ascendRef}
        className="font-bodoni ascend-block opacity-0 will-change-transform"
      >
        <h2 className="ascend-title">ASCEND</h2>

        {/* Decorative Divider with Tapered Lines & Glowing 4-Point Star */}
        <div className="ascend-divider">
          <svg
            viewBox="0 0 460 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ascendLineL" x1="0" y1="14" x2="206" y2="14" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F2ECE1" stopOpacity="0" />
                <stop offset="35%" stopColor="#F2ECE1" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#F2ECE1" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="ascendLineR" x1="254" y1="14" x2="460" y2="14" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F2ECE1" stopOpacity="0.95" />
                <stop offset="65%" stopColor="#F2ECE1" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#F2ECE1" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="ascendStarGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
                <stop offset="55%" stopColor="#F2ECE1" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#F2ECE1" stopOpacity="0" />
              </radialGradient>
            </defs>

            <line x1="12" y1="14" x2="206" y2="14" stroke="url(#ascendLineL)" strokeWidth="1.2" />
            <circle cx="208" cy="14" r="1.8" fill="#F2ECE1" fillOpacity="0.9" />

            <circle cx="230" cy="14" r="13" fill="url(#ascendStarGlow)" />
            <path
              d="M230 2L232.3 11.7L242 14L232.3 16.3L230 26L227.7 16.3L218 14L227.7 11.7L230 2Z"
              fill="#FFFFFF"
            />

            <circle cx="252" cy="14" r="1.8" fill="#F2ECE1" fillOpacity="0.9" />
            <line x1="254" y1="14" x2="448" y2="14" stroke="url(#ascendLineR)" strokeWidth="1.2" />
          </svg>
        </div>

        {/* Tagline grouped under divider on Desktop */}
        <div className="hidden md:block">
          <TaglineText />
        </div>
      </div>

      {/* Mobile-only Tagline placed cleanly at the bottom */}
      <div
        ref={mobileTaglineRef}
        className="font-bodoni ascend-mobile-tagline opacity-0 will-change-transform"
      >
        <TaglineText />
      </div>

      {/* Masked Hero Title Reveal (Top-Middle on Mobile, Bottom-Left on Desktop) */}
      <div className="hero-title-wrap">
        <h1
          ref={titleRef}
          aria-label="TEDxVJCET"
          className="hero-title"
        >
          {GLYPHS.map((item, index) => (
            <span
              key={`${item.char}-${index}`}
              aria-hidden="true"
              className={`char-mask${"maskCls" in item && item.maskCls ? ` ${item.maskCls}` : ""}`}
            >
              <span className={`char ${item.cls}`}>{item.char}</span>
            </span>
          ))}
        </h1>
      </div>
    </div>
  );
};

export default LandingHero;
