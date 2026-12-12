"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { HeroLayers } from "@/app/components/sections/HeroLayers";

export interface LoadingScreenProps {
  onComplete?: () => void;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const HERO_ASSETS = [
  `${BASE_PATH}/tedex%20logo%20try.svg`,
  `${BASE_PATH}/herobg.webp`,
];

function preloadAssets(urls: string[], timeoutMs = 1800): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();

  const loaders = urls.map(
    (src) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().catch(() => undefined).finally(resolve);
          } else {
            resolve();
          }
        };
        img.onerror = () => resolve();
        img.src = src;
        if (img.complete) {
          resolve();
        }
      })
  );

  const timeout = new Promise<void>((resolve) => {
    window.setTimeout(resolve, timeoutMs);
  });

  return Promise.race([Promise.all(loaders).then(() => undefined), timeout]);
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [isDone, setIsDone] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const xBoxRef = useRef<HTMLDivElement>(null);
  const xFillRef = useRef<HTMLDivElement>(null);
  const tedRef = useRef<HTMLDivElement>(null);
  const vjcetRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const portalFrameRef = useRef<HTMLDivElement>(null);
  const portalAuraRef = useRef<HTMLDivElement>(null);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      gsap.set(overlayRef.current, { autoAlpha: 0 });
      const rafId = window.requestAnimationFrame(() => {
        onCompleteRef.current?.();
        setIsDone(true);
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    let cancelled = false;
    let assetsReady = false;
    let waitingToResume = false;

    const vw = window.innerWidth;
    const isMobile = vw < 640;
    const isTablet = vw >= 640 && vw < 1024;

    // Solo X size during initial bottom-to-top load
    const xSoloW = isMobile ? 96 : isTablet ? 132 : 160;
    const xSoloH = Math.round(xSoloW * (1929 / 2145));

    // Settled superscript 'x' size matching TED (44 / 68 / 96px) so lockup reads TEDxVJCET
    const xSettledW = isMobile ? 28 : isTablet ? 44 : 62;
    const xSettledH = Math.round(xSettledW * (1929 / 2145));
    const xSettledY = isMobile ? -7 : isTablet ? -11 : -16;

    // Small initial herobg scale before holding briefly & zooming to 1.0
    const bgSmallStart = isMobile ? 0.34 : isTablet ? 0.26 : 0.21;
    const bgSmallShow = isMobile ? 0.38 : isTablet ? 0.3 : 0.25;
    const bgSmallHoldEnd = isMobile ? 0.4 : isTablet ? 0.32 : 0.27;

    const ctx = gsap.context(() => {
      gsap.set(xBoxRef.current, { width: xSoloW, height: xSoloH, y: 0 });
      gsap.set(xFillRef.current, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(tedRef.current, {
        opacity: 0,
        x: isMobile ? 24 : 44,
        clipPath: "inset(0% 0% 0% 100%)",
      });
      gsap.set(vjcetRef.current, {
        opacity: 0,
        x: isMobile ? -24 : -44,
        clipPath: "inset(0% 100% 0% 0%)",
      });
      gsap.set(lockupRef.current, {
        scale: 1,
        opacity: 1,
        transformOrigin: "center center",
        force3D: true,
      });
      gsap.set(portalRef.current, {
        scale: bgSmallStart,
        opacity: 0,
        transformOrigin: "center center",
        force3D: true,
      });
      gsap.set(portalFrameRef.current, { opacity: 1 });
      gsap.set(portalAuraRef.current, { opacity: 0, scale: 0.7, force3D: true });

      const tl = gsap.timeline();

      // Stage 1: Untouched weird X bottom-to-top GSAP reveal on black
      tl.to(
        xFillRef.current,
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.95,
          ease: "power3.out",
        },
        0
      )
        // Stage 2: Untouched TED (left) & VJCET (right) slide out around superscript 'x' -> TEDxVJCET
        .to(
          xBoxRef.current,
          {
            width: xSettledW,
            height: xSettledH,
            y: xSettledY,
            duration: 0.58,
            ease: "expo.out",
          },
          0.9
        )
        .to(
          tedRef.current,
          {
            opacity: 1,
            x: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.58,
            ease: "expo.out",
          },
          0.92
        )
        .to(
          vjcetRef.current,
          {
            opacity: 1,
            x: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.58,
            ease: "expo.out",
          },
          0.92
        )
        // Hold TEDxVJCET cleanly for a moment; pause only if hero image is still downloading
        .add(() => {
          if (!assetsReady) {
            waitingToResume = true;
            tl.pause();
          }
        }, 1.9)
        // Stage 3A: Direct cross-morph — small herobg appears BEFORE TEDxVJCET fades as text shrinks into it
        .to(
          portalRef.current,
          {
            opacity: 1,
            duration: 0.22,
            ease: "power2.out",
          },
          1.9
        )
        .to(
          portalRef.current,
          {
            scale: bgSmallShow,
            duration: 0.4,
            ease: "power3.out",
          },
          1.9
        )
        .to(
          portalAuraRef.current,
          {
            opacity: 0.75,
            scale: 1,
            duration: 0.36,
            ease: "power2.out",
          },
          1.92
        )
        .to(
          tedRef.current,
          {
            x: isMobile ? 22 : 42,
            duration: 0.36,
            ease: "power3.inOut",
          },
          1.92
        )
        .to(
          vjcetRef.current,
          {
            x: isMobile ? -30 : -58,
            duration: 0.36,
            ease: "power3.inOut",
          },
          1.92
        )
        .to(
          lockupRef.current,
          {
            scale: 0.42,
            duration: 0.38,
            ease: "power3.inOut",
          },
          1.92
        )
        .to(
          lockupRef.current,
          {
            opacity: 0,
            duration: 0.24,
            ease: "power2.in",
          },
          2.04
        )
        // Stage 3B: Small herobg holds clearly in the center for a moment
        .to(
          portalRef.current,
          {
            scale: bgSmallHoldEnd,
            duration: 0.46,
            ease: "sine.inOut",
          },
          2.3
        )
        // Stage 3C: Smooth GPU zoom from small herobg into the complete hero section
        .to(
          portalRef.current,
          {
            scale: 1,
            duration: 0.82,
            ease: "expo.inOut",
          },
          2.76
        )
        .to(
          [portalFrameRef.current, portalAuraRef.current],
          {
            opacity: 0,
            duration: 0.32,
            ease: "power2.out",
          },
          2.78
        )
        // Stage 4: Pixel-identical handoff to interactive LandingHero
        .add(() => {
          onCompleteRef.current?.();
          setIsDone(true);
        }, 3.58);

      preloadAssets(HERO_ASSETS).then(() => {
        if (cancelled) return;
        assetsReady = true;
        if (waitingToResume) {
          waitingToResume = false;
          tl.resume();
        }
      });
    }, overlayRef);

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  if (isDone) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[60] bg-[#050505] overflow-hidden select-none touch-none overscroll-none flex items-center justify-center"
    >
      {/* Ambient crimson glow behind the small framed herobg */}
      <div
        ref={portalAuraRef}
        className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[160px] sm:w-[380px] sm:h-[240px] md:w-[460px] md:h-[280px] rounded-full blur-3xl bg-[radial-gradient(ellipse_at_center,rgba(235,0,40,0.45)_0%,rgba(235,0,40,0.12)_55%,transparent_80%)] opacity-0 z-5 will-change-transform"
      />

      {/* Pure GPU-scaled Hero Unit: starts small inside TEDxVJCET morph, shows briefly, then zooms to 100% */}
      <div
        ref={portalRef}
        className="fixed inset-0 w-screen h-dvh min-h-[600px] overflow-hidden bg-[#050505] flex items-center justify-center opacity-0 z-10 will-change-transform"
      >
        <HeroLayers />
        {/* Hairline frame visible while small (scaled by ~0.25 -> ~1px), fades out before zoom completes */}
        <div
          ref={portalFrameRef}
          className="pointer-events-none absolute inset-0 border-[4px] border-white/20 z-30 will-change-opacity"
        />
      </div>

      {/* Centered TEDxVJCET Lockup (Inter 800/400 + tedex logo try.svg as superscript x) */}
      <div
        ref={lockupRef}
        className="relative z-20 w-screen grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline will-change-transform"
      >
        {/* Left Wing: TED */}
        <div className="min-w-0 flex justify-end items-baseline">
          <div ref={tedRef} className="shrink-0 opacity-0 will-change-transform">
            <span
              style={{
                fontFamily:
                  "var(--font-inter), 'Inter', 'Helvetica Neue', Arial, sans-serif",
              }}
              className="inline-block font-extrabold text-[#EB0028] tracking-[-0.03em] leading-[1.05] text-[44px] sm:text-[68px] lg:text-[96px] mr-[2px] sm:mr-[3px]"
            >
              TED
            </span>
          </div>
        </div>

        {/* Center X SVG */}
        <div
          ref={xBoxRef}
          className="relative flex items-center justify-center w-[96px] h-[86px] sm:w-[132px] sm:h-[119px] lg:w-[160px] lg:h-[144px] mx-[1px] sm:mx-[2px] will-change-transform"
        >
          <div
            ref={xFillRef}
            style={{ clipPath: "inset(100% 0% 0% 0%)" }}
            className="w-full h-full flex items-center justify-center will-change-[clip-path]"
          >
            <Image
              src={`${BASE_PATH}/tedex%20logo%20try.svg`}
              alt="TEDx Loading"
              width={715}
              height={643}
              priority
              unoptimized
              className="w-full h-full object-contain pointer-events-none select-none"
            />
          </div>
        </div>

        {/* Right Wing: VJCET */}
        <div className="min-w-0 flex justify-start items-baseline">
          <div ref={vjcetRef} className="shrink-0 opacity-0 will-change-transform">
            <span
              style={{
                fontFamily:
                  "var(--font-inter), 'Inter', 'Helvetica Neue', Arial, sans-serif",
              }}
              className="inline-block font-normal text-white tracking-[-0.03em] leading-[1.05] text-[44px] sm:text-[68px] lg:text-[96px] ml-[3px] sm:ml-[5px]"
            >
              VJCET
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
