import type {
  ActivityName,
  AvailabilityEntry,
  CityName,
  CityThemeConfig,
  DoubtKey,
  Member,
  ScoredWeek,
  TripRoomSnapshot,
  WeekInfo,
} from "../types";

export const BUCKETLISTT_BASE = "https://bucketlistt.com";
export const REF_TAG = "TRIPROOM";
export const MY_MEMBER_ID = "m_guest";

export const ACTIVITIES: ActivityName[] = [
  "Rafting",
  "Bungee",
  "Paragliding",
  "Safari",
  "Hot Air Balloon",
  "Kayaking",
];

export const CITY_THEMES: Record<CityName, CityThemeConfig> = {
  Rishikesh: {
    name: "Rishikesh",
    region: "Uttarakhand",
    tagline: "Grade III–IV Ganges rapids, Himalayan bungee platforms, and riverside camps.",
    bgLight: "#F6FAF9",
    fallbackGradient: "from-teal-900 via-emerald-900 to-slate-900",
    imageUrl: "/src/assets/images/city_rishikesh_rafting_1797083200653.jpg",
    defaultActivity: "Rafting",
    basecampPoint: "Shivpuri Rafting Point Check-in Desk",
    avgBudgetPerPerson: "INR 3,800 – 5,500",
  },
  Tehri: {
    name: "Tehri",
    region: "Uttarakhand",
    tagline: "High-altitude paragliding flights and emerald water sports over Tehri Lake.",
    bgLight: "#F5F8FC",
    fallbackGradient: "from-sky-900 via-cyan-900 to-slate-900",
    imageUrl: "/src/assets/images/city_tehri_paragliding_1797083200367.jpg",
    defaultActivity: "Paragliding",
    basecampPoint: "Koti Colony Floating Marina Gate",
    avgBudgetPerPerson: "INR 4,500 – 6,800",
  },
  Mussoorie: {
    name: "Mussoorie",
    region: "Uttarakhand",
    tagline: "Ridge trails above the winter line, valley ziplines, and pine-forest stays.",
    bgLight: "#F6F8F7",
    fallbackGradient: "from-slate-800 via-emerald-950 to-slate-900",
    imageUrl: "/src/assets/images/city_mussoorie_hills_1797083200524.jpg",
    defaultActivity: "Paragliding",
    basecampPoint: "George Everest Base Trailhead",
    avgBudgetPerPerson: "INR 3,500 – 5,200",
  },
  Jaipur: {
    name: "Jaipur",
    region: "Rajasthan",
    tagline: "Sunrise hot air balloon ascents over Aravalli ramparts and desert trails.",
    bgLight: "#FCF8F3",
    fallbackGradient: "from-amber-900 via-orange-950 to-slate-900",
    imageUrl: "/src/assets/images/city_jaipur_balloons_1797083199921.jpg",
    defaultActivity: "Hot Air Balloon",
    basecampPoint: "Amer Launch Ground Check-in",
    avgBudgetPerPerson: "INR 6,500 – 9,500",
  },
  "Mount Abu": {
    name: "Mount Abu",
    region: "Rajasthan",
    tagline: "Granite boulder scrambling, sunset kayaking on Nakki Lake, and starry hill camps.",
    bgLight: "#F8F6FB",
    fallbackGradient: "from-indigo-950 via-slate-900 to-stone-900",
    imageUrl: "/src/assets/images/city_mount_abu_lake_1797083202327.jpg",
    defaultActivity: "Kayaking",
    basecampPoint: "Nakki Lake East Jetty Desk",
    avgBudgetPerPerson: "INR 3,200 – 4,900",
  },
  "Jim Corbett": {
    name: "Jim Corbett",
    region: "Uttarakhand",
    tagline: "Open-top dawn Gypsy safaris through Dhikala and Bijrani sal grasslands.",
    bgLight: "#F5F9F4",
    fallbackGradient: "from-emerald-950 via-stone-900 to-slate-950",
    imageUrl: "/src/assets/images/city_jim_corbett_safari_1797083202046.jpg",
    defaultActivity: "Safari",
    basecampPoint: "Amdanda Gate Verified Safari Desk",
    avgBudgetPerPerson: "INR 4,800 – 7,200",
  },
};

export const RSVP_REACTIONS: Record<"in" | "maybe" | "out", string[]> = {
  in: [
    "LEGEND UNLOCKED! Bag pack kar le, ab koi bahana nahi chalega!",
    "BOOM! Squad ka energy level abhi 200% ho gaya hai!",
    "Official announcement: Tu ab trip ka VIP member hai. No backing out!",
  ],
  maybe: [
    "‘Maybe’ ka matlab 90% Haan hota hai! 10% deke seat lock kar, FOMO mat le!",
    "Arre soch mat bhai, Goa plan nahi hai jo cancel hoga — yeh asli adventure hai!",
    "Hum sab jaante hain tu end mein aayega hi, abhi ‘I’m in’ daba ke hero ban ja!",
  ],
  out: [
    "Rehne de bhai, ghar baith ke humari Instagram stories dekh ke jalna!",
    "Kya baat kar raha hai?! Tere bina photo mein mazaa kaise aayega? Ek baar aur soch le!",
    "Breaking News: Ek dost ne comfort zone chun liya! Abhi bhi time hai ‘I’m in’ dabane ka!",
  ],
};

export const DOUBT_OPTIONS: Record<
  DoubtKey,
  { label: string; headline: string; answer: string; actionLabel: string }
> = {
  Money: {
    label: "Budget / Cost",
    headline: "Split stay + group discount brings per-person cost down 18–25%.",
    answer:
      "Once the squad hits core minimum (or merges with a verified crew), shared transport and Bucketlistt group slots cut individual outlay sharply. You pay only after the week is locked.",
    actionLabel: "Budget works — set me to I’m in",
  },
  Dates: {
    label: "Date Clash",
    headline: "You don’t need a fixed date yet — mark flexible weeks below.",
    answer:
      "Trip Room scores all 52 weeks across the squad and weights ‘Free’ and ‘If Needed’ slots automatically so the winning weekend maximizes committed overlap.",
    actionLabel: "Got it — count me in & pick weeks",
  },
  Leave: {
    label: "Work / Parents",
    headline: "Weekend-first scheduling keeps Monday leave optional.",
    answer:
      "Most Bucketlistt adventures run Friday night to Sunday night. Once the host locks a week, you get a clean itinerary card with verified operator details to share at home or work.",
    actionLabel: "Weekend works — set me to I’m in",
  },
  Safety: {
    label: "Operator Safety",
    headline: "Verified operators + mandatory No-Solo check-in protocol.",
    answer:
      "Every linked Bucketlistt adventure uses certified guides and safety gear. Squad merges enforce a signed No-Solo Declaration and public basecamp check-in.",
    actionLabel: "Reassured — set me to I’m in",
  },
  Squad: {
    label: "Who’s Actually Going?",
    headline: "Trip only locks once the core minimum says ‘I’m in’.",
    answer:
      "No awkward two-person cancellations. The room moves from Planning to ON only when enough confirmed friends share the exact same week.",
    actionLabel: "Count me in for the core squad",
  },
};

export const DARE_TEMPLATES = [
  "Beta Goa 3 saal se cancel ho raha hai — is baar Rishikesh cancel kiya toh chai tera bill!",
  "Core group almost locked hai. ‘I’m in’ daba de warna group photo mein tujhe Photoshop kar denge!",
  "2 minute lagte hain week mark karne mein. Comfort zone chhod aur squad join kar!",
];

export const DEFAULT_DARE_WHEEL_ITEMS: import("../types").DareWheelItem[] = [
  {
    id: "dare_chai",
    shortLabel: "Chai & Maggi Bill",
    category: "Food Stake",
    prompt:
      "24 ghante mein apni free week mark nahi ki toh pure squad ka roadside chai-Maggi bill tere naam!",
    color: "#DC2626",
  },
  {
    id: "dare_goa",
    shortLabel: "Goa Curse Breaker",
    category: "Squad Honor",
    prompt:
      "3 saal se Goa WhatsApp group sirf ‘plan banate hain’ pe atka hai. Is baar ‘I’m in’ daba ke curse tod de!",
    color: "#0F766E",
  },
  {
    id: "dare_jump",
    shortLabel: "First Jump Captain",
    category: "Adventure",
    prompt:
      "Cliff jump ya bungee platform pe sabse pehla turn tera hoga — squad ka official bravery captain unlocked!",
    color: "#D97706",
  },
  {
    id: "dare_dj",
    shortLabel: "90s Sad Songs DJ",
    category: "Road Trip",
    prompt:
      "Agar tune ‘Maybe’ chhoda nahi, toh 6 ghante highway drive mein teri playlist banned aur sirf 90s sad songs chalenge!",
    color: "#1D4ED8",
  },
  {
    id: "dare_photo",
    shortLabel: "Photoshop Penalty",
    category: "FOMO Tax",
    prompt:
      "‘I’m in’ nahi dabaya toh trip ki har Instagram photo mein tera face awkwardly Photoshop karke post kar denge!",
    color: "#7C3AED",
  },
  {
    id: "dare_alarm",
    shortLabel: "5:30 AM Alarm Duty",
    category: "Camp Duty",
    prompt:
      "Sunrise activity ke liye sabko uthana teri duty — aur agar tu khud late utha toh sabke parathe tera treat!",
    color: "#047857",
  },
  {
    id: "dare_bonfire",
    shortLabel: "Bonfire Solo Song",
    category: "Campfire",
    prompt:
      "Bonfire night pe bina mike aur bina lyrics dekhe pehla Bollywood gaana tu gayega — no backing out!",
    color: "#BE123C",
  },
  {
    id: "dare_vip",
    shortLabel: "Zero-Excuse VIP",
    category: "Commit Now",
    prompt:
      "Office leave ho ya parents ki permission — aaj shaam tak sort kar aur apni best week lock kar de, legend!",
    color: "#334155",
  },
];

export function generateYearWeeks(): WeekInfo[] {
  const weeks: WeekInfo[] = [];
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const startMon = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + diffToMon
  );

  for (let i = 0; i < 52; i++) {
    const mon = new Date(startMon);
    mon.setDate(startMon.getDate() + i * 7);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    const iso = mon.toISOString().split("T")[0];
    const monMonth = mon.toLocaleString("en-US", { month: "short" });
    const sunMonth = sun.toLocaleString("en-US", { month: "short" });
    const monthKey = mon.toLocaleString("en-US", {
      month: "short",
      year: "numeric",
    });
    const label = `${mon.getDate()} ${monMonth} – ${sun.getDate()} ${sunMonth}`;
    const shortRange =
      monMonth === sunMonth
        ? `${mon.getDate()}–${sun.getDate()} ${monMonth}`
        : `${mon.getDate()} ${monMonth} – ${sun.getDate()} ${sunMonth}`;
    weeks.push({ index: i, week_start: iso, monthKey, label, shortRange });
  }
  return weeks;
}

export function scoreWeeks(
  allWeeks: WeekInfo[],
  members: Member[],
  avail: AvailabilityEntry[]
): ScoredWeek[] {
  const active = members.filter((m) => m.status !== "out");
  return allWeeks
    .map((w) => {
      let score = 0;
      let canMakeItCount = 0;
      let freeCount = 0;
      let ifNeededCount = 0;
      let inFreeCount = 0;
      const freeIds = new Set<string>();

      active.forEach((m) => {
        const entry = avail.find(
          (a) => a.member_id === m.id && a.week_start === w.week_start
        );
        if (entry) {
          canMakeItCount++;
          freeIds.add(m.id);
          if (entry.state === "free") freeCount++;
          else ifNeededCount++;
          if (m.status === "in") inFreeCount++;
          const base = entry.state === "free" ? 1 : 0.5;
          const mult = m.status === "in" ? 2 : 1;
          score += base * mult;
        }
      });

      score = Math.max(0, score - w.index * 0.05);
      return {
        ...w,
        score,
        canMakeItCount,
        freeCount,
        ifNeededCount,
        inFreeCount,
        freeIds,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function createCandidateSquad(allWeeks: WeekInfo[]) {
  const sharedWeek = allWeeks[1] ?? allWeeks[0];
  return {
    squadName: "Pune Weekend Crew",
    originCity: "Pune",
    size: 4,
    verifiedHost: "Aditya Kulkarni",
    shared_week: sharedWeek.week_start,
    shared_week_label: sharedWeek.label,
    members: [
      {
        id: "m_p1",
        name: "Aditya (Pune)",
        status: "in" as const,
        isMergedCrew: true,
        likelihood_before: 4,
        likelihood_after: 5,
      },
      {
        id: "m_p2",
        name: "Riya (Pune)",
        status: "in" as const,
        isMergedCrew: true,
        likelihood_before: 3,
        likelihood_after: 5,
      },
      {
        id: "m_p3",
        name: "Omkar (Pune)",
        status: "in" as const,
        isMergedCrew: true,
        likelihood_before: 3,
        likelihood_after: 4,
      },
    ] satisfies Member[],
  };
}

export function createDefaultSnapshot(allWeeks: WeekInfo[]): TripRoomSnapshot {
  const w1 = allWeeks[1]?.week_start ?? allWeeks[0].week_start;
  const w2 = allWeeks[2]?.week_start ?? allWeeks[0].week_start;

  return {
    room: {
      id: "room_rishikesh_01",
      name: "Rishikesh Weekend Madness",
      activity: "Rafting",
      city: "Rishikesh",
      size: 8,
      core_min: 5,
      locked_week: null,
      created_at: new Date().toISOString(),
    },
    members: [
      {
        id: "m_1",
        name: "Aarav (Host)",
        status: "in",
        isHost: true,
        likelihood_before: 4,
        likelihood_after: 5,
      },
      {
        id: "m_2",
        name: "Rohan",
        status: "in",
        likelihood_before: 3,
        likelihood_after: 5,
      },
      {
        id: "m_3",
        name: "Aman",
        status: "in",
        likelihood_before: 3,
        likelihood_after: 4,
      },
      {
        id: "m_4",
        name: "Kabir",
        status: "maybe",
        reason: "Money",
        likelihood_before: 2,
        likelihood_after: 4,
      },
      { id: "m_5", name: "Sneha", status: null },
      { id: "m_6", name: "Vikram", status: null },
      {
        id: MY_MEMBER_ID,
        name: "You",
        status: null,
        likelihood_before: 2,
        likelihood_after: 4,
      },
    ],
    avail: [
      { member_id: "m_1", week_start: w1, state: "free" },
      { member_id: "m_2", week_start: w1, state: "free" },
      { member_id: "m_4", week_start: w1, state: "ifneeded" },
      { member_id: "m_1", week_start: w2, state: "free" },
      { member_id: "m_3", week_start: w2, state: "free" },
    ],
    mergeStatus: "offered",
    safetyNote: "",
    icebreakerVotes: { rafting: 3, bungee: 1, camping: 2 },
    myPollChoice: null,
    lobbyMsgs: [
      {
        id: "msg_initial_1",
        sender: "Aditya (Pune)",
        text: "Hey crew! Safety declaration signed — stoked our squads merged! Let us know if you want to coordinate the Shivpuri raft slot together.",
        timestamp: "10:15 AM",
      },
    ],
    events: [
      {
        id: "ev_1",
        type: "room_created",
        detail: "Rishikesh Weekend Madness",
        timestamp: "Today, 09:40",
      },
      {
        id: "ev_2",
        type: "link_opened",
        detail: "6 squad invites viewed",
        timestamp: "Today, 09:52",
      },
      {
        id: "ev_3",
        type: "status_set",
        detail: "Aarav, Rohan, Aman set I'm in",
        timestamp: "Today, 10:04",
      },
      {
        id: "ev_4",
        type: "calendar_finished",
        detail: "Initial week overlaps added",
        timestamp: "Today, 10:12",
      },
    ],
    assignedDares: [
      {
        id: "ad_seed_1",
        fromId: "m_1",
        fromName: "Aarav (Host)",
        toId: "m_4",
        toName: "Kabir",
        shortLabel: "Chai & Maggi Bill",
        category: "Food Stake",
        prompt:
          "24 ghante mein apni free week mark nahi ki toh pure squad ka roadside chai-Maggi bill tere naam!",
        status: "pending",
        timestamp: "10:18 AM",
      },
      {
        id: "ad_seed_2",
        fromId: "m_2",
        fromName: "Rohan",
        toId: "m_3",
        toName: "Aman",
        shortLabel: "First Jump Captain",
        category: "Adventure",
        prompt:
          "Cliff jump ya bungee platform pe sabse pehla turn tera hoga — squad ka official bravery captain unlocked!",
        status: "accepted",
        timestamp: "10:25 AM",
      },
    ],
    customDares: [],
  };
}
