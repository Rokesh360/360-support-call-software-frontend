import { useEffect, useState } from "react";
import { Button, Input } from "reactstrap";
import Dialer from "@/components/Dialer";
import CallTable from "@/components/CallTable";
import Loader from "@/components/ui/Loader";
import Pagination from "@/components/ui/Pagination";
import Swal from "sweetalert2";
import { useAuth } from "@/context/AuthContext";
import { useCalls } from "@/hooks/api/useCalls";

const PER_PAGE = 20;
const TABS = [
  ["all", "All calls"],
  ["inbound", "Incoming"],
  ["outbound", "Outgoing"],
  ["missed", "Missed"],
  ["failed", "Failed"],
];

const PAGE_SIZES = [10, 25, 50];

const AdminCallsPage = () => {
  const { status: authStatus, user } = useAuth();
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(PAGE_SIZES[0]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [dialNumber, setDialNumber] = useState("");
  const [dialSelection, setDialSelection] = useState(0);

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
    status: filter === "failed" || filter === "missed" ? filter : undefined,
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

  const selectNumberToCall = async (number) => {
    const normalized = String(number ?? "").replace(/\D/g, "");

    if (!normalized || /^0+$/.test(normalized)) return;

    const ownNumber = String(user?.phone ?? "").replace(/\D/g, "");

    if (
      ownNumber &&
      (
        normalized === ownNumber ||
        normalized.endsWith(ownNumber) ||
        ownNumber.endsWith(normalized)
      )
    ) {
      await Swal.fire({
        icon: "warning",
        title: "Invalid Phone Number",
        text: "You cannot place a call from your phone number to the same number.",
        confirmButtonText: "OK",
        confirmButtonColor: "#3085d6",
      });

      return;
    }

    const result = await Swal.fire({
      icon: "question",
      title: "Place a Call?",
      html: `Are you sure you want to place a call to <strong>${normalized}</strong>?`,
      showCancelButton: true,
      confirmButtonText: "Yes, Place Call",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#198754",
      cancelButtonColor: "#6c757d",
      reverseButtons: true,
      focusCancel: true,
    });

    if (!result.isConfirmed) return;

    setDialNumber(number);
    setDialSelection((current) => current + 1);
  };

  return (
    <main className="admin-page">
      {/* page-heading block unchanged */}

      <div className="call-workspace">
        <Dialer
          defaultPhone={user?.phone ?? ""}
          ownPhone={user?.exotel_caller_id ?? user?.phone ?? ""}
          exotelPhone={user?.exotel_caller_id ?? ""}
          selectedNumber={dialNumber}
          selection={dialSelection}
        />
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
              <CallTable calls={calls} onSelectNumber={selectNumberToCall} />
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