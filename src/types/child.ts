export type MascotType = "GIRAFFE" | "DINO" | "KOALA";

export type GameMode = "TEAJI" | "FEED_MASCOT" | "COLOR_TRAIN";

export type LeaderboardPeriod = "week" | "month" | "all";

export interface GameSessionRecord {
  id: string;
  childId: string;
  gameMode: GameMode;
  score: number;
  maxScore: number;
  accuracy: number;
  durationSeconds: number;
  starsEarned: number;
  playedAt: string;
}

export interface ObservationNoteRecord {
  id: string;
  childId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface ChildProfile {
  id: string;
  userId: string;
  name: string;
  age: number;
  mascot: MascotType;
  level: number;
  starsWeek: number;
  starsMonth: number;
  starsAll: number;
  streak: number;
  dailyMinutes: number;
  dailyLimit: number;
  motorikScore: number;
  fokusScore: number;
  sekuensiasiScore: number;
  warnaScore: number;
  interests: string[];
  unlockedBadges: string[];
  sessions: GameSessionRecord[];
  observationNotes: ObservationNoteRecord[];
}

export interface LeaderboardRow {
  rank: number;
  id: string;
  name: string;
  age: number;
  mascot: MascotType;
  level: number;
  streak: number;
  stars: number;
  unlockedBadges: string[];
}

export interface ParentSetting {
  id: string;
  userId: string;
  dailyLimitMinutes: number;
  soundEnabled: boolean;
  voiceoverEnabled: boolean;
  parentPinEnabled: boolean;
  parentPin: string;
}

export interface DeviceReadiness {
  appMode?: "demo" | "production";
  mqttConnected: boolean;
  hardwareOnline?: boolean;
  lastHeartbeatAt?: string | null;
  devices: Array<{
    key: string;
    name: string;
    modes: GameMode[];
    status: "READY" | "STANDBY" | "OFFLINE" | "COMING_SOON";
  }>;
}
