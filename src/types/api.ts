export interface BaseEntity {
  id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SoftDeletableEntity extends BaseEntity {
  deletedAt?: string | null;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  error?: string;
  code?: string;
  details?: unknown;
}
