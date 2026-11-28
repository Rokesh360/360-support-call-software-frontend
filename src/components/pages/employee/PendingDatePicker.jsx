import { Link } from "react-router";
import Loader from "@/components/ui/Loader";
import { formatDay } from "./utils";

export default function PendingDatePicker({ dates, selectedDate, loading }) {
  return (
    <section className="panel" style={{ marginBottom: 17 }}>
      <div className="panel-heading">
        <div>
          <h2>Pending calls by date</h2>
          <p>Choose a day to see the calls still waiting for an outcome.</p>
        </div>
      </div>

      {loading ? (
        <Loader label="Loading dates…" size="small" />
      ) : dates.length === 0 ? (
        <p className="empty-state" style={{ padding: 0 }}>No pending calls. Nice work.</p>
      ) : (
        <div className="date-chips">
          {dates.map(({ date, count }) => (
            <Link
              className={`date-chip${date === selectedDate ? " is-active" : ""}`}
              key={date}
              to={`?view=by-date&date=${date}`}
            >
              <span>{formatDay(date)}</span>
              <strong>{count}</strong>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}