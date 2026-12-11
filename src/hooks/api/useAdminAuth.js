import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminMeAPI } from "@/lib/API";
import { ApiError, requestApi } from "@/lib/apiClient";
import { loginAdmin, logoutAdmin } from "@/lib/auth";
import { queryKeys } from "@/hooks/api/queryKeys";

function normalizeUser(value) {
  let user = value?.data ?? value;
  user = user?.user ?? user?.admin ?? user;

  if (!user || typeof user !== "object" || Array.isArray(user)) {
    throw new Error("The authentication API returned an invalid administrator profile.");
  }

  return {
    ...user,
    exotel_caller_id: value?.exotel_caller_id ?? value?.data?.exotel_caller_id ?? null,
  };
}

export function useAdminAuth() {
  const queryClient = useQueryClient();
  const userQuery = useQuery({
    queryKey: queryKeys.adminUser,
    queryFn: async () => normalizeUser(await requestApi(AdminMeAPI)),
    enabled: false,
    retry: false,
  });
  const loginMutation = useMutation({
    mutationFn: async (credentials) => {
      const result = await loginAdmin(credentials);
      return normalizeUser(result?.user ?? (await requestApi(AdminMeAPI)));
    },
    onMutate: () => queryClient.setQueryData(queryKeys.adminUser, null),
    onSuccess: (user) => queryClient.setQueryData(queryKeys.adminUser, user),
    onError: () => queryClient.setQueryData(queryKeys.adminUser, null),
  });
  const logoutMutation = useMutation({
    mutationFn: logoutAdmin,
    onSettled: () => queryClient.setQueryData(queryKeys.adminUser, null),
  });

  const resetLogin = loginMutation.reset;
  const refetchUser = userQuery.refetch;
  const refreshUser = useCallback(() => {
    resetLogin();
    void refetchUser();
  }, [resetLogin, refetchUser]);
  const login = loginMutation.mutate;
  const logout = logoutMutation.mutate;
  const user = userQuery.data ?? null;
  const status = loginMutation.isPending || userQuery.isFetching
    ? "loading"
    : user
      ? "authenticated"
      : userQuery.error instanceof ApiError && [401, 403].includes(userQuery.error.status)
        ? "unauthenticated"
        : userQuery.error
          ? "error"
          : loginMutation.error || userQuery.isFetched
            ? "unauthenticated"
            : "idle";
  const authError =
    loginMutation.error?.message ??
    logoutMutation.error?.message ??
    (status === "error" ? userQuery.error?.message : null);

  return useMemo(
    () => ({ authError, login, logout, refreshUser, status, user }),
    [authError, login, logout, refreshUser, status, user],
  );
}
