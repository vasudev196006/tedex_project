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
  const maskFillRef = useRef<HTMLDivElement>(null);
  const portalFrameRef = useRef<HTMLDivElement>(null);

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

    // Steady small card scale where TEDxVJCET morphs directly into herobg before zooming to 1.0
    const bgSmallScale = isMobile ? 0.48 : isTablet ? 0.34 : 0.3;
    const lockupMatchScale = isMobile ? 0.68 : isTablet ? 0.76 : 0.78;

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
        scale: bgSmallScale,
        opacity: 0,
        transformOrigin: "center center",
        force3D: true,
      });
      gsap.set(maskFillRef.current, {
        opacity: 0,
        scale: 0.15,
        transformOrigin: "center center",
        force3D: true,
      });
      gsap.set(portalFrameRef.current, { opacity: 0 });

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
        // Hold TEDxVJCET cleanly for a moment; pause only if herobg is still downloading
        .add(() => {
          if (!assetsReady) {
            waitingToResume = true;
            tl.pause();
          }
        }, 1.88)
        // Stage 3A: True Letter-to-Image Morph — herobg fills inside TEDxVJCET letters & expands to card
        .to(
          portalRef.current,
          {
            opacity: 1,
            duration: 0.16,
            ease: "power1.out",
          },
          1.88
        )
        .to(
          lockupRef.current,
          {
            scale: lockupMatchScale,
            opacity: 0,
            duration: 0.28,
            ease: "power2.inOut",
          },
          1.88
        )
        .to(
          maskFillRef.current,
          {
            opacity: 1,
            scale: 1,
            duration: 0.44,
            ease: "expo.inOut",
          },
          1.98
        )
        .to(
          portalFrameRef.current,
          {
            opacity: 1,
            duration: 0.25,
            ease: "power2.out",
          },
          2.14
        )
        // Stage 3B: Small herobg holds clearly in the center for a moment (2.42s -> 2.74s)
        // Stage 3C: Smooth GPU zoom into the complete hero section
        .to(
          portalRef.current,
          {
            scale: 1,
            duration: 0.82,
            ease: "power4.inOut",
          },
          2.74
        )
        .to(
          portalFrameRef.current,
          {
            opacity: 0,
            duration: 0.26,
            ease: "power2.out",
          },
          2.76
        )
        // Stage 4: Pixel-identical handoff to interactive LandingHero
        .add(() => {
          onCompleteRef.current?.();
          setIsDone(true);
        }, 3.56);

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
      {/* Portal Unit: masks herobg inside TEDxVJCET letters first, expands to full small card, then zooms to 100% */}
      <div
        ref={portalRef}
        className="fixed inset-0 w-screen h-dvh min-h-[600px] overflow-hidden bg-black isolate flex items-center justify-center opacity-0 z-10 will-change-transform"
      >
        {/* Multiply Mask Layer: White TEDxVJCET shapes reveal herobg inside letters, then white fill opens to full frame */}
        <div className="pointer-events-none absolute inset-0 bg-black flex items-center justify-center z-0">
          {/* Expanding white fill morphs letter shapes into the complete small herobg rectangle */}
          <div
            ref={maskFillRef}
            className="absolute inset-0 bg-white opacity-0 will-change-transform"
          />

          {/* Pure white TEDxVJCET mask matching lockup alignment */}
          <div
            className="relative flex items-baseline justify-center whitespace-nowrap select-none"
            style={{
              fontFamily:
                "var(--font-inter), 'Inter', 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            <span className="inline-block font-extrabold text-white tracking-[-0.03em] leading-[1.05] text-[64px] sm:text-[152px] lg:text-[248px] mr-[3px] sm:mr-[6px]">
              TED
            </span>
            <span className="relative inline-flex items-center justify-center w-[40px] h-[36px] sm:w-[98px] sm:h-[88px] lg:w-[160px] lg:h-[144px] mx-[2px] sm:mx-[4px] -translate-y-[10px] sm:-translate-y-[24px] lg:-translate-y-[40px]">
              <Image
                src={`${BASE_PATH}/tedex%20logo%20try.svg`}
                alt=""
                width={715}
                height={643}
                priority
                unoptimized
                className="w-full h-full object-contain brightness-0 invert pointer-events-none select-none"
              />
            </span>
            <span className="inline-block font-normal text-white tracking-[-0.03em] leading-[1.05] text-[64px] sm:text-[152px] lg:text-[248px] ml-[4px] sm:ml-[8px]">
              VJCET
            </span>
          </div>
        </div>

        {/* Hero Background multiplied over the mask: renders inside TEDxVJCET letters -> full frame */}
        <div className="absolute inset-0 mix-blend-multiply z-10">
          <HeroLayers />
        </div>

        {/* Subtle hairline frame visible while small, fades out as zoom begins */}
        <div
          ref={portalFrameRef}
          className="pointer-events-none absolute inset-0 border-[3px] border-white/20 opacity-0 z-30 will-change-opacity"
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
