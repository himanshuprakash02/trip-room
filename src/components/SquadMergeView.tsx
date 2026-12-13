import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  Check,
  MessageSquare,
  Send,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { FireCard, SPRING_SNAPPY } from "./FireMotion";
import type {
  CityThemeConfig,
  IcebreakerVotes,
  LobbyMessage,
  Member,
  MergeStatus,
  RoomData,
} from "../types";

interface CandidateSquad {
  squadName: string;
  originCity: string;
  size: number;
  verifiedHost: string;
  shared_week: string;
  shared_week_label: string;
  members: Member[];
}

interface SquadMergeViewProps {
  room: RoomData;
  theme: CityThemeConfig;
  inCount: number;
  candidateSquad: CandidateSquad;
  isSoloRisk: boolean;
  mergeStatus: MergeStatus;
  showMergeModal: boolean;
  onOpenMergeModal: () => void;
  onCloseMergeModal: () => void;
  onDeclineMerge: () => void;
  onResetMergeOffer: () => void;
  chkNoSolo: boolean;
  onToggleNoSolo: (v: boolean) => void;
  chkPublicMeet: boolean;
  onTogglePublicMeet: (v: boolean) => void;
  safetyNote: string;
  onChangeSafetyNote: (v: string) => void;
  onAcceptMerge: (e: FormEvent) => void;
  icebreakerVotes: IcebreakerVotes;
  myPollChoice: keyof IcebreakerVotes | null;
  onVoteIcebreaker: (choice: keyof IcebreakerVotes) => void;
  lobbyMsgs: LobbyMessage[];
  onSendMessage: (text: string) => void;
}

const POLL_OPTIONS: { key: keyof IcebreakerVotes; label: string; note: string }[] = [
  { key: "rafting", label: "16 km Shivpuri Rafting", note: "Grade III rapids + cliff jump" },
  { key: "bungee", label: "83m Mohan Chatti Bungee", note: "Highest fixed platform" },
  { key: "camping", label: "Riverside Bonfire Camp", note: "Evening dinner + acoustic jam" },
];

export function SquadMergeView({
  room,
  theme,
  inCount,
  candidateSquad,
  isSoloRisk,
  mergeStatus,
  showMergeModal,
  onOpenMergeModal,
  onCloseMergeModal,
  onDeclineMerge,
  onResetMergeOffer,
  chkNoSolo,
  onToggleNoSolo,
  chkPublicMeet,
  onTogglePublicMeet,
  safetyNote,
  onChangeSafetyNote,
  onAcceptMerge,
  icebreakerVotes,
  myPollChoice,
  onVoteIcebreaker,
  lobbyMsgs,
  onSendMessage,
}: SquadMergeViewProps) {
  const [chatInput, setChatInput] = useState("");

  const totalVotes =
    icebreakerVotes.rafting + icebreakerVotes.bungee + icebreakerVotes.camping;

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    onSendMessage(text);
    setChatInput("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            Verified Squad Merge
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Pair up with another vetted group heading to {room.city} on the same week to unlock group pricing and hit core minimum faster.
          </p>
        </div>
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
          Status:{" "}
          <span
            className={
              mergeStatus === "accepted"
                ? "text-emerald-600 dark:text-emerald-400"
                : mergeStatus === "declined"
                ? "text-slate-500 dark:text-slate-400"
                : "text-amber-600 dark:text-amber-400"
            }
          >
            {mergeStatus === "accepted"
              ? "Merged & Lobby Active"
              : mergeStatus === "declined"
              ? "Offer Declined"
              : "Match Ready for Review"}
          </span>
        </div>
      </div>

      {isSoloRisk && mergeStatus !== "accepted" && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.01 }}
          transition={SPRING_SNAPPY}
          className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 flex items-start gap-3"
        >
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-slate-900 dark:text-slate-100">
              No-Solo Guardrail Active
            </p>
            <p className="text-slate-700 dark:text-slate-300">
              Both squads must have at least 2 confirmed “I’m in” members before merging. Your room currently has{" "}
              <span className="font-mono-tabular font-semibold">{inCount}</span> confirmed.
            </p>
          </div>
        </motion.div>
      )}

      {mergeStatus !== "accepted" && (
        <FireCard
          delay={0.04}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
        >
          <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>Matched Squad</span>
                  <span aria-hidden="true">·</span>
                  <span>{candidateSquad.originCity}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{candidateSquad.size} travelers</span>
                  <span aria-hidden="true">·</span>
                  <span>Host: {candidateSquad.verifiedHost}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                  {candidateSquad.squadName}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Overlapping week:{" "}
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {candidateSquad.shared_week_label}
                  </span>{" "}
                  for {room.activity} in {room.city}.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                <ShieldCheck className="h-4 w-4" />
                <span>No-Solo Verified</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Incoming Crew Roster
                </h3>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {candidateSquad.members.map((cm) => (
                    <motion.li
                      key={cm.id}
                      whileHover={{ x: 4 }}
                      transition={SPRING_SNAPPY}
                      className="motion-row py-2.5 px-2 -mx-2 rounded-lg flex items-center justify-between text-sm hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {cm.name}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        Confirmed in
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </div>

              <motion.div
                whileHover={{ y: -2 }}
                transition={SPRING_SNAPPY}
                className="motion-interactive space-y-3 rounded-xl border border-transparent bg-slate-50 dark:bg-slate-800/60 p-4"
              >
                <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Mandatory Merge Safety Protocol
                </h3>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <li>
                    1. Minimum 2 confirmed members per squad who know each other offline.
                  </li>
                  <li>
                    2. First meetup occurs strictly at the verified Bucketlistt check-in point ({theme.basecampPoint}).
                  </li>
                  <li>
                    3. Shared lobby opens immediately after both hosts sign the Safety Declaration.
                  </li>
                </ul>
              </motion.div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {mergeStatus === "declined" ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={onResetMergeOffer}
                  className="rounded-xl bg-slate-900 dark:bg-slate-100 px-5 py-3 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200"
                >
                  Re-open Squad Match
                </motion.button>
              ) : (
                <>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04, y: -1 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={onDeclineMerge}
                    className="motion-interactive rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Skip This Match
                  </motion.button>
                  <motion.button
                    type="button"
                    disabled={isSoloRisk}
                    whileHover={isSoloRisk ? undefined : { scale: 1.04, y: -2 }}
                    whileTap={isSoloRisk ? undefined : { scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={onOpenMergeModal}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Review Safety Declaration & Merge</span>
                  </motion.button>
                </>
              )}
            </div>
          </div>
        </FireCard>
      )}

      {mergeStatus === "accepted" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <FireCard
            delay={0.04}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
          >
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    Shared Crew Icebreaker Poll
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    Pick the bonus group session · {totalVotes} votes cast
                  </p>
                </div>
                <Users className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
              </div>

              <div className="space-y-3">
                {POLL_OPTIONS.map((opt) => {
                  const votes = icebreakerVotes[opt.key];
                  const pct = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
                  const selected = myPollChoice === opt.key;

                  return (
                    <motion.button
                      key={opt.key}
                      type="button"
                      whileHover={{ scale: 1.025, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRING_SNAPPY}
                      onClick={() => onVoteIcebreaker(opt.key)}
                      className={`motion-interactive w-full text-left rounded-xl border p-3.5 ${
                        selected
                          ? "border-red-600 bg-red-50/60 dark:bg-red-950/30"
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {opt.label}
                        </span>
                        <span className="font-mono-tabular text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {votes} ({pct}%)
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {opt.note}
                      </p>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ type: "spring", stiffness: 200, damping: 24 }}
                          className={`h-full rounded-full ${
                            selected ? "bg-red-600" : "bg-slate-400 dark:bg-slate-500"
                          }`}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  Verified Check-in Point
                </p>
                <p>{safetyNote || theme.basecampPoint}</p>
              </div>
            </div>
          </FireCard>

          <FireCard
            delay={0.09}
            className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
          >
            <div className="flex flex-col min-h-[420px]">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    Merged Squad Lobby
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {room.name} + {candidateSquad.squadName} · {candidateSquad.shared_week_label}
                  </p>
                </div>
                <MessageSquare className="h-5 w-5 text-slate-400" />
              </div>

              <div className="flex-1 py-4 space-y-3 overflow-y-auto max-h-[340px]">
                <AnimatePresence initial={false}>
                  {lobbyMsgs.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      whileHover={{ scale: 1.01, y: -1 }}
                      transition={SPRING_SNAPPY}
                      className={`rounded-xl p-3.5 text-sm ${
                        msg.isSystem
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 text-emerald-950 dark:text-emerald-100"
                          : msg.sender === "You"
                          ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 ml-8"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 mr-8"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs opacity-75 mb-1">
                        <span className="font-semibold">{msg.sender}</span>
                        <span className="font-mono-tabular">{msg.timestamp}</span>
                      </div>
                      <p className="leading-relaxed">{msg.text}</p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <form
                onSubmit={handleChatSubmit}
                className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Say hi to the Pune crew or coordinate travel..."
                  className="flex-1 min-w-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-red-500 focus:outline-none"
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.06, y: -1 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING_SNAPPY}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" />
                  <span>Send</span>
                </motion.button>
              </form>
            </div>
          </FireCard>
        </div>
      )}

      <AnimatePresence>
        {showMergeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="safety-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={SPRING_SNAPPY}
              className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2
                    id="safety-modal-title"
                    className="font-display text-xl font-bold text-slate-900 dark:text-slate-100"
                  >
                    Squad Merge Safety Declaration
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Both hosts sign this checklist before unlocking the shared lobby with{" "}
                    {candidateSquad.squadName}.
                  </p>
                </div>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.15, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING_SNAPPY}
                  onClick={onCloseMergeModal}
                  aria-label="Close modal"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </motion.button>
              </div>

              <form onSubmit={onAcceptMerge} className="space-y-4">
                <motion.label
                  whileHover={{ scale: 1.015, x: 3 }}
                  transition={SPRING_SNAPPY}
                  className="motion-interactive flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <input
                    type="checkbox"
                    checked={chkNoSolo}
                    onChange={(e) => onToggleNoSolo(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-red-600 rounded"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-200">
                    <strong className="block text-slate-900 dark:text-slate-100">
                      No-Solo Verified
                    </strong>
                    Our squad has at least 2 confirmed members who know each other in person ({inCount} currently confirmed).
                  </span>
                </motion.label>

                <motion.label
                  whileHover={{ scale: 1.015, x: 3 }}
                  transition={SPRING_SNAPPY}
                  className="motion-interactive flex items-start gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <input
                    type="checkbox"
                    checked={chkPublicMeet}
                    onChange={(e) => onTogglePublicMeet(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-red-600 rounded"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-200">
                    <strong className="block text-slate-900 dark:text-slate-100">
                      Public Basecamp Check-in
                    </strong>
                    We agree to meet the merged squad first at a public, verified Bucketlistt check-in location.
                  </span>
                </motion.label>

                <div>
                  <label
                    htmlFor="safety-meet-note"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Preferred Public Meet Point (Optional)
                  </label>
                  <input
                    id="safety-meet-note"
                    type="text"
                    value={safetyNote}
                    onChange={(e) => onChangeSafetyNote(e.target.value)}
                    placeholder={theme.basecampPoint}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-red-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={onCloseMergeModal}
                    className="motion-interactive rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    disabled={isSoloRisk || !chkNoSolo || !chkPublicMeet}
                    whileHover={
                      isSoloRisk || !chkNoSolo || !chkPublicMeet
                        ? undefined
                        : { scale: 1.05, y: -1 }
                    }
                    whileTap={{ scale: 0.95 }}
                    transition={SPRING_SNAPPY}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Check className="h-4 w-4" />
                    <span>Sign & Merge Squads</span>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
