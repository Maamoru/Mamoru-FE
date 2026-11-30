import { useMutation } from "@tanstack/react-query";
import { apiClient } from "@/config";
import { API_ENDPOINTS } from "@/constants";
import type { ApiSingleResponse } from "@/types";

export function useMutationSubmitContact() {
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      email: string;
      message: string;
    }) => {
      const response = await apiClient.post<
        ApiSingleResponse<{ id: string; createdAt: string }>
      >(API_ENDPOINTS.CONTACT, payload);
      return response.data.data;
    },
  });
}
