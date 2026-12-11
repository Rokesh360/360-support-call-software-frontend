import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { CallAPI, CallSyncAPI, CallsAPI, CallStatsAPI } from "@/lib/API";
import { ApiError, requestApi } from "@/lib/apiClient";
import { queryKeys } from "@/hooks/api/queryKeys";

function unwrap(payload) {
  let result = payload?.data ?? payload;
  if (result && !Array.isArray(result) && typeof result === "object" && "call" in result) {
    result = result.call;
  }
  return result;
}

// Flatten the latest log onto the call so the table and modal can read
// status, outcome, duration, recording and disposition directly.
export function mapCall(call) {
  if (!call || typeof call !== "object" || Array.isArray(call)) return call;

  const log = call.latest_log ?? {};

  return {
    ...log,
    ...call,
    id: call.id,
    created_at: call.created_at,
    latest_log: log,
    logs: Array.isArray(call.logs) ? call.logs : [],
    customer_name: call.customer_name ?? call.contact?.name ?? call.customer?.name ?? null,
  };
}

// the list cache holds a paginator object, so reload instead of patching rows
function refreshCallCaches(queryClient, call) {
  if (call?.id != null) queryClient.setQueryData(queryKeys.call(call.id), call);
  queryClient.invalidateQueries({ queryKey: ["calls"] });
}

export function useCalls({
  page = 1,
  perPage = 20,
  status,
  direction,
  search,
  enabled = true,
} = {}) {
  return useQuery({
    queryKey: ["calls", { page, perPage, status, direction, search }],
    queryFn: async () => {
      const params = new URLSearchParams({ page, per_page: perPage });
      if (status) params.set("status", status);
      if (direction) params.set("direction", direction);
      if (search) params.set("search", search);

      const payload = await requestApi(`${CallsAPI}?${params}`);
      if (!Array.isArray(payload?.data)) {
        throw new ApiError("The calls API returned an unexpected response.", 502, payload);
      }
      return { ...payload, data: payload.data.map(mapCall) };
    },
    enabled,
    placeholderData: keepPreviousData,
    refetchInterval: false,
  });
}

export function useCallStats(enabled = true) {
  return useQuery({
    queryKey: queryKeys.callStats,

    queryFn: async () => {
      const payload = await requestApi(CallStatsAPI);

      const stats = payload?.original ?? payload?.data ?? payload;

      const keys = ["total", "inbound", "outbound", "active", "failed"];

      if (
        !stats ||
        typeof stats !== "object" ||
        keys.some((key) => !Number.isFinite(Number(stats[key])))
      ) {
        throw new ApiError(
          "The call statistics API returned an unexpected response.",
          502,
          payload
        );
      }

      return Object.fromEntries(
        keys.map((key) => [key, Number(stats[key])])
      );
    },

    enabled,
  });
}

const LIVE = new Set(["queued", "ringing", "in-progress"]);

export function useCall(id, enabled = true, { poll = false } = {}) {
  return useQuery({
    queryKey: queryKeys.call(id),
    queryFn: async () =>
      mapCall(unwrap(await requestApi(CallAPI.replace(":id", encodeURIComponent(id))))),
    enabled: Boolean(id) && enabled,
    refetchInterval: poll
      ? (query) => (LIVE.has(query.state.data?.status) ? 3000 : false)
      : false,
  });
}

export function useStartCall() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (values) =>
      mapCall(unwrap(await requestApi(CallsAPI, { method: "POST", body: values }))),
    onSuccess: (call) => refreshCallCaches(queryClient, call),
  });
}

export function useUpdateCall() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ call, patch }) =>
      mapCall(
        unwrap(
          await requestApi(CallAPI.replace(":id", encodeURIComponent(call.id)), {
            method: "PATCH",
            body: patch,
          }),
        ),
      ),
    onSuccess: (updatedCall, { call, patch }) =>
      refreshCallCaches(queryClient, updatedCall ?? { ...call, ...patch }),
  });
}

export function useSyncCall() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (call) =>
      mapCall(
        unwrap(
          await requestApi(CallSyncAPI.replace(":id", encodeURIComponent(call.id)), {
            method: "POST",
          }),
        ),
      ),
    onSuccess: (updatedCall, call) => refreshCallCaches(queryClient, updatedCall ?? call),
  });
}