import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  Copy,
  Dices,
  Plus,
  RotateCw,
  Send,
  Shuffle,
  Trash2,
  Trophy,
} from "lucide-react";
import { FireCard, SPRING_SNAPPY } from "./FireMotion";
import { DEFAULT_DARE_WHEEL_ITEMS, MY_MEMBER_ID } from "../data/tripRoomData";
import type { AssignedDare, DareWheelItem, Member, RoomData } from "../types";

interface DareWheelViewProps {
  room: RoomData;
  members: Member[];
  assignedDares: AssignedDare[];
  customDares: DareWheelItem[];
  roomUrl: string;
  onAssignDare: (payload: {
    fromId: string;
    fromName: string;
    toId: string;
    toName: string;
    dare: DareWheelItem;
    fullText: string;
  }) => void;
  onUpdateDareStatus: (
    dareId: string,
    status: "pending" | "accepted" | "completed"
  ) => void;
  onDeleteAssignedDare: (dareId: string) => void;
  onAddCustomDare: (item: DareWheelItem) => void;
  onRemoveCustomDare: (id: string) => void;
  onTriggerDareBanner: (dareText: string) => void;
  onLogEvent: (type: string, detail?: string) => void;
}

const CUSTOM_SLICE_COLORS = [
  "#0284C7",
  "#9333EA",
  "#EA580C",
  "#0D9488",
  "#4F46E5",
  "#E11D48",
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function DareWheelView({
  room,
  members,
  assignedDares,
  customDares,
  roomUrl,
  onAssignDare,
  onUpdateDareStatus,
  onDeleteAssignedDare,
  onAddCustomDare,
  onRemoveCustomDare,
  onTriggerDareBanner,
  onLogEvent,
}: DareWheelViewProps) {
  const wheelItems = useMemo(
    () => [...DEFAULT_DARE_WHEEL_ITEMS, ...customDares],
    [customDares]
  );

  const defaultFromId =
    members.find((m) => m.id === MY_MEMBER_ID)?.id ?? members[0]?.id ?? "";
  const defaultToId =
    members.find((m) => m.id !== defaultFromId && m.status !== "in")?.id ??
    members.find((m) => m.id !== defaultFromId)?.id ??
    defaultFromId;

  const [fromId, setFromId] = useState<string>(defaultFromId);
  const [toId, setToId] = useState<string>(defaultToId);

  const [rotation, setRotation] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [landedDare, setLandedDare] = useState<DareWheelItem | null>(null);
  const [landedPair, setLandedPair] = useState<{
    fromName: string;
    toName: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [customLabel, setCustomLabel] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const spinTimeoutRef = useRef<number | null>(null);

  // Keep valid member selections if room switches or members change
  useEffect(() => {
    if (!members.some((m) => m.id === fromId) && members[0]) {
      setFromId(members[0].id);
    }
    if (!members.some((m) => m.id === toId)) {
      const nextTo =
        members.find((m) => m.id !== fromId)?.id ?? members[0]?.id ?? "";
      setToId(nextTo);
    }
  }, [members, fromId, toId]);

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) {
        window.clearTimeout(spinTimeoutRef.current);
      }
    };
  }, []);

  const fromMember = members.find((m) => m.id === fromId) ?? members[0];
  const toMember =
    members.find((m) => m.id === toId) ??
    members.find((m) => m.id !== fromMember?.id) ??
    members[0];

  const canSpin =
    !isSpinning &&
    wheelItems.length >= 2 &&
    Boolean(fromMember) &&
    Boolean(toMember);

  const formatPersonalizedDare = (
    dare: DareWheelItem,
    challenger: string,
    target: string
  ) => {
    const cleanChallenger = challenger.replace(" (Host)", "");
    const cleanTarget = target.replace(" (Host)", "");
    return `${cleanChallenger} dares ${cleanTarget} (${room.city}): ${dare.prompt}`;
  };

  const handleShufflePair = () => {
    if (members.length < 2) return;
    const idx1 = Math.floor(Math.random() * members.length);
    let idx2 = Math.floor(Math.random() * members.length);
    while (idx2 === idx1) {
      idx2 = Math.floor(Math.random() * members.length);
    }
    setFromId(members[idx1].id);
    setToId(members[idx2].id);
  };

  const handleSpin = () => {
    if (!canSpin || !fromMember || !toMember) return;

    const count = wheelItems.length;
    const sliceAngle = 360 / count;
    const winningIndex = Math.floor(Math.random() * count);
    const winningItem = wheelItems[winningIndex];

    const sliceCenter = (winningIndex + 0.5) * sliceAngle;
    const safeJitter = (Math.random() - 0.5) * sliceAngle * 0.45;
    const targetMod = (360 - ((sliceCenter + safeJitter + 360) % 360)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaToTarget = (targetMod - currentMod + 360) % 360;
    const extraTurns = (5 + Math.floor(Math.random() * 2)) * 360;
    const nextRotation = rotation + extraTurns + deltaToTarget;

    const pairSnapshot = {
      fromId: fromMember.id,
      fromName: fromMember.name,
      toId: toMember.id,
      toName: toMember.name,
    };

    setIsSpinning(true);
    setRotation(nextRotation);

    if (spinTimeoutRef.current) {
      window.clearTimeout(spinTimeoutRef.current);
    }

    spinTimeoutRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      setLandedDare(winningItem);
      setLandedPair({
        fromName: pairSnapshot.fromName,
        toName: pairSnapshot.toName,
      });

      const fullText = formatPersonalizedDare(
        winningItem,
        pairSnapshot.fromName,
        pairSnapshot.toName
      );

      onAssignDare({
        fromId: pairSnapshot.fromId,
        fromName: pairSnapshot.fromName,
        toId: pairSnapshot.toId,
        toName: pairSnapshot.toName,
        dare: winningItem,
        fullText,
      });
    }, 3900);
  };

  const handleCopyDare = async (id: string, dareText: string) => {
    const shareUrl = `${roomUrl}&dare=${encodeURIComponent(dareText)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
    setCopiedId(id);
    onLogEvent("dare_wheel_link_copied", dareText.slice(0, 48));
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    const label = customLabel.trim();
    const prompt = customPrompt.trim();
    if (!label || !prompt) return;

    const color =
      CUSTOM_SLICE_COLORS[customDares.length % CUSTOM_SLICE_COLORS.length];
    onAddCustomDare({
      id: `dare_custom_${Date.now()}`,
      shortLabel: label.slice(0, 22),
      category: "Custom Squad Dare",
      prompt,
      color,
      isCustom: true,
    });
    setCustomLabel("");
    setCustomPrompt("");
  };

  const sliceAngle = 360 / Math.max(1, wheelItems.length);
  const completedCount = assignedDares.filter(
    (d) => d.status === "completed"
  ).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Squad Dare Wheel
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Pick any two team members, spin the wheel, and lock in fun stakes for{" "}
            {room.name}.
          </p>
        </div>

        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
          {wheelItems.length} dares on wheel · {assignedDares.length} assigned ·{" "}
          {completedCount} completed
        </div>
      </div>

      {/* Main 12-Column Split: 7 cols Wheel + 5 cols Challenger/Target & Result */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* LEFT COLUMN (7 cols): Interactive Spin Wheel */}
        <FireCard
          delay={0.04}
          className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7"
        >
          <div className="flex flex-col items-center space-y-6">
            {/* Member-to-Member Pairing Strip */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-11 gap-2.5 items-end">
              <div className="sm:col-span-4">
                <label
                  htmlFor="dare-from"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  From (Challenger)
                </label>
                <select
                  id="dare-from"
                  value={fromId}
                  onChange={(e) => {
                    const nextFrom = e.target.value;
                    setFromId(nextFrom);
                    if (nextFrom === toId && members.length > 1) {
                      const alt = members.find((m) => m.id !== nextFrom);
                      if (alt) setToId(alt.id);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hidden sm:flex sm:col-span-1 items-center justify-center pb-2.5 text-slate-400">
                <ArrowRight className="h-4 w-4" />
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="dare-to"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  To (Dared Member)
                </label>
                <select
                  id="dare-to"
                  value={toId}
                  onChange={(e) => setToId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
                >
                  {members.map((m) => (
                    <option
                      key={m.id}
                      value={m.id}
                      disabled={members.length > 1 && m.id === fromId}
                    >
                      {m.name}
                      {m.status === "maybe"
                        ? " (Maybe)"
                        : m.status === null
                        ? " (Pending)"
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <motion.button
                  type="button"
                  disabled={members.length < 2 || isSpinning}
                  whileHover={{ scale: 1.04, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={handleShufflePair}
                  title="Pick a random challenger and target"
                  className="motion-interactive w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-45 whitespace-nowrap"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Random</span>
                </motion.button>
              </div>
            </div>

            {members.length < 2 && (
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Add at least one more friend in the Room roster to spin member-to-member dares!
              </p>
            )}

            {/* SVG Spin Wheel Stage */}
            <div className="relative flex items-center justify-center w-full max-w-[400px] aspect-square">
              {/* Top 12-o'clock Pointer */}
              <motion.div
                animate={
                  isSpinning
                    ? { rotate: [0, -14, 0, -10, 0] }
                    : { rotate: 0 }
                }
                transition={
                  isSpinning
                    ? { repeat: Infinity, duration: 0.24, ease: "easeInOut" }
                    : SPRING_SNAPPY
                }
                style={{ transformOrigin: "top center" }}
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 drop-shadow-md"
              >
                <svg
                  width="32"
                  height="38"
                  viewBox="0 0 32 38"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M16 36L4 8C2.8 5.2 4.8 2 7.8 2H24.2C27.2 2 29.2 5.2 28 8L16 36Z"
                    className="fill-slate-900 dark:fill-white stroke-white dark:stroke-slate-950"
                    strokeWidth="2.5"
                  />
                </svg>
              </motion.div>

              {/* Rotating Wheel */}
              <motion.div
                animate={{ rotate: rotation }}
                transition={{
                  duration: 3.9,
                  ease: [0.14, 0.86, 0.2, 1],
                }}
                className="w-full h-full rounded-full shadow-xl border-4 border-slate-900/10 dark:border-slate-700/80"
              >
                <svg
                  viewBox="0 0 400 400"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label="Interactive squad dare wheel"
                >
                  {wheelItems.map((item, idx) => {
                    const startAngle = idx * sliceAngle;
                    const endAngle = (idx + 1) * sliceAngle;
                    const midAngle = startAngle + sliceAngle / 2;
                    const path = buildSlicePath(200, 200, 194, startAngle, endAngle);
                    const textPos = polarToCartesian(200, 200, 124, midAngle);
                    const labelRotate = midAngle - 90;

                    return (
                      <g key={item.id}>
                        <path
                          d={path}
                          fill={item.color}
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        <text
                          x={textPos.x}
                          y={textPos.y}
                          fill="#ffffff"
                          fontSize={wheelItems.length > 9 ? "10.5" : "12"}
                          fontWeight="700"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${labelRotate}, ${textPos.x}, ${textPos.y})`}
                          className="select-none pointer-events-none"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {item.shortLabel.length > 17
                            ? `${item.shortLabel.slice(0, 16)}…`
                            : item.shortLabel}
                        </text>
                      </g>
                    );
                  })}

                  {/* Outer Peg Dots */}
                  {wheelItems.map((item, idx) => {
                    const peg = polarToCartesian(200, 200, 188, idx * sliceAngle);
                    return (
                      <circle
                        key={`peg_${item.id}`}
                        cx={peg.x}
                        cy={peg.y}
                        r="3.2"
                        fill="#ffffff"
                        opacity="0.9"
                      />
                    );
                  })}
                </svg>
              </motion.div>

              {/* Center Spin Hub Button */}
              <motion.button
                type="button"
                disabled={!canSpin}
                whileHover={canSpin ? { scale: 1.08 } : undefined}
                whileTap={canSpin ? { scale: 0.94 } : undefined}
                transition={SPRING_SNAPPY}
                onClick={handleSpin}
                className="absolute z-20 flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-white dark:border-slate-900 bg-slate-950 dark:bg-white text-white dark:text-slate-950 shadow-lg disabled:opacity-60 cursor-pointer"
              >
                <RotateCw
                  className={`h-4 w-4 mb-0.5 ${isSpinning ? "animate-spin" : ""}`}
                />
                <span className="font-display text-xs font-extrabold tracking-wide">
                  {isSpinning ? "Spinning" : "SPIN"}
                </span>
              </motion.button>
            </div>

            {/* Primary Spin CTA below wheel */}
            <motion.button
              type="button"
              disabled={!canSpin}
              whileHover={canSpin ? { scale: 1.03, y: -2 } : undefined}
              whileTap={canSpin ? { scale: 0.97 } : undefined}
              transition={SPRING_SNAPPY}
              onClick={handleSpin}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
            >
              <Dices className="h-4 w-4" />
              <span>
                {isSpinning
                  ? "Spinning the wheel..."
                  : `Spin Dare: ${fromMember?.name.replace(" (Host)", "") ?? "You"} → ${toMember?.name.replace(" (Host)", "") ?? "Friend"}`}
              </span>
            </motion.button>
          </div>
        </FireCard>

        {/* RIGHT COLUMN (5 cols): Latest Landed Dare + Custom Dare Builder */}
        <div className="lg:col-span-5 space-y-6">
          {/* Landed Dare Reveal Card */}
          <FireCard
            delay={0.08}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                  Selected Dare
                </h2>
                <Trophy className="h-5 w-5 text-amber-500" />
              </div>

              <AnimatePresence mode="wait">
                {landedDare && landedPair ? (
                  <motion.div
                    key={`${landedDare.id}-${landedPair.fromName}-${landedPair.toName}`}
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={SPRING_SNAPPY}
                    className="space-y-4"
                  >
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <span className="text-red-600 dark:text-red-400">
                          {landedDare.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {landedPair.fromName.replace(" (Host)", "")} →{" "}
                          {landedPair.toName.replace(" (Host)", "")}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-extrabold text-slate-900 dark:text-slate-100">
                        {landedDare.shortLabel}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        “{landedDare.prompt}”
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04, y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={() =>
                          handleCopyDare(
                            "latest",
                            formatPersonalizedDare(
                              landedDare,
                              landedPair.fromName,
                              landedPair.toName
                            )
                          )
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap"
                      >
                        {copiedId === "latest" ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Dare Link Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy Dare Link</span>
                          </>
                        )}
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04, y: -1 }}
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={() =>
                          onTriggerDareBanner(
                            formatPersonalizedDare(
                              landedDare,
                              landedPair.fromName,
                              landedPair.toName
                            )
                          )
                        }
                        className="motion-interactive flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Show in Room</span>
                      </motion.button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty-result"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-5 text-center space-y-1.5"
                  >
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      Ready to challenge a teammate
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Choose who is daring whom on the left and press{" "}
                      <span className="font-semibold">SPIN</span>. Every landed dare
                      is automatically added to your Squad Dare Board below.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </FireCard>

          {/* Add Custom Dare to Wheel */}
          <FireCard
            delay={0.12}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
          >
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  Add Custom Squad Dare
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Put your own inside joke or trip stake directly on the wheel.
                </p>
              </div>

              <form onSubmit={handleAddCustomSubmit} className="space-y-3">
                <input
                  type="text"
                  maxLength={22}
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  placeholder="Wheel label (e.g. Maggi Chef Duty)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-red-500 focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  placeholder="Write the full dare challenge..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-red-500 focus:outline-none"
                />
                <motion.button
                  type="submit"
                  disabled={!customLabel.trim() || !customPrompt.trim() || wheelItems.length >= 12}
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    {wheelItems.length >= 12
                      ? "Wheel Full (Max 12 Dares)"
                      : "Add Dare to Wheel"}
                  </span>
                </motion.button>
              </form>

              {customDares.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Your Custom Slices
                  </p>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {customDares.map((cd) => (
                      <div
                        key={cd.id}
                        className="py-2 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {cd.shortLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveCustomDare(cd.id)}
                          aria-label={`Remove ${cd.shortLabel}`}
                          className="text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </FireCard>
        </div>
      </div>

      {/* Team Member ↔ Team Member Squad Dare Board */}
      <FireCard
        delay={0.16}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                Squad Dare Board
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Track every dare team members have given each other and update status once accepted or completed.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-slate-500 dark:text-slate-400">
              {assignedDares.length} active{" "}
              {assignedDares.length === 1 ? "dare" : "dares"}
            </span>
          </div>

          {assignedDares.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No dares spun yet — pick a Challenger and Target above and spin the wheel to kick off the banter.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {assignedDares.map((item) => {
                const statusText =
                  item.status === "completed"
                    ? "Completed"
                    : item.status === "accepted"
                    ? "Accepted"
                    : "Pending";

                const statusColor =
                  item.status === "completed"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : item.status === "accepted"
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-slate-500 dark:text-slate-400";

                const nextStatus: "pending" | "accepted" | "completed" =
                  item.status === "pending"
                    ? "accepted"
                    : item.status === "accepted"
                    ? "completed"
                    : "pending";

                const fullText = `${item.fromName.replace(" (Host)", "")} dares ${item.toName.replace(" (Host)", "")} (${room.city}): ${item.prompt}`;

                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ x: 4 }}
                    transition={SPRING_SNAPPY}
                    className="motion-row py-4 px-2 -mx-2 rounded-lg flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs">
                        <span className="font-bold text-slate-900 dark:text-slate-100">
                          {item.fromName.replace(" (Host)", "")} →{" "}
                          {item.toName.replace(" (Host)", "")}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span className="font-semibold text-red-600 dark:text-red-400">
                          {item.shortLabel}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span className={`font-semibold ${statusColor}`}>
                          {statusText}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span className="font-mono-tabular text-slate-400">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        “{item.prompt}”
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => onUpdateDareStatus(item.id, nextStatus)}
                        className="motion-interactive rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                      >
                        {item.status === "pending"
                          ? "Mark Accepted"
                          : item.status === "accepted"
                          ? "Mark Done"
                          : "Reopen"}
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => handleCopyDare(item.id, fullText)}
                        className="motion-interactive rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
                      >
                        {copiedId === item.id ? "Copied" : "Copy Link"}
                      </motion.button>

                      <button
                        type="button"
                        onClick={() => onDeleteAssignedDare(item.id)}
                        aria-label="Delete dare"
                        className="rounded-lg p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </FireCard>
    </div>
  );
}
