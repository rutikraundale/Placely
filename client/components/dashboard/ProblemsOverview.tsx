"use client";

import { useEffect, useRef, useState } from "react";

type DifficultyKey = "basic" | "easy" | "medium" | "hard";

type DifficultyProgress = {
  solved: number;
  remaining: number;
};

export type ProblemsOverviewProgress = {
  total: number;
  solved: number;
  attempted: number;
  byDifficulty: Record<DifficultyKey, DifficultyProgress>;
};

const difficultyItems: {
  key: DifficultyKey;
  label: string;
  color: string;
}[] = [
  { key: "basic", label: "Basic", color: "#86efac" },
  { key: "easy", label: "Easy", color: "#15803d" },
  { key: "medium", label: "Medium", color: "#facc15" },
  { key: "hard", label: "Hard", color: "#ef4444" },
];

type AnimatedProgress = {
  solved: number;
  attempted: number;
  percentage: number;
  attemptedPercentage: number;
};

function getSolvedRingColor(percentage: number) {
  const ratio = Math.min(Math.max(percentage, 0), 100) / 100;
  const interpolate = (start: number, end: number) => Math.round(start + (end - start) * ratio);

  return `rgb(${interpolate(253, 185)}, ${interpolate(186, 28)}, ${interpolate(116, 28)})`;
}

export function ProblemsOverview({ progress }: { progress: ProblemsOverviewProgress }) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const animatedProgressRef = useRef<AnimatedProgress>({
    solved: 0,
    attempted: 0,
    percentage: 0,
    attemptedPercentage: 0,
  });
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [animatedProgress, setAnimatedProgress] = useState<AnimatedProgress>({
    solved: 0,
    attempted: 0,
    percentage: 0,
    attemptedPercentage: 0,
  });
  const solvedPercentage = progress.total > 0
    ? (progress.solved / progress.total) * 100
    : 0;
  const attemptedPercentage = progress.total > 0
    ? (progress.attempted / progress.total) * 100
    : 0;

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;

    if (!("IntersectionObserver" in window)) {
      const animationFrame = requestAnimationFrame(() => setHasEnteredViewport(true));
      return () => cancelAnimationFrame(animationFrame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setHasEnteredViewport(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(ring);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEnteredViewport) return;

    const target: AnimatedProgress = {
      solved: progress.solved,
      attempted: progress.attempted,
      percentage: solvedPercentage,
      attemptedPercentage,
    };

    const updateProgress = (value: AnimatedProgress) => {
      animatedProgressRef.current = value;
      setAnimatedProgress(value);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      updateProgress(target);
      return;
    }

    const start = animatedProgressRef.current;
    const startedAt = performance.now();
    const duration = 900;
    let animationFrame = 0;

    const animate = (now: number) => {
      const progressRatio = Math.min((now - startedAt) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progressRatio, 3);
      const next: AnimatedProgress = {
        solved: start.solved + (target.solved - start.solved) * easedProgress,
        attempted: start.attempted + (target.attempted - start.attempted) * easedProgress,
        percentage: start.percentage + (target.percentage - start.percentage) * easedProgress,
        attemptedPercentage: start.attemptedPercentage
          + (target.attemptedPercentage - start.attemptedPercentage) * easedProgress,
      };

      updateProgress(next);
      if (progressRatio < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [hasEnteredViewport, progress.solved, progress.attempted, progress.total, solvedPercentage, attemptedPercentage]);

  const animatedSolvedPercentage = animatedProgress.percentage;
  const animatedAttemptedPercentage = animatedProgress.attemptedPercentage;
  const accessibleProgressDescription = `${progress.solved} of ${progress.total} questions solved, ${progress.attempted} attempted`;
  const solvedRingColor = getSolvedRingColor(animatedSolvedPercentage);

  return (
    <div className="grid gap-5 sm:grid-cols-2 sm:items-center sm:gap-x-20">
      <div className="mx-auto flex w-full min-w-0 flex-col items-center sm:mx-0 sm:w-44 sm:justify-self-end">
        <div ref={ringRef} className="relative size-40 sm:size-44">
          <svg
            aria-label={accessibleProgressDescription}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(solvedPercentage)}
            className="size-full -rotate-90"
            role="progressbar"
            viewBox="0 0 160 160"
          >
            <circle
              cx="80"
              cy="80"
              r="68"
              fill="none"
              pathLength="100"
              stroke="currentColor"
              strokeWidth="7"
              className="text-graphite"
            />
            <circle
              cx="80"
              cy="80"
              r="68"
              fill="none"
              pathLength="100"
              stroke="#facc15"
              strokeDasharray={`${animatedAttemptedPercentage} 100`}
              strokeDashoffset={-animatedSolvedPercentage}
              strokeLinecap="round"
              strokeWidth="7"
            />
            <circle
              cx="80"
              cy="80"
              r="68"
              fill="none"
              pathLength="100"
              stroke={solvedRingColor}
              strokeDasharray={`${animatedSolvedPercentage} 100`}
              strokeLinecap="round"
              strokeWidth="7"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p aria-live="off" className="text-4xl font-semibold tabular-nums tracking-[-0.03em] text-bright-gray sm:text-[40px]">
              {Math.round(animatedProgress.solved).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mt-2 text-center">
          <p className="text-sm font-medium tabular-nums text-bright-gray">
            {Math.round(animatedProgress.solved).toLocaleString()} / {progress.total.toLocaleString()} Questions
          </p>
        </div>

      </div>

      <div className="mx-auto w-full max-w-56 min-w-0 sm:mx-0 sm:justify-self-start">
        <div className="space-y-3">
          {difficultyItems.map(({ key, label, color }) => {
            const difficulty = progress.byDifficulty[key];
            const total = difficulty.solved + difficulty.remaining;
            const percentage = total > 0 ? (difficulty.solved / total) * 100 : 0;

            return (
              <div key={key}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-medium-gray">{label}</span>
                  <span className="tabular-nums text-muted-gray">
                    {difficulty.solved.toLocaleString()} / {total.toLocaleString()}
                  </span>
                </div>
                <div
                  aria-label={`${label} problems solved`}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-valuenow={difficulty.solved}
                  className="h-1.5 w-full overflow-hidden rounded-full bg-graphite"
                  role="progressbar"
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none"
                    style={{ backgroundColor: color, width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
