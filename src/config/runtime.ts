export type AppMode = "demo" | "production";

export const APP_MODE: AppMode =
  (import.meta.env.VITE_APP_MODE ?? "demo").toLowerCase() === "production"
    ? "production"
    : "demo";

export const IS_PRODUCTION_MODE = APP_MODE === "production";
export const IS_DEMO_MODE = APP_MODE === "demo";
