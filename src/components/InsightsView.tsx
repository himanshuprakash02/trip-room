import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { FireCard, SPRING_SNAPPY } from "./FireMotion";
import { MY_MEMBER_ID } from "../data/tripRoomData";
import type { EventRecord, Member, RoomData, ScoredWeek, TripStage } from "../types";

interface InsightsViewProps {
  room: RoomData;
  stage: TripStage;
  members: Member[];
  me: Member;
  inCount: number;
  inFreeBest: number;
  bestWeek: ScoredWeek;
  avgDelta: string;
  events: EventRecord[];
  onUpdateMyLikelihood: (field: "likelihood_before" | "likelihood_after", value: number) => void;
  onResetDemo: () => void;
}

export function InsightsView({
  room,
  stage,
  members,
  me,
  inCount,
  inFreeBest,
  bestWeek,
  avgDelta,
  events,
  onUpdateMyLikelihood,
  onResetDemo,
}: InsightsViewProps) {
  const conversions = events.filter(
    (e) => e.type === "converted" || e.type === "dare_accepted"
  ).length;

  const eventCounts = events.reduce<Record<string, number>>((acc, ev) => {
    acc[ev.type] = (acc[ev.type] || 0) + 1;
    return acc;
  }, {});

  const beforeVal = me.likelihood_before ?? 2;
  const afterVal = me.likelihood_after ?? 4;

  const kpis = [
    {
      label: "Room Stage",
      value: stage,
      sub: `${inCount} of ${room.core_min} core minimum`,
      accent: "text-slate-900 dark:text-slate-100",
      isMono: false,
    },
    {
      label: "Best Week Overlap",
      value: `${inFreeBest}/${inCount}`,
      sub: `${bestWeek.shortRange} · score ${bestWeek.score.toFixed(1)}`,
      accent: "text-slate-900 dark:text-slate-100",
      isMono: true,
    },
    {
      label: "Avg Likelihood Lift",
      value: Number(avgDelta) >= 0 ? `+${avgDelta}` : avgDelta,
      sub: "1–5 scale (before → after room)",
      accent: "text-emerald-600 dark:text-emerald-400",
      isMono: true,
    },
    {
      label: "Tracked Actions",
      value: String(events.length),
      sub: `${conversions} doubt/dare conversions`,
      accent: "text-slate-900 dark:text-slate-100",
      isMono: true,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Room Insights & Conversion Funnel
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Live commitment delta, squad likelihood lift, and action history for {room.name}.
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          transition={SPRING_SNAPPY}
          onClick={onResetDemo}
          className="motion-interactive inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo Data</span>
        </motion.button>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: idx * 0.05 }}
            whileHover={{ y: -4, scale: 1.02, transition: SPRING_SNAPPY }}
            className="motion-interactive rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-1 cursor-default"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {kpi.label}
            </p>
            <p
              className={`text-2xl font-extrabold ${kpi.isMono ? "font-mono-tabular" : "font-display"} ${kpi.accent}`}
            >
              {kpi.value}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate tabular-nums">
              {kpi.sub}
            </p>
          </motion.div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <FireCard
          delay={0.08}
          className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
        >
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                Trip Likelihood Shift (1–5)
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Measures how much seeing real overlap and doubt resolutions moved each person toward going.
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={SPRING_SNAPPY}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Your likelihood before Trip Room</span>
                  <span className="font-mono-tabular">{beforeVal}/5</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={beforeVal}
                  onChange={(e) =>
                    onUpdateMyLikelihood("likelihood_before", Number(e.target.value))
                  }
                  className="w-full accent-red-600 cursor-pointer"
                />
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={SPRING_SNAPPY}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Your likelihood after seeing squad</span>
                  <span className="font-mono-tabular">{afterVal}/5</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={afterVal}
                  onChange={(e) =>
                    onUpdateMyLikelihood("likelihood_after", Number(e.target.value))
                  }
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </motion.div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3">Member</th>
                    <th className="py-2.5 px-3">RSVP</th>
                    <th className="py-2.5 px-3 text-right">Before</th>
                    <th className="py-2.5 px-3 text-right">After</th>
                    <th className="py-2.5 pl-3 text-right">Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {members.map((m) => {
                    const hasPair =
                      m.likelihood_before != null && m.likelihood_after != null;
                    const delta = hasPair
                      ? (m.likelihood_after ?? 0) - (m.likelihood_before ?? 0)
                      : null;

                    return (
                      <motion.tr
                        key={m.id}
                        whileHover={{ x: 4 }}
                        transition={SPRING_SNAPPY}
                        className="motion-row hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                          {m.name}
                          {m.id === MY_MEMBER_ID ? " (You)" : ""}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-slate-400">
                          {m.status === "in"
                            ? "I’m in"
                            : m.status === "maybe"
                            ? "Maybe"
                            : m.status === "out"
                            ? "Out"
                            : "Pending"}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-600 dark:text-slate-400">
                          {m.likelihood_before ?? "—"}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-tabular text-slate-900 dark:text-slate-100">
                          {m.likelihood_after ?? "—"}
                        </td>
                        <td
                          className={`py-2.5 pl-3 text-right font-mono-tabular font-semibold ${
                            delta == null
                              ? "text-slate-400"
                              : delta > 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : delta < 0
                              ? "text-red-600 dark:text-red-400"
                              : "text-slate-500"
                          }`}
                        >
                          {delta == null ? "—" : delta > 0 ? `+${delta}` : `${delta}`}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </FireCard>

        <FireCard
          delay={0.14}
          className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
        >
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                Session Event Stream
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Every RSVP, week selection, dare, and merge action recorded locally.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-4">
              {Object.entries(eventCounts).map(([type, count]) => (
                <motion.span
                  key={type}
                  whileHover={{ scale: 1.08 }}
                  transition={SPRING_SNAPPY}
                  className="font-mono-tabular cursor-default"
                >
                  {type}:{" "}
                  <strong className="text-slate-900 dark:text-slate-100">{count}</strong>
                </motion.span>
              ))}
            </div>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[340px] overflow-y-auto">
              {[...events].reverse().map((ev) => (
                <motion.li
                  key={ev.id}
                  whileHover={{ x: 4 }}
                  transition={SPRING_SNAPPY}
                  className="motion-row py-2.5 px-2 -mx-2 rounded-lg flex items-start justify-between gap-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <p className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                      {ev.type}
                    </p>
                    {ev.detail && (
                      <p className="text-slate-500 dark:text-slate-400 truncate">
                        {ev.detail}
                      </p>
                    )}
                  </div>
                  <span className="font-mono-tabular text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                    {ev.timestamp}
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>
        </FireCard>
      </div>
    </div>
  );
}
