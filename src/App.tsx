import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Share2 } from "lucide-react";
import { CreateRoomView } from "./components/CreateRoomView";
import { DareWheelView } from "./components/DareWheelView";
import { DestinationHero } from "./components/DestinationHero";
import { SPRING_SNAPPY } from "./components/FireMotion";
import { InsightsView } from "./components/InsightsView";
import { RoomWorkspace } from "./components/RoomWorkspace";
import { SquadMergeView } from "./components/SquadMergeView";
import {
  BUCKETLISTT_BASE,
  CITY_THEMES,
  MY_MEMBER_ID,
  REF_TAG,
  RSVP_REACTIONS,
  createCandidateSquad,
  createDefaultSnapshot,
  generateYearWeeks,
  scoreWeeks,
} from "./data/tripRoomData";
import type {
  ActivityName,
  CityName,
  DareWheelItem,
  DoubtKey,
  IcebreakerVotes,
  PageView,
  ReactionToast,
  TripRoomSnapshot,
  TripStage,
} from "./types";

const STORAGE_KEY = "triproom_snapshots_v1";
const THEME_KEY = "triproom_theme_v1";

function formatShortTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function loadSavedSnapshots(defaultSnap: TripRoomSnapshot): {
  rooms: Record<string, TripRoomSnapshot>;
  activeId: string;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as {
        rooms?: Record<string, TripRoomSnapshot>;
        activeId?: string;
      };
      if (parsed.rooms && Object.keys(parsed.rooms).length > 0) {
        const activeId =
          parsed.activeId && parsed.rooms[parsed.activeId]
            ? parsed.activeId
            : Object.keys(parsed.rooms)[0];
        return { rooms: parsed.rooms, activeId };
      }
    }
  } catch {
    // Fallback to default snapshot if localStorage is unavailable
  }
  return {
    rooms: { [defaultSnap.room.id]: defaultSnap },
    activeId: defaultSnap.room.id,
  };
}

export default function App() {
  const allWeeks = useMemo(() => generateYearWeeks(), []);
  const months = useMemo(
    () => Array.from(new Set(allWeeks.map((w) => w.monthKey))),
    [allWeeks]
  );

  const defaultSnapshot = useMemo(
    () => createDefaultSnapshot(allWeeks),
    [allWeeks]
  );

  const initialStore = useMemo(
    () => loadSavedSnapshots(defaultSnapshot),
    [defaultSnapshot]
  );

  const [snapshots, setSnapshots] = useState<Record<string, TripRoomSnapshot>>(
    initialStore.rooms
  );
  const [activeRoomId, setActiveRoomId] = useState<string>(
    initialStore.activeId
  );

  const [page, setPage] = useState<PageView>("room");
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });

  const [selectedMonth, setSelectedMonth] = useState<string>(months[0]);
  const [reactionToast, setReactionToast] = useState<ReactionToast | null>(null);
  const [selectedDoubt, setSelectedDoubt] = useState<DoubtKey | null>(null);
  const [incomingDare, setIncomingDare] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [showMergeModal, setShowMergeModal] = useState(false);
  const [chkNoSolo, setChkNoSolo] = useState(false);
  const [chkPublicMeet, setChkPublicMeet] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      // Ignore storage errors
    }
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ rooms: snapshots, activeId: activeRoomId })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [snapshots, activeRoomId]);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const dare = params.get("dare");
      if (dare) setIncomingDare(dare);
      const roomParam = params.get("room");
      if (roomParam && snapshots[roomParam]) {
        setActiveRoomId(roomParam);
      }
    } catch {
      // Ignore malformed URLs
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = snapshots[activeRoomId] ?? defaultSnapshot;
  const {
    room,
    members,
    avail,
    mergeStatus,
    safetyNote,
    icebreakerVotes,
    myPollChoice,
    lobbyMsgs,
    events,
    assignedDares = [],
    customDares = [],
  } = current;

  const updateCurrent = (
    updater: (prev: TripRoomSnapshot) => TripRoomSnapshot
  ) => {
    setSnapshots((prevAll) => {
      const existing = prevAll[activeRoomId] ?? defaultSnapshot;
      return {
        ...prevAll,
        [activeRoomId]: updater(existing),
      };
    });
  };

  const logEvent = (type: string, detail?: string) => {
    updateCurrent((prev) => ({
      ...prev,
      events: [
        ...prev.events,
        {
          id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          type,
          detail,
          timestamp: `Today, ${formatShortTime()}`,
        },
      ],
    }));
  };

  const me =
    members.find((m) => m.id === MY_MEMBER_ID) ?? members[members.length - 1];

  const scoredWeeks = useMemo(
    () => scoreWeeks(allWeeks, members, avail),
    [allWeeks, members, avail]
  );

  const bestWeek = scoredWeeks[0];
  const runnerUp = scoredWeeks[1];
  const inMembers = members.filter((m) => m.status === "in");
  const inCount = inMembers.length;
  const inFreeBest = inMembers.filter((m) => bestWeek.freeIds.has(m.id)).length;
  const totalActive = members.filter((m) => m.status !== "out").length;

  const stage: TripStage =
    inCount >= room.core_min && inFreeBest >= room.core_min
      ? "ON"
      : inCount >= room.core_min
      ? "Almost"
      : "Planning";

  const theme = CITY_THEMES[room.city] ?? CITY_THEMES.Rishikesh;
  const candidateSquad = useMemo(() => createCandidateSquad(allWeeks), [allWeeks]);
  const isSoloRisk = inCount < 2 || candidateSquad.size < 2;

  const shiftCandidate = runnerUp
    ? members.find(
        (m) =>
          m.status === "in" &&
          runnerUp.freeIds.has(m.id) &&
          !bestWeek.freeIds.has(m.id)
      )
    : undefined;

  const likelihoodPairs = members.filter(
    (m) => m.likelihood_before != null && m.likelihood_after != null
  );
  const avgDelta = likelihoodPairs.length
    ? (
        likelihoodPairs.reduce(
          (acc, m) => acc + ((m.likelihood_after ?? 0) - (m.likelihood_before ?? 0)),
          0
        ) / likelihoodPairs.length
      ).toFixed(2)
    : "0.00";

  const roomUrl = `${window.location.origin}${window.location.pathname}?room=${room.id}`;
  const citySlug = room.city.toLowerCase().replace(/\s+/g, "-");
  const actSlug = room.activity.toLowerCase().replace(/\s+/g, "-");
  const bucketlisttActUrl = `${BUCKETLISTT_BASE}/${citySlug}/${actSlug}?ref=${REF_TAG}`;

  const lockedWeekLabel = room.locked_week
    ? allWeeks.find((w) => w.week_start === room.locked_week)?.label ?? null
    : null;

  const handleRsvp = (status: "in" | "maybe" | "out", reason?: DoubtKey) => {
    const prevStatus = me.status;
    updateCurrent((prev) => {
      const nextEvents = [
        ...prev.events,
        {
          id: `ev_${Date.now()}_rsvp`,
          type: "status_set",
          detail: `${me.name} → ${status}`,
          timestamp: `Today, ${formatShortTime()}`,
        },
      ];
      if ((prevStatus === "maybe" || prevStatus === "out") && status === "in") {
        nextEvents.push({
          id: `ev_${Date.now()}_conv`,
          type: "converted",
          detail: `${me.name} converted from ${prevStatus} to in`,
          timestamp: `Today, ${formatShortTime()}`,
        });
      }
      return {
        ...prev,
        members: prev.members.map((m) =>
          m.id === MY_MEMBER_ID
            ? {
                ...m,
                status,
                reason: status === "maybe" ? reason ?? m.reason : undefined,
                likelihood_after:
                  status === "in"
                    ? Math.max(m.likelihood_after ?? 4, 5)
                    : m.likelihood_after,
              }
            : m
        ),
        events: nextEvents,
      };
    });

    const pool = RSVP_REACTIONS[status];
    setReactionToast({
      status,
      text: pool[Math.floor(Math.random() * pool.length)],
    });
  };

  const handleCycleWeek = (weekStart: string) => {
    updateCurrent((prev) => {
      const existing = prev.avail.find(
        (a) => a.member_id === MY_MEMBER_ID && a.week_start === weekStart
      );
      let nextAvail = prev.avail;
      if (!existing) {
        nextAvail = [
          ...prev.avail,
          { member_id: MY_MEMBER_ID, week_start: weekStart, state: "free" },
        ];
      } else if (existing.state === "free") {
        nextAvail = prev.avail.map((a) =>
          a.member_id === MY_MEMBER_ID && a.week_start === weekStart
            ? { ...a, state: "ifneeded" }
            : a
        );
      } else {
        nextAvail = prev.avail.filter(
          (a) => !(a.member_id === MY_MEMBER_ID && a.week_start === weekStart)
        );
      }

      return {
        ...prev,
        avail: nextAvail,
        events: [
          ...prev.events,
          {
            id: `ev_${Date.now()}_cal`,
            type: "calendar_finished",
            detail: `Updated week ${weekStart}`,
            timestamp: `Today, ${formatShortTime()}`,
          },
        ],
      };
    });
  };

  const handleMarkMonthFree = () => {
    const monthWeeks = allWeeks.filter((w) => w.monthKey === selectedMonth);
    updateCurrent((prev) => {
      const filtered = prev.avail.filter(
        (a) =>
          !(
            a.member_id === MY_MEMBER_ID &&
            monthWeeks.some((mw) => mw.week_start === a.week_start)
          )
      );
      return {
        ...prev,
        avail: [
          ...filtered,
          ...monthWeeks.map((mw) => ({
            member_id: MY_MEMBER_ID,
            week_start: mw.week_start,
            state: "free" as const,
          })),
        ],
        events: [
          ...prev.events,
          {
            id: `ev_${Date.now()}_mfree`,
            type: "calendar_finished",
            detail: `Marked ${selectedMonth} free`,
            timestamp: `Today, ${formatShortTime()}`,
          },
        ],
      };
    });
  };

  const handleClearMonth = () => {
    const monthWeeks = allWeeks.filter((w) => w.monthKey === selectedMonth);
    updateCurrent((prev) => ({
      ...prev,
      avail: prev.avail.filter(
        (a) =>
          !(
            a.member_id === MY_MEMBER_ID &&
            monthWeeks.some((mw) => mw.week_start === a.week_start)
          )
      ),
    }));
  };

  const handleToggleLockWeek = (weekStart: string) => {
    updateCurrent((prev) => {
      const locking = prev.room.locked_week !== weekStart;
      return {
        ...prev,
        room: {
          ...prev.room,
          locked_week: locking ? weekStart : null,
        },
        events: [
          ...prev.events,
          {
            id: `ev_${Date.now()}_lock`,
            type: locking ? "week_locked" : "week_unlocked",
            detail: weekStart,
            timestamp: `Today, ${formatShortTime()}`,
          },
        ],
      };
    });
  };

  const handleAcceptMerge = (e: FormEvent) => {
    e.preventDefault();
    if (isSoloRisk || !chkNoSolo || !chkPublicMeet) return;
    setShowMergeModal(false);

    updateCurrent((prev) => {
      const existingIds = new Set(prev.members.map((m) => m.id));
      const additions = candidateSquad.members.filter(
        (cm) => !existingIds.has(cm.id)
      );
      const nextMembers = [...prev.members, ...additions];
      const nextAvail = [
        ...prev.avail,
        ...additions.map((cm) => ({
          member_id: cm.id,
          week_start: candidateSquad.shared_week,
          state: "free" as const,
        })),
      ];
      const meetPoint = prev.safetyNote.trim() || theme.basecampPoint;

      return {
        ...prev,
        mergeStatus: "accepted",
        members: nextMembers,
        avail: nextAvail,
        room: {
          ...prev.room,
          size: Math.max(prev.room.size, nextMembers.length),
        },
        lobbyMsgs: [
          {
            id: `msg_sys_${Date.now()}`,
            sender: "Safety System",
            text: `Both hosts signed the Safety Declaration (No-Solo Verified). Meet point: ${meetPoint}`,
            timestamp: formatShortTime(),
            isSystem: true,
          },
          ...prev.lobbyMsgs,
        ],
        events: [
          ...prev.events,
          {
            id: `ev_${Date.now()}_merge`,
            type: "merge_accepted",
            detail: `Merged with ${candidateSquad.squadName}`,
            timestamp: `Today, ${formatShortTime()}`,
          },
        ],
      };
    });
  };

  const handleVoteIcebreaker = (choice: keyof IcebreakerVotes) => {
    updateCurrent((prev) => {
      const nextVotes = { ...prev.icebreakerVotes };
      if (prev.myPollChoice) {
        nextVotes[prev.myPollChoice] = Math.max(0, nextVotes[prev.myPollChoice] - 1);
      }
      nextVotes[choice] = nextVotes[choice] + 1;
      return {
        ...prev,
        icebreakerVotes: nextVotes,
        myPollChoice: choice,
        events: [
          ...prev.events,
          {
            id: `ev_${Date.now()}_poll`,
            type: "icebreaker_voted",
            detail: choice,
            timestamp: `Today, ${formatShortTime()}`,
          },
        ],
      };
    });
  };

  const handleSendMessage = (text: string) => {
    updateCurrent((prev) => ({
      ...prev,
      lobbyMsgs: [
        ...prev.lobbyMsgs,
        {
          id: `msg_${Date.now()}`,
          sender: me.name,
          text,
          timestamp: formatShortTime(),
        },
      ],
    }));
  };

  const handleCreateRoom = (payload: {
    name: string;
    activity: ActivityName;
    city: CityName;
    size: number;
    core_min: number;
    hostName: string;
  }) => {
    const newId = `room_${Date.now()}`;
    const freshSnap: TripRoomSnapshot = {
      room: {
        id: newId,
        name: payload.name,
        activity: payload.activity,
        city: payload.city,
        size: payload.size,
        core_min: payload.core_min,
        locked_week: null,
        created_at: new Date().toISOString(),
      },
      members: [
        {
          id: MY_MEMBER_ID,
          name: `${payload.hostName} (Host)`,
          status: "in",
          isHost: true,
          likelihood_before: 4,
          likelihood_after: 5,
        },
      ],
      avail: [],
      mergeStatus: "offered",
      safetyNote: "",
      icebreakerVotes: { rafting: 3, bungee: 1, camping: 2 },
      myPollChoice: null,
      lobbyMsgs: [
        {
          id: `msg_init_${Date.now()}`,
          sender: "Aditya (Pune)",
          text: `Hey ${payload.hostName}! Safety declaration signed — stoked our squads merged for ${payload.city}!`,
          timestamp: formatShortTime(),
        },
      ],
      events: [
        {
          id: `ev_${Date.now()}_create`,
          type: "room_created",
          detail: `${payload.name} (${payload.city})`,
          timestamp: `Today, ${formatShortTime()}`,
        },
      ],
    };

    setSnapshots((prev) => ({ ...prev, [newId]: freshSnap }));
    setActiveRoomId(newId);
    setChkNoSolo(false);
    setChkPublicMeet(false);
    setReactionToast(null);
    setSelectedDoubt(null);
    setPage("room");
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(roomUrl);
    } catch {
      // Fallback if clipboard API blocked
    }
    setCopiedInvite(true);
    logEvent("invite_copied", room.name);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const handleResetDemo = () => {
    const fresh = createDefaultSnapshot(allWeeks);
    setSnapshots({ [fresh.room.id]: fresh });
    setActiveRoomId(fresh.room.id);
    setReactionToast(null);
    setSelectedDoubt(null);
    setIncomingDare(null);
    setChkNoSolo(false);
    setChkPublicMeet(false);
    setPage("room");
  };

  const navItems: { id: PageView; label: string }[] = [
    { id: "room", label: "Room" },
    { id: "dare-wheel", label: "Dare Wheel" },
    { id: "merge", label: "Squad Merge" },
    { id: "insights", label: "Insights" },
    { id: "create", label: "Create Room" },
  ];

  return (
    <div
      className="min-h-screen transition-colors duration-200 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
      style={!dark ? { backgroundColor: theme.bgLight } : undefined}
    >
      <header className="sticky top-0 z-30 border-b border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 h-16">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05, x: 2 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={() => setPage("room")}
            className="font-display text-lg font-extrabold tracking-tight text-red-600 dark:text-red-500 whitespace-nowrap shrink-0"
          >
            Trip Room
          </motion.button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = page === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -2, scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setPage(item.id)}
                  className={`relative py-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "text-slate-950 dark:text-white font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="activeNavUnderline"
                      transition={SPRING_SNAPPY}
                      className="bg-red-600 absolute inset-x-0 bottom-0 h-0.5 rounded-full"
                    />
                  )}
                </motion.button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_SNAPPY}
              onClick={handleCopyInvite}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 whitespace-nowrap shrink-0"
            >
              {copiedInvite ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Invite Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Copy Invite</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="flex md:hidden items-center justify-between border-t border-slate-100 dark:border-slate-800 px-3 py-1.5 overflow-x-auto gap-1"
        >
          {navItems.map((item) => {
            const active = page === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_SNAPPY}
                onClick={() => setPage(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                {item.label}
              </motion.button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${page}-${activeRoomId}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {page === "room" && (
              <>
                <DestinationHero
                  room={room}
                  theme={theme}
                  stage={stage}
                  inCount={inCount}
                  inFreeBest={inFreeBest}
                  totalMembers={members.length}
                  bestWeek={bestWeek}
                  lockedWeekLabel={lockedWeekLabel}
                  dark={dark}
                  onToggleDark={() => setDark((d) => !d)}
                  onGoToMerge={() => setPage("merge")}
                  mergeAccepted={mergeStatus === "accepted"}
                />

                <RoomWorkspace
                  room={room}
                  me={me}
                  members={members}
                  avail={avail}
                  allWeeks={allWeeks}
                  months={months}
                  selectedMonth={selectedMonth}
                  onSelectMonth={setSelectedMonth}
                  scoredWeeks={scoredWeeks}
                  bestWeek={bestWeek}
                  runnerUp={runnerUp}
                  shiftCandidate={shiftCandidate}
                  totalActive={totalActive}
                  inCount={inCount}
                  inFreeBest={inFreeBest}
                  reactionToast={reactionToast}
                  onDismissToast={() => setReactionToast(null)}
                  selectedDoubt={selectedDoubt}
                  onSelectDoubt={setSelectedDoubt}
                  incomingDare={incomingDare}
                  onAcceptIncomingDare={() => {
                    setIncomingDare(null);
                    logEvent("dare_accepted", "Accepted squad dare");
                    handleRsvp("in");
                  }}
                  onDismissIncomingDare={() => setIncomingDare(null)}
                  onRsvp={handleRsvp}
                  onUpdateMyName={(name) =>
                    updateCurrent((prev) => ({
                      ...prev,
                      members: prev.members.map((m) =>
                        m.id === MY_MEMBER_ID ? { ...m, name } : m
                      ),
                    }))
                  }
                  onCycleWeek={handleCycleWeek}
                  onMarkMonthFree={handleMarkMonthFree}
                  onClearMonth={handleClearMonth}
                  onToggleLockWeek={handleToggleLockWeek}
                  onAddFriend={(name) => {
                    updateCurrent((prev) => ({
                      ...prev,
                      members: [
                        ...prev.members,
                        {
                          id: `m_${Date.now()}`,
                          name,
                          status: null,
                        },
                      ],
                      events: [
                        ...prev.events,
                        {
                          id: `ev_${Date.now()}_add`,
                          type: "member_invited",
                          detail: name,
                          timestamp: `Today, ${formatShortTime()}`,
                        },
                      ],
                    }));
                  }}
                  onPreviewDare={(dareText) => setIncomingDare(dareText)}
                  onOpenDareWheel={() => setPage("dare-wheel")}
                  onLogEvent={logEvent}
                  bucketlisttActUrl={bucketlisttActUrl}
                  roomUrl={roomUrl}
                />
              </>
            )}

            {page === "dare-wheel" && (
              <DareWheelView
                room={room}
                members={members}
                assignedDares={assignedDares}
                customDares={customDares}
                roomUrl={roomUrl}
                onAssignDare={({ fromId, fromName, toId, toName, dare }) => {
                  updateCurrent((prev) => ({
                    ...prev,
                    assignedDares: [
                      {
                        id: `ad_${Date.now()}`,
                        fromId,
                        fromName,
                        toId,
                        toName,
                        shortLabel: dare.shortLabel,
                        category: dare.category,
                        prompt: dare.prompt,
                        status: "pending",
                        timestamp: formatShortTime(),
                      },
                      ...(prev.assignedDares ?? []),
                    ],
                    events: [
                      ...prev.events,
                      {
                        id: `ev_${Date.now()}_wheel`,
                        type: "dare_wheel_spun",
                        detail: `${fromName} → ${toName}: ${dare.shortLabel}`,
                        timestamp: `Today, ${formatShortTime()}`,
                      },
                    ],
                  }));
                }}
                onUpdateDareStatus={(dareId, status) => {
                  updateCurrent((prev) => ({
                    ...prev,
                    assignedDares: (prev.assignedDares ?? []).map((d) =>
                      d.id === dareId ? { ...d, status } : d
                    ),
                    events: [
                      ...prev.events,
                      {
                        id: `ev_${Date.now()}_dstat`,
                        type: `dare_${status}`,
                        detail: `Updated dare status to ${status}`,
                        timestamp: `Today, ${formatShortTime()}`,
                      },
                    ],
                  }));
                }}
                onDeleteAssignedDare={(dareId) => {
                  updateCurrent((prev) => ({
                    ...prev,
                    assignedDares: (prev.assignedDares ?? []).filter(
                      (d) => d.id !== dareId
                    ),
                  }));
                }}
                onAddCustomDare={(item: DareWheelItem) => {
                  updateCurrent((prev) => ({
                    ...prev,
                    customDares: [...(prev.customDares ?? []), item],
                    events: [
                      ...prev.events,
                      {
                        id: `ev_${Date.now()}_cdare`,
                        type: "custom_dare_added",
                        detail: item.shortLabel,
                        timestamp: `Today, ${formatShortTime()}`,
                      },
                    ],
                  }));
                }}
                onRemoveCustomDare={(id) => {
                  updateCurrent((prev) => ({
                    ...prev,
                    customDares: (prev.customDares ?? []).filter((d) => d.id !== id),
                  }));
                }}
                onTriggerDareBanner={(dareText) => {
                  setIncomingDare(dareText);
                  setPage("room");
                }}
                onLogEvent={logEvent}
              />
            )}

            {page === "merge" && (
              <SquadMergeView
                room={room}
                theme={theme}
                inCount={inCount}
                candidateSquad={candidateSquad}
                isSoloRisk={isSoloRisk}
                mergeStatus={mergeStatus}
                showMergeModal={showMergeModal}
                onOpenMergeModal={() => setShowMergeModal(true)}
                onCloseMergeModal={() => setShowMergeModal(false)}
                onDeclineMerge={() =>
                  updateCurrent((prev) => ({ ...prev, mergeStatus: "declined" }))
                }
                onResetMergeOffer={() =>
                  updateCurrent((prev) => ({ ...prev, mergeStatus: "offered" }))
                }
                chkNoSolo={chkNoSolo}
                onToggleNoSolo={setChkNoSolo}
                chkPublicMeet={chkPublicMeet}
                onTogglePublicMeet={setChkPublicMeet}
                safetyNote={safetyNote}
                onChangeSafetyNote={(v) =>
                  updateCurrent((prev) => ({ ...prev, safetyNote: v }))
                }
                onAcceptMerge={handleAcceptMerge}
                icebreakerVotes={icebreakerVotes}
                myPollChoice={myPollChoice}
                onVoteIcebreaker={handleVoteIcebreaker}
                lobbyMsgs={lobbyMsgs}
                onSendMessage={handleSendMessage}
              />
            )}

            {page === "insights" && (
              <InsightsView
                room={room}
                stage={stage}
                members={members}
                me={me}
                inCount={inCount}
                inFreeBest={inFreeBest}
                bestWeek={bestWeek}
                avgDelta={avgDelta}
                events={events}
                onUpdateMyLikelihood={(field, value) =>
                  updateCurrent((prev) => ({
                    ...prev,
                    members: prev.members.map((m) =>
                      m.id === MY_MEMBER_ID ? { ...m, [field]: value } : m
                    ),
                  }))
                }
                onResetDemo={handleResetDemo}
              />
            )}

            {page === "create" && (
              <CreateRoomView
                savedRooms={Object.values(snapshots).map((s) => s.room)}
                activeRoomId={activeRoomId}
                onCreateRoom={handleCreateRoom}
                onSwitchRoom={(id) => {
                  setActiveRoomId(id);
                  setPage("room");
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="mx-auto max-w-6xl px-4 sm:px-6 py-8 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>Trip Room · Group adventure planning powered by Bucketlistt links</span>
        <motion.a
          href={`${BUCKETLISTT_BASE}?ref=${REF_TAG}`}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ x: 3 }}
          transition={SPRING_SNAPPY}
          className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
        >
          Explore adventures on Bucketlistt
        </motion.a>
      </footer>
    </div>
  );
}
