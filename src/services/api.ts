import axios, { AxiosError } from "axios";
import { env } from "@/config/env";
import { queryClient } from "@/config/query-client";
import type { ApiEnvelope, ApiErrorResponse } from "@/types";

export const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

export async function getApi<T>(url: string, config?: Parameters<typeof api.get>[1]): Promise<T> {
  const { data } = await api.get<ApiEnvelope<T>>(url, config);
  return data.data;
}

export async function postApi<T, TPayload = unknown>(url: string, payload?: TPayload): Promise<T> {
  const { data } = await api.post<ApiEnvelope<T>>(url, payload);
  return data.data;
}

export async function putApi<T, TPayload = unknown>(url: string, payload: TPayload): Promise<T> {
  const { data } = await api.put<ApiEnvelope<T>>(url, payload);
  return data.data;
}

export async function patchApi<T, TPayload = unknown>(url: string, payload: TPayload): Promise<T> {
  const { data } = await api.patch<ApiEnvelope<T>>(url, payload);
  return data.data;
}

export async function deleteApi<T = void>(url: string): Promise<T> {
  const { data } = await api.delete<ApiEnvelope<T>>(url);
  return data.data;
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof AxiosError && error.response?.status === 401) {
      const requestUrl = error.config?.url ?? "";
      if (!requestUrl.includes("/me") && !requestUrl.includes("/auth/")) {
        unauthorizedHandler?.();
      }
    }
    if (error instanceof AxiosError && error.response?.status === 403) {
      void queryClient.invalidateQueries({ queryKey: ["auth", "session"] });
    }
    return Promise.reject(error);
  },
);

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
