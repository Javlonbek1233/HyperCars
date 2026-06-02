export interface PerformanceStats {
  topSpeed: number; // in km/h
  acceleration: string; // e.g. "1.85s (0-100 km/h)"
  power: number; // in HP
  torque: number; // in Nm
  weight: number; // in kg
  downforce: number; // in kg at 300 km/h
}

export interface EngineDetails {
  type: string; // e.g. "6.5L V12 NA Hybrid", "8.0L W16 Quad-Turbo"
  transmission: string; // e.g. "8-Speed Dual-Clutch"
  propulsion: string; // e.g. "AWD with Front-Axle Vectoring"
  rpmLimit: number;
  idleRpm: number;
}

export interface Supercar {
  id: string;
  name: string;
  codename: string;
  brand: string;
  year: number;
  price: number; // in USD
  category: "Classic Rarity" | "Ultimate Hyper" | "Futuristic Concept" | "Track Monster";
  tagline: string;
  description: string;
  stats: PerformanceStats;
  engine: EngineDetails;
  aerodynamics: string;
  chassis: string;
  colors: { name: string; hex: string }[];
  accentColors: { name: string; hex: string }[];
  wheels: { name: string; type: string }[];
  neonGlows: { name: string; hex: string }[];
  imagePrompt: string; // For generating detailed contextual prompts
}

export interface ConfiguredCar {
  id: string;
  baseCarId: string;
  customName: string;
  exteriorColor: string; // hex
  accentColor: string; // hex
  wheelType: string;
  neonColor: string; // hex
  hasSpoiler: boolean;
  carbonPackage: boolean;
  timestamp: number;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  timestamp: number;
}

export interface BookingSlot {
  id: string;
  carId: string;
  trackName: string;
  date: string;
  timeSlot: string;
  telemetryMode: "Telemetry Logging" | "Pro-Coach Assist" | "Maximum Unlocked";
}
