import { useState } from "react";
import { motion } from "motion/react";
import { Check, Lock, Moon, Sun, Users } from "lucide-react";
import { SPRING_SNAPPY } from "./FireMotion";
import type { CityThemeConfig, RoomData, ScoredWeek, TripStage } from "../types";

interface DestinationHeroProps {
  room: RoomData;
  theme: CityThemeConfig;
  stage: TripStage;
  inCount: number;
  inFreeBest: number;
  totalMembers: number;
  bestWeek: ScoredWeek;
  lockedWeekLabel: string | null;
  dark: boolean;
  onToggleDark: () => void;
  onGoToMerge: () => void;
  mergeAccepted: boolean;
}

export function DestinationHero({
  room,
  theme,
  stage,
  inCount,
  inFreeBest,
  totalMembers,
  bestWeek,
  lockedWeekLabel,
  dark,
  onToggleDark,
  onGoToMerge,
  mergeAccepted,
}: DestinationHeroProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [heroHovered, setHeroHovered] = useState(false);

  const progressPct = Math.min(
    100,
    Math.round((inCount / Math.max(1, room.core_min)) * 100)
  );
  const neededForCore = Math.max(0, room.core_min - inCount);

  const stageHeadline =
    stage === "ON"
      ? "The trip is ON — core squad shares a winning week."
      : stage === "Almost"
      ? "Core minimum hit — align one shared week to lock it in."
      : `Need ${neededForCore} more confirmed ${neededForCore === 1 ? "friend" : "friends"} to hit the core minimum of ${room.core_min}.`;

  const stageColorClass =
    stage === "ON"
      ? "text-emerald-600 dark:text-emerald-400"
      : stage === "Almost"
      ? "text-amber-600 dark:text-amber-400"
      : "text-slate-700 dark:text-slate-300";

  const barColorClass =
    stage === "ON"
      ? "bg-emerald-600 dark:bg-emerald-500"
      : stage === "Almost"
      ? "bg-amber-500"
      : "bg-red-600 dark:bg-red-500";

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2, transition: SPRING_SNAPPY }}
      onMouseEnter={() => setHeroHovered(true)}
      onMouseLeave={() => setHeroHovered(false)}
      className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-shadow duration-200 hover:shadow-md dark:hover:shadow-black/30"
    >
      <div className="relative aspect-[16/7] sm:aspect-[16/6] lg:aspect-[21/7] w-full overflow-hidden bg-slate-900">
        {!imgFailed ? (
          <motion.img
            src={theme.imageUrl}
            alt={`${room.city} — ${room.activity} destination view`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            animate={{ scale: heroHovered ? 1.045 : 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div
            className={`h-full w-full bg-gradient-to-br ${theme.fallbackGradient} flex items-center justify-center`}
          >
            <span className="font-display text-2xl font-bold text-white/80">
              {room.city}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/15" />

        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06, y: -1 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_SNAPPY}
            onClick={onToggleDark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-950/65 px-3 py-2 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-slate-950/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0"
          >
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{dark ? "Light" : "Dark"}</span>
          </motion.button>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 z-10">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-slate-200">
            <span>{room.city}</span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span>{theme.region}</span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span>{room.activity}</span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="tabular-nums">Target {room.size} travelers</span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span>Est. {theme.avgBudgetPerPerson}</span>
          </div>

          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <motion.h1
                animate={{ x: heroHovered ? 3 : 0 }}
                transition={SPRING_SNAPPY}
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white"
              >
                {room.name}
              </motion.h1>
              <p className="mt-1.5 text-sm text-slate-200/90 line-clamp-2">
                {theme.tagline}
              </p>
            </div>

            {lockedWeekLabel ? (
              <motion.div
                whileHover={{ scale: 1.04 }}
                transition={SPRING_SNAPPY}
                className="flex items-center gap-2 text-sm font-semibold text-emerald-300 whitespace-nowrap shrink-0"
              >
                <Lock className="h-4 w-4" />
                <span>Locked: {lockedWeekLabel}</span>
              </motion.div>
            ) : (
              <motion.div
                whileHover={{ scale: 1.04 }}
                transition={SPRING_SNAPPY}
                className="text-sm text-slate-200 whitespace-nowrap shrink-0"
              >
                Leading week:{" "}
                <span className="font-semibold text-white">{bestWeek.label}</span>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <div className="relative grid grid-cols-1 gap-4 px-5 py-4 sm:px-7 lg:grid-cols-12 lg:items-center border-t border-slate-200 dark:border-slate-800">
        <div className="lg:col-span-6 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className={stageColorClass}>Stage: {stage}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              {inCount} of {room.core_min} core minimum confirmed
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              {inFreeBest} free on best week
            </span>
          </div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {stageHeadline}
          </p>
        </div>

        <div className="lg:col-span-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Core commitment</span>
            <span className="font-mono-tabular font-medium text-slate-800 dark:text-slate-200">
              {inCount}/{room.core_min} ({progressPct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: "spring", stiffness: 180, damping: 22 }}
              className={`h-full rounded-full ${barColorClass}`}
            />
          </div>
        </div>

        <div className="lg:col-span-2 flex lg:justify-end">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_SNAPPY}
            onClick={onGoToMerge}
            className="motion-interactive inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {mergeAccepted ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Merged ({totalMembers})</span>
              </>
            ) : (
              <>
                <Users className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                <span>Squad Merge</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}
