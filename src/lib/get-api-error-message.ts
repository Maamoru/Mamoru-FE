import axios from "axios";
import type { ApiErrorResponse } from "@/types";

export function getApiErrorMessage(error: unknown, fallback = "Unexpected error"): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.error?.message ?? error.message ?? fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
