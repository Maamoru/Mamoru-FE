import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/config";
import { API_ENDPOINTS } from "@/constants";
import type { ApiSingleResponse, ParentSetting } from "@/types";
import { queryKeys } from "../queryKeys";

export function useQueryGetSettings() {
  return useQuery({
    queryKey: queryKeys.settings,
    queryFn: async () => {
      const response = await apiClient.get<ApiSingleResponse<ParentSetting>>(
        API_ENDPOINTS.SETTINGS,
      );
      return response.data.data;
    },
  });
}

export function useMutationUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      payload: Partial<{
        caregiverName: string;
        dailyLimitMinutes: number;
        soundEnabled: boolean;
        voiceoverEnabled: boolean;
        parentPinEnabled: boolean;
        parentPin: string;
      }>,
    ) => {
      const response = await apiClient.patch<ApiSingleResponse<ParentSetting>>(
        API_ENDPOINTS.SETTINGS,
        payload,
      );
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.settings });
      await queryClient.invalidateQueries({ queryKey: queryKeys.children });
      await queryClient.invalidateQueries({ queryKey: queryKeys.authSession });
    },
  });
}
