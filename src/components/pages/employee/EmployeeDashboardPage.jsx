import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Select } from "antd";
import { Button } from "reactstrap";
import {
  EmployeeCallAPI,
  EmployeeCallsAPI,
  EmployeeFailedCallsAPI,
  EmployeeMeAPI,
} from "@/lib/API";
import { ApiError, requestApi } from "@/lib/apiClient";
import { logoutEmployee } from "@/lib/auth";
import CallRecording from "@/components/CallRecording";
import BrandLogo from "@/components/BrandLogo";
import Loader from "@/components/ui/Loader";
import DataTable from "@/components/ui/DataTable";

const DISPOSITIONS = {
  resolved: "Resolved",
  "follow-up": "Needs follow-up",
  escalated: "Escalated",
};

function getCallPage(payload) {
  const result = payload?.data && !Array.isArray(payload.data) ? payload.data : payload;
  if (Array.isArray(result)) return { calls: result, total: result.length };
  if (Array.isArray(result?.data)) {
    return { calls: result.data, total: result.total ?? result.data.length };
  }
  throw new ApiError("The employee calls API returned an unexpected response.", 502, payload);
}

function getEmployee(payload) {
  const user = payload?.user ?? payload?.employee ?? payload?.data ?? payload;
  if (!user || typeof user !== "object" || Array.isArray(user)) {
    throw new ApiError("The employee profile API returned an unexpected response.", 502, payload);
  }
  return user;
}

function formatDuration(seconds) {
  if (seconds == null) return "—";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return minutes ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

const EmployeeDashboardPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const profileQuery = useQuery({
    queryKey: ["employee", "me"],
    queryFn: async () => getEmployee(await requestApi(EmployeeMeAPI)),
    retry: false,
    staleTime: 60_000,
  });
  const callsQuery = useQuery({
    queryKey: ["employee", "calls"],
    queryFn: async () => getCallPage(await requestApi(EmployeeCallsAPI)),
    retry: false,
    staleTime: 15_000,
  });
  const failedQuery = useQuery({
    queryKey: ["employee", "calls", "failed"],
    queryFn: async () => getCallPage(await requestApi(EmployeeFailedCallsAPI)),
    retry: false,
    staleTime: 15_000,
  });
  const logoutMutation = useMutation({
    mutationFn: logoutEmployee,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: ["employee"] });
      navigate("/employee/login", { replace: true });
    },
  });
  const dispositionMutation = useMutation({
    mutationFn: async ({ call, disposition }) => {
      const payload = await requestApi(
        EmployeeCallAPI.replace(":id", encodeURIComponent(call.id)),
        { method: "PATCH", body: { disposition: disposition || null } },
      );
      const updatedCall = payload?.data ?? payload;
      if (!updatedCall || typeof updatedCall !== "object" || Array.isArray(updatedCall)) {
        throw new ApiError("The employee call update API returned an unexpected response.", 502, payload);
      }
      return { ...call, ...updatedCall, disposition: disposition || null };
    },
    onSuccess: (updatedCall) => {
      [["employee", "calls"], ["employee", "calls", "failed"]].forEach((queryKey) => {
        queryClient.setQueryData(queryKey, (page) =>
          page
            ? {
                ...page,
                calls: page.calls.map((call) =>
                  call.id === updatedCall.id ? { ...call, ...updatedCall } : call,
                ),
              }
            : page,
        );
      });
    },
  });

  const calls = callsQuery.data?.calls ?? [];
  const failedCalls = failedQuery.data?.calls ?? [];
  const visibleCalls = (() => {
    if (filter === "failed") return failedCalls;
    if (filter === "incoming" || filter === "outgoing") {
      return calls.filter((call) => call.direction === filter || call.direction === (filter === "incoming" ? "inbound" : "outbound"));
    }
    return calls;
  })();
  const employee = profileQuery.data;
  const error = profileQuery.error ?? callsQuery.error ?? (filter === "failed" ? failedQuery.error : null);

  useEffect(() => {
    if (error instanceof ApiError && [401, 403].includes(error.status)) {
      navigate("/employee/login", { replace: true });
    }
  }, [error, navigate]);

  return (
    <main className="employee-page">
      <header className="employee-topbar">
        <Link aria-label="Employee home" className="sidebar-brand" to="/employee/dashboard">
          <BrandLogo />
          <span><strong>SUPPORT</strong><small>EMPLOYEE PORTAL</small></span>
        </Link>
        <div className="employee-profile">
          <span className="user-avatar">
            {String(employee?.name ?? employee?.email ?? "E").charAt(0).toUpperCase()}
          </span>
          <span className="employee-profile-name">
            <strong>{employee?.name ?? "Employee"}</strong>
            <small>{employee?.email ?? "Support team"}</small>
          </span>
          <Button
            className="button button-secondary"
            disabled={logoutMutation.isPending}
            onClick={() => logoutMutation.mutate()}
            type="button"
          >
            {logoutMutation.isPending ? "Signing out…" : "Sign out"}
          </Button>
        </div>
      </header>

      <section className="employee-content">
        <div className="page-heading">
          <div>
            <p className="eyebrow">EMPLOYEE WORKSPACE</p>
            <h1>{employee?.name ? `Welcome, ${employee.name}` : "Your call workspace"}</h1>
            <p className="page-description">Review your assigned call activity and recordings.</p>
          </div>
          <Button
            className="button button-secondary"
            disabled={callsQuery.isFetching || failedQuery.isFetching}
            onClick={() => {
              callsQuery.refetch();
              failedQuery.refetch();
            }}
            type="button"
          >
            Refresh
          </Button>
        </div>

        {error ? <p className="inline-error" role="alert">{error.message}</p> : null}
        {logoutMutation.error ? (
          <p className="inline-error" role="alert">{logoutMutation.error.message}</p>
        ) : null}
        {dispositionMutation.error ? (
          <p className="inline-error" role="alert">{dispositionMutation.error.message}</p>
        ) : null}

        <section className="employee-stats" aria-label="Your call summary">
          <article className="stat-card">
            <span className="stat-icon stat-icon-blue">☎</span>
            <p>Your calls</p>
            <strong>{callsQuery.isLoading ? "—" : callsQuery.data?.total ?? calls.length}</strong>
            <span className="stat-caption">Calls assigned to your account</span>
          </article>
          <article className="stat-card">
            <span className="stat-icon stat-icon-red">!</span>
            <p>Failed calls</p>
            <strong>{failedQuery.isLoading ? "—" : failedQuery.data?.total ?? failedCalls.length}</strong>
            <span className="stat-caption">Unsuccessful calls to follow up</span>
          </article>
        </section>

        <section className="panel employee-calls-panel">
          <div className="panel-heading">
            <div>
              <h2>Your call records</h2>
              <p>Only calls associated with your employee account are shown.</p>
            </div>
            <span className="count-pill">{visibleCalls.length} records</span>
          </div>
          <div className="filter-tabs" role="tablist" aria-label="Filter your calls">
            {[
              ["all", "All calls"],
              ["incoming", "Incoming"],
              ["outgoing", "Outgoing"],
              ["failed", "Failed"],
            ].map(([value, label]) => (
              <Button
                aria-selected={filter === value}
                className={`filter-tab${filter === value ? " is-active" : ""}`}
                key={value}
                onClick={() => setFilter(value)}
                role="tab"
                type="button"
              >
                {label}
              </Button>
            ))}
          </div>
          {callsQuery.isLoading || (filter === "failed" && failedQuery.isLoading) ? (
            <Loader className="empty-state-loader" label="Loading your call records…" size="small" />
          ) : visibleCalls.length === 0 ? (
            <p className="empty-state">No call records found.</p>
          ) : (
            <DataTable columns={[
              { key: "customer", label: "Customer" },
              { key: "direction", label: "Direction" },
              { key: "status", label: "Status" },
              { key: "disposition", label: "Disposition" },
              { key: "duration", label: "Duration" },
              { key: "date", label: "Date" },
              { key: "recording", label: "Recording" },
            ]}>
                {visibleCalls.map((call) => (
                    <tr key={call.id}>
                      <td>
                        <strong>{call.customer_name || call.customer_number || "Unknown caller"}</strong>
                        {call.customer_name && call.customer_number ? <small>{call.customer_number}</small> : null}
                      </td>
                      <td className="direction-label">{call.direction ?? "—"}</td>
                      <td>
                        <span className={`badge badge-${String(call.status ?? "unknown").toLowerCase()}`}>
                          {call.status ?? "Unknown"}
                        </span>
                      </td>
                      <td className="disposition-cell">
                        {call.status === "completed" && call.disposition !== "resolved" ? (
                          <Select
                            aria-label={`Disposition for call ${call.id}`}
                            disabled={dispositionMutation.isPending}
                            className="disposition-select"
                            onChange={(disposition) =>
                              dispositionMutation.mutate({
                                call,
                                disposition,
                              })
                            }
                            value={call.disposition ?? ""}
                            options={[
                              { value: "", label: "Select disposition" },
                              ...Object.entries(DISPOSITIONS).map(([value, label]) => ({ value, label })),
                            ]}
                          />
                        ) : DISPOSITIONS[call.disposition] ?? "Available after call"}
                      </td>
                      <td>{formatDuration(call.duration)}</td>
                      <td>{formatDate(call.started_at ?? call.created_at)}</td>
                      <td>
                        <CallRecording call={call} endpoint={EmployeeCallsAPI + "/:id/recording"} />
                      </td>
                    </tr>
                ))}
            </DataTable>
          )}
        </section>
      </section>
    </main>
  );
};

export default EmployeeDashboardPage;
