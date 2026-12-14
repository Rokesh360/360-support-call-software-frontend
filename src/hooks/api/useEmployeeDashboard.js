import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { EmployeeCallAPI, EmployeeCallsAPI, EmployeeEmployeesAPI, EmployeeMeAPI } from "@/lib/API";
import { ApiError, requestApi } from "@/lib/apiClient";
import { logoutEmployee } from "@/lib/auth";
import { FILTERABLE_VIEWS, VIEWS } from "@/components/pages/employee/constants";
import { getCallPage, getEmployee } from "@/components/pages/employee/utils";

export default function useEmployeeDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const view = VIEWS[searchParams.get("view")] ? searchParams.get("view") : "all";
  const [dispositionFilter, setDispositionFilter] = useState("");
  const [page, setPage] = useState(1);

  const profileQuery = useQuery({
    queryKey: ["employee", "me"],
    queryFn: async () => getEmployee(await requestApi(EmployeeMeAPI)),
    retry: false,
    staleTime: 60_000,
  });

  const statsQuery = useQuery({
    queryKey: ["employee", "stats"],
    queryFn: () => requestApi(`${EmployeeCallsAPI}/stats`),
    retry: false,
    staleTime: 15_000,
  });

  const employeesQuery = useQuery({
    queryKey: ["employee", "escalation-employees"],
    queryFn: async () => {
      const payload = await requestApi(EmployeeEmployeesAPI);
      const employees = payload?.data ?? payload?.employees ?? payload;
      if (!Array.isArray(employees)) {
        throw new ApiError("The escalation employees API returned an unexpected response.", 502, payload);
      }
      return employees;
    },
    retry: false,
    staleTime: 60_000,
  });

  const stats = statsQuery.data ?? {};
  const pendingDates = stats.pending_by_date ?? [];
  const selectedDate =
    view === "by-date" ? searchParams.get("date") ?? pendingDates[0]?.date ?? null : null;

  const params = { ...VIEWS[view].params };
  if (FILTERABLE_VIEWS.has(view) && dispositionFilter) params.disposition = dispositionFilter;
  if (view === "by-date" && selectedDate) params.date = selectedDate;
  const queryString = new URLSearchParams({ ...params, page, per_page: 20 }).toString();

  const callsQuery = useQuery({
    queryKey: ["employee", "calls", queryString],
    queryFn: async () => getCallPage(await requestApi(`${EmployeeCallsAPI}?${queryString}`)),
    enabled: view !== "by-date" || statsQuery.isSuccess,
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: 15_000,
  });

  useEffect(() => {
    setPage(1);
  }, [view, dispositionFilter, selectedDate]);

  const logoutMutation = useMutation({
    mutationFn: logoutEmployee,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: ["employee"] });
      navigate("/employee/login", { replace: true });
    },
  });

  const dispositionMutation = useMutation({
    mutationFn: ({ call, disposition, reason, escalatedToEmployeeId }) =>
      requestApi(EmployeeCallAPI.replace(":id", encodeURIComponent(call.id)), {
        method: "PATCH",
        body: {
          disposition,
          disposition_reason: reason,
          escalated_to_employee_id: disposition === "escalated"
            ? Number(escalatedToEmployeeId)
            : null,
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employee", "calls"] });
      queryClient.invalidateQueries({ queryKey: ["employee", "stats"] });
    },
  });

  const error = profileQuery.error ?? statsQuery.error ?? callsQuery.error;

  useEffect(() => {
    if (error instanceof ApiError && [401, 403].includes(error.status)) {
      navigate("/employee/login", { replace: true });
    }
  }, [error, navigate]);

  return {
    view,
    employee: profileQuery.data,
    escalationEmployees: employeesQuery.data ?? [],
    escalationEmployeesQuery: employeesQuery,
    stats,
    statsQuery,
    pendingDates,
    selectedDate,
    callsQuery,
    page,
    setPage,
    dispositionFilter,
    setDispositionFilter,
    dispositionMutation,
    logoutMutation,
    error,
    refresh: () => {
      callsQuery.refetch();
      statsQuery.refetch();
    },
  };
}