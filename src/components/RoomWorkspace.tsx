import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  CalendarCheck,
  Check,
  Copy,
  Dices,
  HelpCircle,
  Lock,
  Send,
  Sparkles,
  Unlock,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import { FireCard, SPRING_SNAPPY } from "./FireMotion";
import {
  DARE_TEMPLATES,
  DOUBT_OPTIONS,
  MY_MEMBER_ID,
} from "../data/tripRoomData";
import type {
  AvailabilityEntry,
  DoubtKey,
  Member,
  ReactionToast,
  RoomData,
  ScoredWeek,
  WeekInfo,
} from "../types";

interface RoomWorkspaceProps {
  room: RoomData;
  me: Member;
  members: Member[];
  avail: AvailabilityEntry[];
  allWeeks: WeekInfo[];
  months: string[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
  scoredWeeks: ScoredWeek[];
  bestWeek: ScoredWeek;
  runnerUp: ScoredWeek | undefined;
  shiftCandidate: Member | undefined;
  totalActive: number;
  inCount: number;
  inFreeBest: number;
  reactionToast: ReactionToast | null;
  onDismissToast: () => void;
  selectedDoubt: DoubtKey | null;
  onSelectDoubt: (doubt: DoubtKey | null) => void;
  incomingDare: string | null;
  onAcceptIncomingDare: () => void;
  onDismissIncomingDare: () => void;
  onRsvp: (status: "in" | "maybe" | "out", reason?: DoubtKey) => void;
  onUpdateMyName: (name: string) => void;
  onCycleWeek: (weekStart: string) => void;
  onMarkMonthFree: () => void;
  onClearMonth: () => void;
  onToggleLockWeek: (weekStart: string) => void;
  onAddFriend: (name: string) => void;
  onPreviewDare: (dareText: string) => void;
  onOpenDareWheel: () => void;
  onLogEvent: (type: string, detail?: string) => void;
  bucketlisttActUrl: string;
  roomUrl: string;
}

export function RoomWorkspace({
  room,
  me,
  members,
  avail,
  allWeeks,
  months,
  selectedMonth,
  onSelectMonth,
  bestWeek,
  runnerUp,
  shiftCandidate,
  totalActive,
  inCount,
  inFreeBest,
  reactionToast,
  onDismissToast,
  selectedDoubt,
  onSelectDoubt,
  incomingDare,
  onAcceptIncomingDare,
  onDismissIncomingDare,
  onRsvp,
  onUpdateMyName,
  onCycleWeek,
  onMarkMonthFree,
  onClearMonth,
  onToggleLockWeek,
  onAddFriend,
  onPreviewDare,
  onOpenDareWheel,
  onLogEvent,
  bucketlisttActUrl,
  roomUrl,
}: RoomWorkspaceProps) {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(me.name);
  const [showDoubtPanel, setShowDoubtPanel] = useState(me.status === "maybe");
  const [newFriendName, setNewFriendName] = useState("");
  const [dareTarget, setDareTarget] = useState<Member | null>(null);
  const [dareMessage, setDareMessage] = useState(DARE_TEMPLATES[0]);
  const [copiedDare, setCopiedDare] = useState(false);
  const [copiedShift, setCopiedShift] = useState(false);

  const monthWeeks = allWeeks.filter((w) => w.monthKey === selectedMonth);
  const myMarkedWeeksCount = avail.filter((a) => a.member_id === MY_MEMBER_ID).length;

  const activeMembersByWeek = (weekStart: string) => {
    const entries = avail.filter((a) => a.week_start === weekStart);
    return entries
      .map((entry) => {
        const m = members.find((mem) => mem.id === entry.member_id);
        if (!m || m.status === "out") return null;
        return { member: m, state: entry.state };
      })
      .filter(Boolean) as { member: Member; state: "free" | "ifneeded" }[];
  };

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim();
    if (cleaned) {
      onUpdateMyName(cleaned);
    }
    setEditingName(false);
  };

  const handleAddFriendSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newFriendName.trim();
    if (!cleaned) return;
    onAddFriend(cleaned);
    setNewFriendName("");
  };

  const handleCopyDareLink = async () => {
    const dareUrl = `${roomUrl}&dare=${encodeURIComponent(dareMessage)}`;
    try {
      await navigator.clipboard.writeText(dareUrl);
    } catch {
      // Clipboard may be unavailable in restricted iframes
    }
    setCopiedDare(true);
    onLogEvent("dare_sent", dareTarget ? `Dared ${dareTarget.name}` : "Dare link copied");
    setTimeout(() => setCopiedDare(false), 2200);
  };

  const handleCopyShiftNudge = async () => {
    if (!shiftCandidate || !runnerUp) return;
    const text = `Hey ${shiftCandidate.name}, ${bestWeek.label} is leading for ${room.name} (${inFreeBest}/${room.core_min} core). Can you shift from ${runnerUp.label} so we lock it? ${roomUrl}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedShift(true);
    onLogEvent("shift_nudge_sent", `Nudged ${shiftCandidate.name}`);
    setTimeout(() => setCopiedShift(false), 2200);
  };

  const lockedWeekObj = room.locked_week
    ? allWeeks.find((w) => w.week_start === room.locked_week)
    : null;

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {incomingDare && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            whileHover={{ scale: 1.01 }}
            transition={SPRING_SNAPPY}
            className="rounded-xl border border-amber-300 dark:border-amber-700/80 bg-amber-50 dark:bg-amber-950/40 p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  <Zap className="h-4 w-4" />
                  <span>Incoming Squad Dare</span>
                </div>
                <p className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                  “{incomingDare}”
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={onAcceptIncomingDare}
                  className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 whitespace-nowrap shrink-0"
                >
                  Accept Dare (Set I’m in)
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.12, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING_SNAPPY}
                  onClick={onDismissIncomingDare}
                  aria-label="Dismiss dare"
                  className="rounded-lg p-2.5 text-slate-500 hover:bg-amber-100 dark:text-slate-400 dark:hover:bg-amber-900/40"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reactionToast && (
          <motion.div
            key={reactionToast.text}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            whileHover={{ scale: 1.01, y: -2 }}
            transition={SPRING_SNAPPY}
            className={`motion-interactive flex items-start justify-between gap-4 rounded-xl border p-4 ${
              reactionToast.status === "in"
                ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100"
                : reactionToast.status === "maybe"
                ? "border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100"
                : "border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100"
            }`}
          >
            <div className="space-y-0.5">
              <p className="text-xs font-semibold opacity-75">
                {reactionToast.status === "in"
                  ? "Squad Reaction · Confirmed"
                  : reactionToast.status === "maybe"
                  ? "Squad Reaction · On the Fence"
                  : "Squad Reaction · Sitting Out"}
              </p>
              <p className="text-sm sm:text-base font-semibold leading-snug">
                {reactionToast.text}
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.15, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              transition={SPRING_SNAPPY}
              onClick={onDismissToast}
              aria-label="Dismiss reaction"
              className="rounded-lg p-1.5 opacity-60 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <FireCard
            delay={0.04}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
          >
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    Your RSVP
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Lock your intent first — then mark any weeks you can make.
                  </p>
                </div>

                {editingName ? (
                  <form onSubmit={handleSaveName} className="flex items-center gap-2">
                    <input
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      aria-label="Your display name"
                      className="w-36 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
                      autoFocus
                    />
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.94 }}
                      transition={SPRING_SNAPPY}
                      className="rounded-lg bg-slate-900 dark:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-white dark:text-slate-900"
                    >
                      Save
                    </motion.button>
                  </form>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04, x: -2 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => {
                      setNameDraft(me.name);
                      setEditingName(true);
                    }}
                    className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 underline underline-offset-4"
                  >
                    Responding as {me.name}
                  </motion.button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => {
                    onRsvp("in");
                    setShowDoubtPanel(false);
                  }}
                  className={`motion-interactive flex flex-col items-center justify-center rounded-xl border px-3 py-3.5 text-center ${
                    me.status === "in"
                      ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                      : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 hover:border-emerald-500/60"
                  }`}
                >
                  <span className="text-sm font-bold whitespace-nowrap">I’m in</span>
                  <span
                    className={`mt-0.5 text-xs ${
                      me.status === "in"
                        ? "text-emerald-100"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    2× week vote weight
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => {
                    onRsvp("maybe", selectedDoubt ?? undefined);
                    setShowDoubtPanel(true);
                  }}
                  className={`motion-interactive flex flex-col items-center justify-center rounded-xl border px-3 py-3.5 text-center ${
                    me.status === "maybe"
                      ? "border-amber-500 bg-amber-500 text-slate-950 shadow-sm"
                      : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 hover:border-amber-500/60"
                  }`}
                >
                  <span className="text-sm font-bold whitespace-nowrap">Maybe</span>
                  <span
                    className={`mt-0.5 text-xs ${
                      me.status === "maybe"
                        ? "text-amber-950/80"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    1× vote · flag doubt
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => {
                    onRsvp("out");
                    setShowDoubtPanel(false);
                  }}
                  className={`motion-interactive flex flex-col items-center justify-center rounded-xl border px-3 py-3.5 text-center ${
                    me.status === "out"
                      ? "border-slate-800 dark:border-slate-200 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm"
                      : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 hover:border-slate-400"
                  }`}
                >
                  <span className="text-sm font-bold whitespace-nowrap">Can’t go</span>
                  <span
                    className={`mt-0.5 text-xs ${
                      me.status === "out"
                        ? "text-slate-300 dark:text-slate-600"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    Excluded from dates
                  </span>
                </motion.button>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <motion.button
                  type="button"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setShowDoubtPanel((v) => !v)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>
                    {showDoubtPanel
                      ? "Hide doubt resolver"
                      : "On the fence? Tap what’s holding you back"}
                  </span>
                </motion.button>

                <AnimatePresence>
                  {showDoubtPanel && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3.5 space-y-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {(Object.keys(DOUBT_OPTIONS) as DoubtKey[]).map((key) => {
                            const active = selectedDoubt === key;
                            return (
                              <motion.button
                                key={key}
                                type="button"
                                whileHover={{ scale: 1.06, y: -2 }}
                                whileTap={{ scale: 0.94 }}
                                transition={SPRING_SNAPPY}
                                onClick={() => {
                                  onSelectDoubt(key);
                                  if (me.status !== "in") {
                                    onRsvp("maybe", key);
                                  }
                                  onLogEvent("doubt_selected", key);
                                }}
                                className={`motion-interactive rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                                  active
                                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                }`}
                              >
                                {DOUBT_OPTIONS[key].label}
                              </motion.button>
                            );
                          })}
                        </div>

                        {selectedDoubt && (
                          <motion.div
                            key={selectedDoubt}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={SPRING_SNAPPY}
                            className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2.5"
                          >
                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                              {DOUBT_OPTIONS[selectedDoubt].headline}
                            </p>
                            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                              {DOUBT_OPTIONS[selectedDoubt].answer}
                            </p>
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.04, y: -2 }}
                              whileTap={{ scale: 0.96 }}
                              transition={SPRING_SNAPPY}
                              onClick={() => {
                                onRsvp("in");
                                onSelectDoubt(null);
                                setShowDoubtPanel(false);
                              }}
                              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>{DOUBT_OPTIONS[selectedDoubt].actionLabel}</span>
                            </motion.button>
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </FireCard>

          <FireCard
            delay={0.1}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
          >
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    52-Week Availability Planner
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Tap any week to cycle: Unmarked → Free → If needed.{" "}
                    <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                      {myMarkedWeeksCount}{" "}
                      {myMarkedWeeksCount === 1 ? "week" : "weeks"} marked by you.
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    transition={SPRING_SNAPPY}
                    onClick={onMarkMonthFree}
                    className="rounded-lg bg-slate-900 dark:bg-slate-100 px-3 py-2 text-xs font-semibold text-white dark:text-slate-900 transition-colors hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap"
                  >
                    Mark {selectedMonth.split(" ")[0]} Free
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    transition={SPRING_SNAPPY}
                    onClick={onClearMonth}
                    className="motion-interactive rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    Clear
                  </motion.button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 -mx-1 px-1">
                {months.map((m) => {
                  const isSelected = m === selectedMonth;
                  const countInMonth = allWeeks
                    .filter((w) => w.monthKey === m)
                    .reduce((acc, w) => {
                      const hasMine = avail.some(
                        (a) =>
                          a.member_id === MY_MEMBER_ID && a.week_start === w.week_start
                      );
                      return acc + (hasMine ? 1 : 0);
                    }, 0);

                  return (
                    <motion.button
                      key={m}
                      type="button"
                      whileHover={{ scale: 1.06, y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => onSelectMonth(m)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                        isSelected
                          ? "bg-red-600 text-white"
                          : "motion-interactive bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      }`}
                    >
                      {m}
                      {countInMonth > 0 ? ` (${countInMonth})` : ""}
                    </motion.button>
                  );
                })}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800">
                {monthWeeks.map((week) => {
                  const myEntry = avail.find(
                    (a) =>
                      a.member_id === MY_MEMBER_ID && a.week_start === week.week_start
                  );
                  const weekMatches = activeMembersByWeek(week.week_start);
                  const isBest =
                    bestWeek.week_start === week.week_start && bestWeek.score > 0;
                  const isLocked = room.locked_week === week.week_start;

                  return (
                    <motion.button
                      key={week.week_start}
                      type="button"
                      whileHover={{ x: 5 }}
                      whileTap={{ scale: 0.985 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => onCycleWeek(week.week_start)}
                      className="motion-row w-full py-3.5 px-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                            {week.label}
                          </span>
                          {isLocked && (
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              · Locked Week
                            </span>
                          )}
                          {!isLocked && isBest && (
                            <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                              · Top Overlap
                            </span>
                          )}
                        </div>

                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {weekMatches.length === 0 ? (
                            <span>No one marked yet</span>
                          ) : (
                            <span>
                              <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                                {weekMatches.length}/{totalActive}
                              </span>{" "}
                              can make it:{" "}
                              {weekMatches
                                .slice(0, 4)
                                .map((x) => x.member.name.replace(" (Host)", ""))
                                .join(", ")}
                              {weekMatches.length > 4
                                ? ` +${weekMatches.length - 4} more`
                                : ""}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`inline-flex items-center justify-center rounded-lg px-3 py-1.5 text-xs font-semibold min-w-[96px] text-center transition-colors ${
                            myEntry?.state === "free"
                              ? "bg-emerald-600 text-white"
                              : myEntry?.state === "ifneeded"
                              ? "bg-amber-500 text-slate-950"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {myEntry?.state === "free"
                            ? "Free"
                            : myEntry?.state === "ifneeded"
                            ? "If needed"
                            : "Mark free"}
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Scoring weights: Confirmed “I’m in” = 2× · Free = 1.0 · If needed = 0.5
                </span>
                <span className="font-mono-tabular">Recency bias: −0.05/wk</span>
              </div>
            </div>
          </FireCard>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <FireCard
            delay={0.08}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    Best Week & Booking
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Ranked live from squad RSVPs and week overlaps.
                  </p>
                </div>
                <CalendarCheck className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
              </div>

              <div className="space-y-4">
                <motion.div
                  whileHover={{ x: 4 }}
                  transition={SPRING_SNAPPY}
                  className="pb-4 border-b border-slate-100 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {lockedWeekObj ? "Locked Winning Week" : "1. Leading Week"}
                    </span>
                    <span className="font-mono-tabular text-slate-700 dark:text-slate-300">
                      Score {bestWeek.score.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1 font-display text-xl font-extrabold text-slate-900 dark:text-slate-100">
                    {lockedWeekObj ? lockedWeekObj.label : bestWeek.label}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    <span>
                      {bestWeek.canMakeItCount} of {totalActive} active available
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {inFreeBest} of {inCount} confirmed “I’m in” free
                    </span>
                  </div>
                </motion.div>

                {runnerUp && runnerUp.score > 0 && (
                  <motion.div
                    whileHover={{ x: 4 }}
                    transition={SPRING_SNAPPY}
                    className="pb-4 border-b border-slate-100 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span>2. Runner-Up Week</span>
                      <span className="font-mono-tabular">
                        Score {runnerUp.score.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-200">
                      {runnerUp.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {runnerUp.canMakeItCount} available ({runnerUp.inFreeCount} confirmed)
                    </p>
                  </motion.div>
                )}

                {shiftCandidate && runnerUp && (
                  <motion.div
                    whileHover={{ scale: 1.015, y: -2 }}
                    transition={SPRING_SNAPPY}
                    className="motion-interactive rounded-xl border border-transparent bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-2"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>One shift away from higher overlap</span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {shiftCandidate.name}
                      </span>{" "}
                      is confirmed “I’m in” and free on{" "}
                      <span className="font-medium">{runnerUp.shortRange}</span>, but hasn’t
                      marked <span className="font-medium">{bestWeek.shortRange}</span>.
                    </p>
                    <motion.button
                      type="button"
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.96 }}
                      transition={SPRING_SNAPPY}
                      onClick={handleCopyShiftNudge}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline"
                    >
                      {copiedShift ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Nudge message copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy nudge for {shiftCandidate.name.split(" ")[0]}</span>
                        </>
                      )}
                    </motion.button>
                  </motion.div>
                )}
              </div>

              <div className="space-y-2.5 pt-1">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.025, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => onToggleLockWeek(bestWeek.week_start)}
                  className={`motion-interactive w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                    room.locked_week
                      ? "border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                      : "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
                  }`}
                >
                  {room.locked_week ? (
                    <>
                      <Unlock className="h-4 w-4" />
                      <span>Unlock Week</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      <span>Lock {bestWeek.shortRange}</span>
                    </>
                  )}
                </motion.button>

                <motion.a
                  href={bucketlisttActUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.025, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  onClick={() =>
                    onLogEvent("bucketlistt_cta_clicked", `${room.city}/${room.activity}`)
                  }
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700"
                >
                  <span>
                    Book {room.activity} in {room.city} on Bucketlistt
                  </span>
                  <ArrowUpRight className="h-4 w-4" />
                </motion.a>
                <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                  Tracked via referral tag <span className="font-mono-tabular">TRIPROOM</span>{" "}
                  · Verified local operators
                </p>
              </div>
            </div>
          </FireCard>

          <FireCard
            delay={0.14}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    Squad Roster
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {inCount} in · {members.filter((m) => m.status === "maybe").length} maybe ·{" "}
                    {members.filter((m) => m.status === null).length} pending
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    transition={SPRING_SNAPPY}
                    onClick={onOpenDareWheel}
                    className="motion-interactive inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 whitespace-nowrap shrink-0"
                  >
                    <Dices className="h-3.5 w-3.5" />
                    <span>Dare Wheel</span>
                  </motion.button>
                  <span className="font-mono-tabular text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {members.length}/{room.size}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {members.map((member) => {
                  const isMe = member.id === MY_MEMBER_ID;
                  const memberWeeksCount = avail.filter(
                    (a) => a.member_id === member.id
                  ).length;

                  const statusLabel =
                    member.status === "in"
                      ? "I’m in"
                      : member.status === "maybe"
                      ? member.reason
                        ? `Maybe · ${member.reason}`
                        : "Maybe"
                      : member.status === "out"
                      ? "Out"
                      : "Pending";

                  const statusColor =
                    member.status === "in"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : member.status === "maybe"
                      ? "text-amber-700 dark:text-amber-400"
                      : member.status === "out"
                      ? "text-slate-400 dark:text-slate-500"
                      : "text-slate-500 dark:text-slate-400";

                  return (
                    <motion.div
                      key={member.id}
                      whileHover={{ x: 4 }}
                      transition={SPRING_SNAPPY}
                      className="motion-row py-3 px-2 -mx-2 rounded-lg flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {member.name}
                          </span>
                          {isMe && (
                            <span className="text-xs font-medium text-red-600 dark:text-red-400 shrink-0">
                              · You
                            </span>
                          )}
                          {member.isMergedCrew && (
                            <span className="text-xs font-medium text-sky-700 dark:text-sky-400 shrink-0">
                              · Merged
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`font-semibold ${statusColor}`}>
                            {statusLabel}
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-slate-300 dark:text-slate-700"
                          >
                            ·
                          </span>
                          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                            {memberWeeksCount} {memberWeeksCount === 1 ? "wk" : "wks"} marked
                          </span>
                        </div>
                      </div>

                      {!isMe && member.status !== "in" && (
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.06, y: -1 }}
                          whileTap={{ scale: 0.94 }}
                          transition={SPRING_SNAPPY}
                          onClick={() => {
                            setDareTarget(member);
                            setDareMessage(DARE_TEMPLATES[0]);
                            setCopiedDare(false);
                          }}
                          className="motion-interactive rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 whitespace-nowrap shrink-0"
                        >
                          Send Dare
                        </motion.button>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              <AnimatePresence>
                {dareTarget && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={SPRING_SNAPPY}
                    className="rounded-xl border border-amber-200 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                        Dare {dareTarget.name} to join
                      </span>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.15, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => setDareTarget(null)}
                        aria-label="Close dare composer"
                        className="text-slate-500 hover:text-slate-800 dark:text-slate-400"
                      >
                        <X className="h-4 w-4" />
                      </motion.button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {DARE_TEMPLATES.map((tpl, idx) => (
                        <motion.button
                          key={idx}
                          type="button"
                          whileHover={{ scale: 1.07, y: -1 }}
                          whileTap={{ scale: 0.94 }}
                          transition={SPRING_SNAPPY}
                          onClick={() => setDareMessage(tpl)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                            dareMessage === tpl
                              ? "bg-amber-900 text-white dark:bg-amber-400 dark:text-slate-950"
                              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                          }`}
                        >
                          Preset {idx + 1}
                        </motion.button>
                      ))}
                    </div>

                    <textarea
                      rows={2}
                      value={dareMessage}
                      onChange={(e) => setDareMessage(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05, y: -1 }}
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_SNAPPY}
                        onClick={handleCopyDareLink}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                      >
                        {copiedDare ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        <span>{copiedDare ? "Dare Link Copied" : "Copy Dare Link"}</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05, y: -1 }}
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => {
                          onPreviewDare(dareMessage);
                          setDareTarget(null);
                        }}
                        className="motion-interactive rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Preview Dare Banner
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <form
                onSubmit={handleAddFriendSubmit}
                className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
              >
                <input
                  type="text"
                  value={newFriendName}
                  onChange={(e) => setNewFriendName(e.target.value)}
                  placeholder="Add a friend to squad..."
                  className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-red-500 focus:outline-none"
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.06, y: -1 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING_SNAPPY}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 whitespace-nowrap shrink-0"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </motion.button>
              </form>
            </div>
          </FireCard>
        </div>
      </div>
    </div>
  );
}
