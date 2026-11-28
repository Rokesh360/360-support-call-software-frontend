import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import {
  CallAPI,
  CallSyncAPI,
  CallsAPI,
  CallStatsAPI,
  FailedCallsAPI,
} from "@/lib/API";
import { ApiError, requestApi } from "@/lib/apiClient";
import { queryKeys } from "@/hooks/api/queryKeys";

const LIVE_STATUSES = new Set(["queued", "ringing", "in-progress"]);

function unwrap(payload) {
  let result = payload?.data ?? payload;
  if (result && !Array.isArray(result) && typeof result === "object" && "call" in result) {
    result = result.call;
  }
  return result;
}

function mapCall(call) {
  if (!call || typeof call !== "object" || Array.isArray(call)) return call;

  return {
    ...call,
    customer_name: call.customer_name ?? call.customer?.name ?? null,
    recording_url: call.recording_url ?? call.recording?.url ?? call.recordingUrl ?? null,
  };
}

async function fetchCalls(endpoint) {
  const payload = await requestApi(endpoint);
  const result = unwrap(payload);
  const calls = Array.isArray(result) ? result : result?.data;
  if (Array.isArray(calls)) return calls.map(mapCall);
  throw new ApiError("The calls API returned an unexpected response.", 502, payload);
}

function updateCallCaches(queryClient, updatedCall) {
  [queryKeys.calls, queryKeys.failedCalls].forEach((queryKey) => {
    queryClient.setQueryData(queryKey, (calls) =>
      Array.isArray(calls)
        ? calls.map((call) => (call.id === updatedCall.id ? updatedCall : call))
        : calls,
    );
  });
  queryClient.setQueryData(queryKeys.call(updatedCall.id), updatedCall);
}

export function useCalls({
  page = 1,
  perPage = 20,
  status,
  direction,
  search,
  pollActive = false,
  enabled = true,
} = {}) {
  return useQuery({
    queryKey: ["calls", { page, perPage, status, direction, search }],
    queryFn: async () => {
      const params = new URLSearchParams({ page, per_page: perPage });
      if (status) params.set("status", status);
      if (direction) params.set("direction", direction);
      if (search) params.set("search", search);

      return requestApi(`${CallsAPI}?${params}`);
    },
    enabled,
    placeholderData: keepPreviousData,       // keeps the old page visible while the next loads
    // refetchInterval: pollActive ? 15000 : false,
    refetchInterval: false,
  });
}

export function useCallStats(enabled = true) {
  return useQuery({
    queryKey: queryKeys.callStats,
    queryFn: async () => {
      const payload = await requestApi(CallStatsAPI);
      const stats = unwrap(payload);
      const keys = ["total", "inbound", "active", "failed"];
      if (
        !stats ||
        typeof stats !== "object" ||
        keys.some((key) => !Number.isFinite(stats[key]))
      ) {
        throw new ApiError("The call statistics API returned an unexpected response.", 502, payload);
      }
      return stats;
    },
    enabled,
  });
}

export function useCall(id, enabled = true) {
  return useQuery({
    queryKey: queryKeys.call(id),
    queryFn: async () =>
      mapCall(unwrap(await requestApi(CallAPI.replace(":id", encodeURIComponent(id))))),
    enabled: Boolean(id) && enabled,
  });
}

export function useStartCall() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values) =>
      mapCall(unwrap(await requestApi(CallsAPI, { method: "POST", body: values }))),
    onSuccess: (call) => {
      queryClient.setQueryData(queryKeys.calls, (calls = []) =>
        calls.some((item) => item.id === call.id)
          ? calls.map((item) => (item.id === call.id ? call : item))
          : [call, ...calls],
      );
    },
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
      updateCallCaches(queryClient, updatedCall ?? { ...call, ...patch }),
  });
}

export function useSyncCall() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (call) =>
      mapCall(
        unwrap(
          await requestApi(
            CallSyncAPI.replace(":id", encodeURIComponent(call.id)),
            { method: "POST" },
          ),
        ),
      ),
    onSuccess: (updatedCall, call) => updateCallCaches(queryClient, updatedCall ?? call),
  });
}
