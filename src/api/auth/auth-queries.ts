import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/config";
import { API_ENDPOINTS } from "@/constants";
import type { ApiSingleResponse, AuthCapabilities, AuthSession } from "@/types";
import { queryKeys } from "../queryKeys";

export async function fetchSession(): Promise<AuthSession | null> {
  try {
    const response = await apiClient.get<AuthSession | null>(
      API_ENDPOINTS.AUTH_GET_SESSION,
    );
    return response.data?.user ? response.data : null;
  } catch {
    return null;
  }
}

export async function fetchAuthCapabilities(): Promise<AuthCapabilities> {
  const response = await apiClient.get<ApiSingleResponse<AuthCapabilities>>(
    API_ENDPOINTS.AUTH_CAPABILITIES,
  );
  return response.data.data;
}

export function useQueryGetSession() {
  return useQuery({
    queryKey: queryKeys.authSession,
    queryFn: fetchSession,
    retry: false,
    staleTime: 60_000,
  });
}

export function useQueryGetAuthCapabilities() {
  return useQuery({
    queryKey: queryKeys.authCapabilities,
    queryFn: fetchAuthCapabilities,
    staleTime: 300_000,
  });
}

export function useMutationSignInEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { email: string; password: string }) => {
      const response = await apiClient.post(
        API_ENDPOINTS.AUTH_SIGN_IN_EMAIL,
        payload,
      );
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.authSession });
    },
  });
}

export function useMutationSignUpEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      name: string;
      email: string;
      password: string;
    }) => {
      const response = await apiClient.post(
        API_ENDPOINTS.AUTH_SIGN_UP_EMAIL,
        payload,
      );
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.authSession });
    },
  });
}

export function useMutationSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await apiClient.post(API_ENDPOINTS.AUTH_SIGN_OUT, {});
    },
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.authSession, null);
      queryClient.removeQueries({ queryKey: queryKeys.children });
      queryClient.removeQueries({ queryKey: queryKeys.settings });
    },
  });
}

export function useMutationGoogleSignIn() {
  return useMutation({
    mutationFn: async (callbackURL: string) => {
      const response = await apiClient.post<{ url?: string }>(
        API_ENDPOINTS.AUTH_SIGN_IN_SOCIAL,
        {
          provider: "google",
          callbackURL,
        },
      );
      return response.data;
    },
  });
}
