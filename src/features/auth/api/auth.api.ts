import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { BetterAuthSessionResponse, SignInPayload } from "../types/auth.types";

export const AUTH_QUERY_KEYS = {
  session: ["auth", "session"] as const,
};

export async function signInWithEmail(payload: SignInPayload): Promise<BetterAuthSessionResponse> {
  const { data } = await api.post<BetterAuthSessionResponse>("/auth/sign-in/email", payload);
  return data;
}

export async function getSession(): Promise<BetterAuthSessionResponse | null> {
  const { data } = await api.get<BetterAuthSessionResponse | null>("/me");
  return data ?? null;
}

export async function signOut(): Promise<void> {
  await api.post("/auth/sign-out");
}

export function useSessionQuery() {
  return useQuery({
    queryKey: AUTH_QUERY_KEYS.session,
    queryFn: getSession,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
}

export function useSignInMutation() {
  return useMutation({
    mutationFn: signInWithEmail,
  });
}
