import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/config";
import { API_ENDPOINTS } from "@/constants";
import type {
  ApiListResponse,
  ApiSingleResponse,
  ChildProfile,
  MascotType,
  ObservationNoteRecord,
} from "@/types";
import { queryKeys } from "../queryKeys";

export function useQueryGetChildren() {
  return useQuery({
    queryKey: queryKeys.children,
    queryFn: async () => {
      const response = await apiClient.get<ApiListResponse<ChildProfile>>(
        API_ENDPOINTS.CHILDREN,
      );
      return response.data.data;
    },
  });
}

export function useMutationCreateChild() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      name: string;
      age: number;
      mascot: MascotType;
      dailyLimit: number;
    }) => {
      const response = await apiClient.post<ApiSingleResponse<ChildProfile>>(
        API_ENDPOINTS.CHILDREN,
        payload,
      );
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.children });
      await queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
    },
  });
}

export function useMutationUpdateChild() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<{
        name: string;
        age: number;
        mascot: MascotType;
        dailyLimit: number;
        interests: string[];
      }>;
    }) => {
      const response = await apiClient.patch<ApiSingleResponse<ChildProfile>>(
        API_ENDPOINTS.CHILD_BY_ID(id),
        payload,
      );
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.children });
    },
  });
}

export function useMutationAddObservationNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      childId,
      content,
    }: {
      childId: string;
      content: string;
    }) => {
      const response = await apiClient.post<
        ApiSingleResponse<ObservationNoteRecord>
      >(API_ENDPOINTS.CHILD_NOTES(childId), { content });
      return response.data.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.children });
    },
  });
}
