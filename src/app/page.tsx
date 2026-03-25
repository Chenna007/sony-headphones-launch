"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion, useScroll } from "framer-motion";

// Constants
const TOTAL_FRAMES = 183;
const SCROLL_HEIGHT = 400;

// Generate frame URLs
const getFrameUrl = (index: number) => `/images/ezgif-frame-${String(index).padStart(3, "0")}.jpg`;

// Navigation Component
function Navbar({ scrollY }: { scrollY: number }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(scrollY > 50);
  }, [scrollY]);

  const navItems = ["Overview", "Technology", "Noise Cancelling", "Specs", "Buy"];

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{
        opacity: isVisible ? 1 : 0,
        y: isVisible ? 0 : -20
      }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-4 sm:px-6 md:px-12 glass border-b border-white/[0.03] ${isVisible ? "pointer-events-auto" : "pointer-events-none"}`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <span className="text-[15px] font-medium tracking-tight text-white/90">
          WH‑1000XM6
        </span>
      </div>

      {/* Center Nav Links - Hidden on mobile */}
      <div className="hidden md:flex items-center gap-8">
        {navItems.map((item) => (
          <button
            key={item}
            className="text-[13px] text-white/60 hover:text-white/90 transition-colors duration-200 relative group"
          >
            {item}
            <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-gradient-to-r from-[#0050ff] to-[#00d6ff] group-hover:w-full transition-all duration-300" />
          </button>
        ))}
      </div>

      {/* CTA Button */}
      <div className="flex items-center">
        <button className="relative px-4 py-1.5 text-[12px] font-medium text-white rounded-full overflow-hidden group gradient-border">
          <span className="relative z-10">Experience WH‑1000XM6</span>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0050ff]/20 to-[#00d6ff]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </button>
      </div>
    </motion.nav>
  );
}

// Image Sequence Canvas Component
function ImageSequenceCanvas({ progress }: { progress: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedImages, setLoadedImages] = useState<Map<number, HTMLImageElement>>(new Map());
  const loadedRef = useRef(false);

  // Preload images
  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;

    const loadImages = async () => {
      const images = new Map<number, HTMLImageElement>();

      const loadBatch = async (start: number, count: number) => {
        const promises: Promise<void>[] = [];

        for (let i = start; i < start + count && i <= TOTAL_FRAMES; i++) {
          const promise = new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              images.set(i, img);
              resolve();
            };
            img.onerror = () => resolve();
            img.src = getFrameUrl(i);
          });
          promises.push(promise);
        }

        await Promise.all(promises);
      };

      for (let i = 1; i <= TOTAL_FRAMES; i += 15) {
        await loadBatch(i, 15);
        setLoadedImages(new Map(images));
      }
    };

    loadImages();
  }, []);

  // Draw current frame
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const frameIndex = Math.floor(progress * (TOTAL_FRAMES - 1)) + 1;
    const clampedFrame = Math.max(1, Math.min(TOTAL_FRAMES, frameIndex));

    const img = loadedImages.get(clampedFrame);

    if (img) {
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const imgRatio = img.width / img.height;
      const canvasRatio = canvas.width / canvas.height;

      let drawWidth: number;
      let drawHeight: number;
      let offsetX: number;
      let offsetY: number;

      if (imgRatio > canvasRatio) {
        drawHeight = canvas.height;
        drawWidth = drawHeight * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
      } else {
        drawWidth = canvas.width;
        drawHeight = drawWidth / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
      }

      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }
  }, [progress, loadedImages]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full object-cover"
      style={{ background: "#050505" }}
    />
  );
}

// Story Section Component
function StorySection({
  children,
  showWhen,
  progress
}: {
  children: React.ReactNode;
  showWhen: { min: number; max: number };
  progress: number;
}) {
  const opacity = useMemo(() => {
    if (progress < showWhen.min || progress > showWhen.max) return 0;

    const range = showWhen.max - showWhen.min;
    const position = progress - showWhen.min;

    if (position < range * 0.15) {
      return position / (range * 0.15);
    } else if (position > range * 0.85) {
      return (range - position) / (range * 0.15);
    }
    return 1;
  }, [progress, showWhen]);

  return (
    <div
      style={{ opacity }}
      className="absolute inset-0 pointer-events-none transition-opacity duration-75"
    >
      {children}
    </div>
  );
}

// Storytelling Sections
function StorySections({ progress }: { progress: number }) {
  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      {/* Hero Section - Centered */}
      <StorySection showWhen={{ min: 0, max: 0.15 }} progress={progress}>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 sm:px-6 md:px-8 lg:px-12">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight text-white/90 mb-3 sm:mb-4 glow-text">
            Sony WH‑1000XM6
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl font-light text-white/70 mb-4 sm:mb-6 tracking-wide">
            Silence, perfected.
          </p>
          <p className="text-sm md:text-base text-white/50 max-w-sm sm:max-w-md leading-relaxed px-2 sm:px-0">
            Flagship wireless noise cancelling, re‑engineered for a world that never stops.
          </p>
        </div>
      </StorySection>

      {/* Engineering Reveal - Left */}
      <StorySection showWhen={{ min: 0.15, max: 0.4 }} progress={progress}>
        <div className="absolute inset-0 flex items-center justify-start pl-4 sm:pl-8 md:pl-16 lg:pl-24 xl:pl-32">
          <div className="max-w-sm sm:max-w-md pr-4 sm:pr-0">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white/90 mb-4 sm:mb-6 tracking-tight">
              Precision‑engineered for silence.
            </h2>
            <div className="space-y-3 sm:space-y-4">
              <p className="text-sm sm:text-base text-white/60 leading-relaxed">
                Custom drivers, sealed acoustic chambers, and optimized airflow deliver studio‑grade clarity.
              </p>
              <p className="text-sm sm:text-base text-white/60 leading-relaxed">
                Every component is tuned for balance, power, and comfort—hour after hour.
              </p>
            </div>
          </div>
        </div>
      </StorySection>

      {/* Noise Cancelling - Right */}
      <StorySection showWhen={{ min: 0.4, max: 0.65 }} progress={progress}>
        <div className="absolute inset-0 flex items-center justify-end pr-4 sm:pr-8 md:pr-16 lg:pr-24 xl:pr-32">
          <div className="max-w-sm sm:max-w-md text-right pl-4 sm:pl-0">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white/90 mb-4 sm:mb-6 tracking-tight">
              Adaptive noise cancelling, redefined.
            </h2>
            <div className="space-y-3">
              <p className="text-sm sm:text-base text-white/60">Multi‑microphone array listens in every direction.</p>
              <p className="text-sm sm:text-base text-white/60">Real‑time noise analysis adjusts to your environment.</p>
              <p className="text-sm sm:text-base text-white/60">Your music stays pure—planes, trains, and crowds fade away.</p>
            </div>
          </div>
        </div>
      </StorySection>

      {/* Sound - Left */}
      <StorySection showWhen={{ min: 0.65, max: 0.85 }} progress={progress}>
        <div className="absolute inset-0 flex items-center justify-start pl-4 sm:pl-8 md:pl-16 lg:pl-24 xl:pl-32">
          <div className="max-w-sm sm:max-w-md pr-4 sm:pr-0">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white/90 mb-4 sm:mb-6 tracking-tight">
              Immersive, lifelike sound.
            </h2>
            <div className="space-y-3 sm:space-y-4">
              <p className="text-sm sm:text-base text-white/60 leading-relaxed">
                High‑performance drivers unlock detail, depth, and texture in every track.
              </p>
              <p className="text-sm sm:text-base text-white/60 leading-relaxed">
                AI‑enhanced upscaling restores clarity to compressed audio, so every note feels alive.
              </p>
            </div>
          </div>
        </div>
      </StorySection>

      {/* CTA - Center */}
      <StorySection showWhen={{ min: 0.85, max: 1 }} progress={progress}>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-12 sm:pb-16 md:pb-24 lg:pb-32 px-4 sm:px-6">
          <div className="text-center max-w-sm sm:max-w-xl px-2 sm:px-0">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white/90 mb-3 sm:mb-4 tracking-tight glow-text">
              Hear everything. Feel nothing else.
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-white/60 mb-6 sm:mb-8">
              WH‑1000XM6. Designed for focus, crafted for comfort.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <button className="px-6 sm:px-8 py-2.5 sm:py-3 bg-gradient-to-r from-[#0050ff] to-[#00d6ff] text-white font-semibold rounded-full text-sm hover:shadow-[0_0_30px_rgba(0,214,255,0.4)] transition-shadow duration-300">
                Experience WH‑1000XM6
              </button>
              <button className="px-5 sm:px-6 py-2.5 sm:py-3 text-white/60 text-sm hover:text-white/80 transition-colors">
                See full specs
              </button>
            </div>
            <p className="text-xs text-white/40 mt-4 sm:mt-6">
              Engineered for airports, offices, and everything in between.
            </p>
          </div>
        </div>
      </StorySection>
    </div>
  );
}

// Progress Indicator
function ProgressIndicator({ progress: prog }: { progress: number }) {
  return (
    <div className="fixed right-3 sm:right-4 md:right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:block">
      <div className="flex flex-col items-center gap-2">
        {[
          { label: "Hero", threshold: 0.15 },
          { label: "Engineering", threshold: 0.4 },
          { label: "Noise", threshold: 0.65 },
          { label: "Sound", threshold: 0.85 },
          { label: "Experience", threshold: 1 },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <div
              className={`w-2 h-2 rounded-full transition-all duration-300 ${prog >= item.threshold
                ? "bg-[#00d6ff] shadow-[0_0_10px_rgba(0,214,255,0.5)]"
                : "bg-white/20"
                }`}
            />
            <span className={`text-[10px] uppercase tracking-wider transition-colors duration-300 ${prog >= item.threshold ? "text-white/80" : "text-white/30"
              }`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Scroll hint
function ScrollHint({ visible }: { visible: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 10 }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2 pointer-events-none"
    >
      <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-white/40">
        Scroll to explore
      </span>
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        className="w-4 h-6 sm:w-5 sm:h-8 rounded-full border border-white/20 flex items-start justify-center pt-1.5 sm:pt-2"
      >
        <div className="w-0.5 h-1.5 sm:w-1 sm:h-2 bg-white/40 rounded-full" />
      </motion.div>
    </motion.div>
  );
}

// Main Page Component
export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(0);
  const [progress, setProgress] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const unsubscribe = scrollYProgress.onChange((value) => {
      setProgress(value);
    });

    return () => unsubscribe();
  }, [scrollYProgress]);

  return (
    <main className="relative bg-[#050505]">
      {/* Background gradient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#050505_0%,_#050815_50%,_#050505_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-transparent to-[#050505]" />
      </div>

      {/* Scroll container */}
      <div
        ref={containerRef}
        className="relative"
        style={{ height: `${SCROLL_HEIGHT}vh` }}
      >
        {/* Sticky canvas container */}
        <div className="sticky top-0 h-screen overflow-hidden">
          {/* Image sequence canvas */}
          <ImageSequenceCanvas progress={progress} />

          {/* Story sections overlay */}
          <StorySections progress={progress} />
        </div>
      </div>

      {/* Navigation */}
      <Navbar scrollY={scrollY} />

      {/* Progress indicator */}
      <ProgressIndicator progress={progress} />

      {/* Scroll hint */}
      <ScrollHint visible={scrollY < 50} />
    </main>
  );
}
