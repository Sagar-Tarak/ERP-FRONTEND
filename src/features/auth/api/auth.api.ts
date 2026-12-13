import { queryClient } from "@/config/query-client";
import { z } from "zod";
import { AxiosError } from "axios";
import { navigationSchema } from "./navigation.api";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import type { BetterAuthSessionResponse, SignInPayload } from "../types/auth.types";
import { workflowPolicySchema } from "@/features/access/workflow-policy";

export const AUTH_QUERY_KEYS = {
  all: ["auth"] as const,
  session: ["auth", "session"] as const,
};

export async function signInWithEmail(payload: SignInPayload): Promise<BetterAuthSessionResponse> {
  const { data } = await api.post<BetterAuthSessionResponse>("/auth/sign-in/email", payload);
  return data;
}

export async function getSession(): Promise<BetterAuthSessionResponse | null> {
  try {
    const { data } = await api.get<unknown>("/me");
    if (data === null) return null;
    const parsed = bootstrapSchema.parse(data);
    const previous = queryClient.getQueryData<BetterAuthSessionResponse>(AUTH_QUERY_KEYS.session);
    if (
      previous &&
      (previous.user.id !== parsed.user.id ||
        previous.user.companyId !== parsed.user.companyId ||
        previous.user.authorityRevision !== parsed.user.authorityRevision)
    ) {
      await queryClient.cancelQueries({ predicate: (query) => query.queryKey[0] !== "auth" });
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "auth" });
    }
    return parsed;
  } catch (error) {
    if (error instanceof AxiosError && error.response?.status === 401) return null;
    throw error;
  }
}

export async function signOut(): Promise<void> {
  await api.post("/auth/sign-out");
}

export function useSessionQuery() {
  return useQuery({
    queryKey: AUTH_QUERY_KEYS.session,
    queryFn: getSession,
    retry: false,
    staleTime: 0,
    refetchInterval: (query) => (query.state.data ? 30_000 : false),
    refetchOnWindowFocus: (query) => (query.state.data ? "always" : false),
  });
}

export function useSignInMutation() {
  return useMutation({
    mutationFn: signInWithEmail,
  });
}

export const bootstrapSchema = z.object({
  session: z.object({ id: z.string(), userId: z.string(), expiresAt: z.string() }),
  user: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    isSuperAdmin: z.boolean(),
    roles: z.array(z.string()),
    permissions: z.array(z.string()),
    companyId: z.string().nullable(),
    authorityRevision: z.number().int(),
    workflowPolicy: workflowPolicySchema,
    contextError: z.string().nullable(),
    companies: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        slug: z.string(),
        role: z.string(),
        defaultCurrency: z.string(),
        fiscalYearStart: z.string(),
      }),
    ),
  }),
  navigation: navigationSchema,
});
