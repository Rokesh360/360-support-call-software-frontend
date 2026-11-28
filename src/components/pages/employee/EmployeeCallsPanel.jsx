import Loader from "@/components/ui/Loader";
import EmployeeCallsTable from "./EmployeeCallsTable";
import OutcomeFilter from "./OutcomeFilter";
import TablePagination from "./TablePagination";

export default function EmployeeCallsPanel({
  title,
  view,
  query,
  page,
  onPageChange,
  dispositionFilter,
  onFilterChange,
  onEdit,
}) {
  const data = query.data;
  const calls = data?.calls ?? [];

  return (
    <section className="panel employee-calls-panel" style={{ padding: "20px 0 0" }}>
      <div className="panel-heading" style={{ padding: "0 20px" }}>
        <div>
          <h2>{title}</h2>
          <p>Only calls associated with your employee account are shown.</p>
        </div>
        <span className="count-pill">{data?.total ?? 0} records</span>
      </div>

      <div className="table-toolbar">
        <OutcomeFilter view={view} value={dispositionFilter} onChange={onFilterChange} />
      </div>

      {query.isLoading ? (
        <Loader className="empty-state-loader" label="Loading your call records…" size="small" />
      ) : calls.length === 0 ? (
        <p className="empty-state">No call records found.</p>
      ) : (
        <EmployeeCallsTable calls={calls} onEdit={onEdit} />
      )}

      {data ? (
        <TablePagination
          busy={query.isFetching}
          lastPage={data.lastPage}
          onChange={onPageChange}
          page={page}
        />
      ) : null}
    </section>
  );
}