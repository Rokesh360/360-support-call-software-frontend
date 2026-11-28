import { useEffect, useState } from "react";
import { Button, Input } from "reactstrap";
import CallTable from "@/components/CallTable";
import Loader from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";
import { useAuth } from "@/context/AuthContext";
import { useCalls } from "@/hooks/api/useCalls";

const PAGE_SIZES = [10, 25, 50];

const AdminFailedCallsPage = () => {
  const { status: authStatus } = useAuth();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(PAGE_SIZES[0]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const callsQuery = useCalls({
    page,
    perPage,
    status: "failed", // backend expands this to failed, busy, no-answer and canceled
    search: search || undefined,
    enabled: authStatus === "authenticated",
  });

  const meta = callsQuery.data;
  const calls = Array.isArray(meta?.data) ? meta.data : [];

  useEffect(() => {
    if (meta && page > meta.last_page) setPage(Math.max(1, meta.last_page));
  }, [meta, page]);

  return (
    <main className="admin-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CALL MANAGEMENT</p>
          <h1>Failed calls</h1>
          <p className="page-description">Review unsuccessful calls and follow up with customers.</p>
        </div>
        <Button
          className="button button-secondary"
          onClick={() => callsQuery.refetch()}
          type="button"
          disabled={callsQuery.isFetching}
        >
          {callsQuery.isFetching ? "Refreshing…" : "Refresh"}
        </Button>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Unsuccessful call records</h2>
            <p>Failed, busy, and unanswered calls.</p>
          </div>
          <span className="count-pill">{meta?.total ?? 0} records</span>
        </div>

        <div className="table-toolbar">
          <label className="entries-select">
            <span>Show</span>
            <Input
              type="select"
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setPage(1);
              }}
            >
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </Input>
            <span>entries</span>
          </label>

          <Input
            aria-label="Search failed calls"
            className="table-search"
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search number, name or call ID…"
            type="search"
            value={searchInput}
          />
        </div>

        {callsQuery.error ? (
          <p className="inline-error" role="alert">{callsQuery.error.message}</p>
        ) : null}

        {callsQuery.isLoading ? (
          <Loader className="empty-state-loader" label="Loading failed calls…" size="small" />
        ) : (
          <>
            <CallTable calls={calls} />
            <Pagination
              ariaLabel="Failed call pages"
              disabled={callsQuery.isFetching}
              meta={meta}
              onChange={setPage}
            />
          </>
        )}
      </section>
    </main>
  );
};

export default AdminFailedCallsPage;