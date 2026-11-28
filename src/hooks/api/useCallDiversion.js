import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CallDiversionAPI } from "@/lib/API";
import { requestApi } from "@/lib/apiClient";
import { queryKeys } from "@/hooks/api/queryKeys";

function unwrap(payload) {
  return payload?.data ?? payload;
}

export function useCallDiversion(enabled = true) {
  return useQuery({
    queryKey: queryKeys.callDiversion,
    queryFn: async () => unwrap(await requestApi(CallDiversionAPI)),
    enabled,
  });
}

export function useUpdateCallDiversion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values) =>
      unwrap(await requestApi(CallDiversionAPI, { method: "PUT", body: values })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.callDiversion }),
  });
}
