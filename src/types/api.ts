export interface ApiSingleResponse<T> {
  data: T;
  stats?: Record<string, unknown>;
}

export interface ApiListResponse<T> {
  data: T[];
  meta: Record<string, unknown>;
  stats?: Record<string, unknown>;
}

export interface ApiErrorResponse {
  error?: {
    message?: string;
    details?: unknown;
  };
}
