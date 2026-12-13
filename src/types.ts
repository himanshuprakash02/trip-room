export type CityName =
  | "Rishikesh"
  | "Tehri"
  | "Mussoorie"
  | "Jaipur"
  | "Mount Abu"
  | "Jim Corbett";

export type ActivityName =
  | "Rafting"
  | "Bungee"
  | "Paragliding"
  | "Safari"
  | "Hot Air Balloon"
  | "Kayaking";

export type RsvpStatus = "in" | "maybe" | "out" | null;
export type AvailabilityState = "free" | "ifneeded";
export type TripStage = "Planning" | "Almost" | "ON";
export type PageView = "room" | "dare-wheel" | "merge" | "insights" | "create";
export type MergeStatus = "offered" | "accepted" | "declined";
export type DoubtKey = "Money" | "Dates" | "Leave" | "Safety" | "Squad";

export interface DareWheelItem {
  id: string;
  shortLabel: string;
  category: string;
  prompt: string;
  color: string;
  isCustom?: boolean;
}

export interface CityThemeConfig {
  name: CityName;
  region: string;
  tagline: string;
  bgLight: string;
  fallbackGradient: string;
  imageUrl: string;
  defaultActivity: ActivityName;
  basecampPoint: string;
  avgBudgetPerPerson: string;
}

export interface RoomData {
  id: string;
  name: string;
  activity: ActivityName;
  city: CityName;
  size: number;
  core_min: number;
  locked_week: string | null;
  created_at: string;
}

export interface Member {
  id: string;
  name: string;
  status: RsvpStatus;
  reason?: DoubtKey | string;
  likelihood_before?: number;
  likelihood_after?: number;
  isMergedCrew?: boolean;
  isHost?: boolean;
}

export interface AvailabilityEntry {
  member_id: string;
  week_start: string;
  state: AvailabilityState;
}

export interface WeekInfo {
  index: number;
  week_start: string;
  monthKey: string;
  label: string;
  shortRange: string;
}

export interface ScoredWeek extends WeekInfo {
  score: number;
  canMakeItCount: number;
  freeCount: number;
  ifNeededCount: number;
  inFreeCount: number;
  freeIds: Set<string>;
}

export interface LobbyMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
}

export interface EventRecord {
  id: string;
  type: string;
  detail?: string;
  timestamp: string;
}

export interface ReactionToast {
  status: Exclude<RsvpStatus, null>;
  text: string;
}

export interface IcebreakerVotes {
  rafting: number;
  bungee: number;
  camping: number;
}

export interface AssignedDare {
  id: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  shortLabel: string;
  category: string;
  prompt: string;
  status: "pending" | "accepted" | "completed";
  timestamp: string;
}

export interface TripRoomSnapshot {
  room: RoomData;
  members: Member[];
  avail: AvailabilityEntry[];
  mergeStatus: MergeStatus;
  safetyNote: string;
  icebreakerVotes: IcebreakerVotes;
  myPollChoice: keyof IcebreakerVotes | null;
  lobbyMsgs: LobbyMessage[];
  events: EventRecord[];
  assignedDares?: AssignedDare[];
  customDares?: DareWheelItem[];
}
