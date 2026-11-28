import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EmployeesAPI } from "@/lib/API";
import { ApiError, requestApi } from "@/lib/apiClient";
import { queryKeys } from "@/hooks/api/queryKeys";

export function useEmployees(enabled = true) {
  return useQuery({
    queryKey: queryKeys.employees,
    queryFn: async () => {
      const payload = await requestApi(EmployeesAPI);
      if (!Array.isArray(payload?.data)) {
        throw new ApiError("The employees API returned an unexpected response.", 502, payload);
      }
      return payload.data;
    },
    staleTime: 60 * 1000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
    enabled,
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values) => requestApi(EmployeesAPI, { method: "POST", body: values }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.employees }),
  });
}
