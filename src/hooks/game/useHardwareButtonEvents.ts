import { useEffect } from "react";
import { API_ENDPOINTS } from "@/constants";

export interface HardwareButtonPayload {
  deviceId: string;
  button: "RED" | "BLUE" | "YELLOW" | "GREEN";
  action: "PRESS" | "RELEASE";
  timestamp: string;
}

export function useHardwareButtonEvents(
  isEnabled: boolean,
  onEvent: (event: HardwareButtonPayload) => void,
) {
  useEffect(() => {
    if (!isEnabled) return;

    const baseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:4001";
    const source = new EventSource(`${baseUrl}${API_ENDPOINTS.GAME_EVENTS}`, {
      withCredentials: true,
    });

    const handleButton = (raw: MessageEvent) => {
      try {
        const parsed = JSON.parse(raw.data) as HardwareButtonPayload;
        onEvent(parsed);
      } catch {
        return;
      }
    };

    source.addEventListener("button", handleButton);

    return () => {
      source.removeEventListener("button", handleButton);
      source.close();
    };
  }, [isEnabled, onEvent]);
}
