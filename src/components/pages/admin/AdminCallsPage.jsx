import { useEffect, useState } from "react";
import { Button, Input } from "reactstrap";
import Dialer from "@/components/Dialer";
import CallTable from "@/components/CallTable";
import Loader from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";
import { useAuth } from "@/context/AuthContext";
import { useCalls } from "@/hooks/api/useCalls";

const PER_PAGE = 20;
const TABS = [
  ["all", "All calls"],
  ["inbound", "Incoming"],
  ["outbound", "Outgoing"],
  ["failed", "Failed"],
];

const PAGE_SIZES = [10, 25, 50];

const AdminCallsPage = () => {
  const { status: authStatus } = useAuth();
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(PAGE_SIZES[0]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // debounce typing so we don't hit the API on every keystroke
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
    search: search || undefined,
    status: filter === "failed" ? "failed" : undefined,
    direction: filter === "inbound" || filter === "outbound" ? filter : undefined,
    pollActive: true,
    enabled: authStatus === "authenticated",
  });

  const meta = callsQuery.data;
  const calls = meta?.data ?? [];

  useEffect(() => {
    if (meta && page > meta.last_page) setPage(Math.max(1, meta.last_page));
  }, [meta, page]);

  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
  };

  return (
    <main className="admin-page">
      {/* page-heading block unchanged */}

      <div className="call-workspace">
        <Dialer />
        <section className="panel call-records">
          <div className="panel-heading">
            <div>
              <h2>Call history</h2>
              <p>Incoming, outgoing, and unsuccessful calls.</p>
            </div>
            <span className="count-pill">{meta?.total ?? 0} records</span>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Filter calls">
            {TABS.map(([value, label]) => (
              <Button
                aria-selected={filter === value}
                className={`filter-tab${filter === value ? " is-active" : ""}`}
                key={value}
                onClick={() => changeFilter(value)}
                role="tab"
                type="button"
              >
                {label}
              </Button>
            ))}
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
              aria-label="Search calls"
              className="table-search"
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search number, name or call ID…"
              type="search"
              value={searchInput}
            />
          </div>

          {callsQuery.error ? <p className="inline-error" role="alert">{callsQuery.error.message}</p> : null}

          {callsQuery.isLoading ? (
            <Loader className="empty-state-loader" label="Loading call records…" size="small" />
          ) : (
            <>
              <CallTable calls={calls} />
              <Pagination
                ariaLabel="Call pages"
                disabled={callsQuery.isFetching}
                meta={meta}
                onChange={setPage}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
};

export default AdminCallsPage;