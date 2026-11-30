import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/config";
import { API_ENDPOINTS } from "@/constants";
import type {
  ApiListResponse,
  LeaderboardPeriod,
  LeaderboardRow,
} from "@/types";
import { queryKeys } from "../queryKeys";

export function useQueryGetLeaderboard(period: LeaderboardPeriod) {
  return useQuery({
    queryKey: queryKeys.leaderboard(period),
    queryFn: async () => {
      const response = await apiClient.get<ApiListResponse<LeaderboardRow>>(
        API_ENDPOINTS.LEADERBOARD,
        { params: { period } },
      );
      return response.data.data;
    },
  });
}
