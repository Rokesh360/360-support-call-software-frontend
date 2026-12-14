import { useState } from "react";
import { Button } from "reactstrap";
import useEmployeeDashboard from "@/hooks/api/useEmployeeDashboard";
import EmployeeSidebar from "@/components/pages/employee/EmployeeSidebar";
import EmployeeStatsGrid from "@/components/pages/employee/EmployeeStatsGrid";
import PendingDatePicker from "@/components/pages/employee/PendingDatePicker";
import EmployeeCallsPanel from "@/components/pages/employee/EmployeeCallsPanel";
import DispositionModal from "@/components/pages/employee/DispositionModal";
import { VIEWS } from "@/components/pages/employee/constants";
import { formatDay } from "@/components/pages/employee/utils";

const EmployeeDashboardPage = () => {
  const d = useEmployeeDashboard();
  const [editing, setEditing] = useState(null);

  const closeModal = () => {
    d.dispositionMutation.reset();
    setEditing(null);
  };

  const panelTitle =
    d.view === "by-date" && d.selectedDate ? formatDay(d.selectedDate) : "Your call records";

  return (
    <div className="admin-shell">
      <EmployeeSidebar
        employee={d.employee}
        loggingOut={d.logoutMutation.isPending}
        onLogout={() => d.logoutMutation.mutate()}
        pendingDates={d.pendingDates}
        stats={d.stats}
        view={d.view}
      />

      <main className="admin-main">
        <section className="admin-page">
          <div className="page-heading">
            <div>
              <p className="eyebrow">EMPLOYEE WORKSPACE</p>
              <h1>{VIEWS[d.view].title}</h1>
              <p className="page-description">
                {d.employee?.name ? `Welcome, ${d.employee.name}. ` : ""}
                Review your calls and record the client outcome.
              </p>
            </div>
            <Button
              className="button button-secondary"
              disabled={d.callsQuery.isFetching || d.statsQuery.isFetching}
              onClick={d.refresh}
              type="button"
            >
              {d.callsQuery.isFetching ? "Refreshing…" : "Refresh"}
            </Button>
          </div>

          {d.error ? <p className="inline-error" role="alert">{d.error.message}</p> : null}
          {d.logoutMutation.error ? (
            <p className="inline-error" role="alert">{d.logoutMutation.error.message}</p>
          ) : null}

          <EmployeeStatsGrid loading={d.statsQuery.isLoading} stats={d.stats} />

          {d.view === "by-date" ? (
            <PendingDatePicker
              dates={d.pendingDates}
              loading={d.statsQuery.isLoading}
              selectedDate={d.selectedDate}
            />
          ) : null}

          <EmployeeCallsPanel
            dispositionFilter={d.dispositionFilter}
            onEdit={setEditing}
            onFilterChange={d.setDispositionFilter}
            onPageChange={d.setPage}
            page={d.page}
            query={d.callsQuery}
            title={panelTitle}
            view={d.view}
          />
        </section>
      </main>

      {editing ? (
        <DispositionModal
          call={editing}
          employees={d.escalationEmployees}
          employeesQuery={d.escalationEmployeesQuery}
          mutation={d.dispositionMutation}
          onClose={closeModal}
        />
      ) : null}
    </div>
  );
};

export default EmployeeDashboardPage;