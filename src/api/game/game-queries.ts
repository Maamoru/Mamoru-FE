import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/config";
import { API_ENDPOINTS } from "@/constants";
import type {
  ApiSingleResponse,
  ChildProfile,
  DeviceReadiness,
  GameMode,
  GameSessionRecord,
} from "@/types";
import { queryKeys } from "../queryKeys";

export function useQueryGetDeviceReadiness(options?: {
  enabled?: boolean;
  refetchInterval?: number;
}) {
  return useQuery({
    queryKey: queryKeys.deviceStatus,
    queryFn: async () => {
      const response = await apiClient.get<ApiSingleResponse<DeviceReadiness>>(
        API_ENDPOINTS.GAME_DEVICE_STATUS,
      );
      return response.data.data;
    },
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? 30_000,
  });
}

export function useMutationRecordGameSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      childId: string;
      gameMode: GameMode;
      score: number;
      maxScore: number;
      accuracy: number;
      durationSeconds: number;
      roundsData?: unknown;
    }) => {
      const response = await apiClient.post<
        ApiSingleResponse<{ session: GameSessionRecord; child: ChildProfile }>
      >(API_ENDPOINTS.GAME_SESSIONS, payload);
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.children });
      await queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });
}
