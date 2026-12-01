import { useMemo, useState } from "react";
import { Button } from "reactstrap";
import { useSyncCall, useUpdateCall } from "@/hooks/api/useCalls";
import { CallRecordingAPI } from "@/lib/API";
import DataTable from "@/components/ui/DataTable";
import { OUTCOMES, fmtSeconds } from "./pages/callFormat/callFormat";
import CallDetailsModal from "./pages/admin/CallDetailsModal";
import CallRecording from "./CallRecording";

const TABLE_COLUMNS = [
  { key: "customer", label: "Customer" },
  { key: "agent", label: "Agent" },
  { key: "direction", label: "Direction" },
  { key: "status", label: "Status" },
  { key: "outcome", label: "Outcome" },
  { key: "disposition", label: "Disposition" },
  { key: "disposition_reason", label: "Disposition reason" },
  { key: "duration", label: "Duration" },
  { key: "recording", label: "Recording" },
  { key: "details", label: <span className="sr-only">Details</span> },
];

const DIRECTION_LABEL = { inbound: "Incoming", outbound: "Outgoing" };

/** One row per Exotel call (SID): the newest log of each SID. */
function toLogRows(calls) {
  return calls.flatMap((call) => {
    const logs = Array.isArray(call.logs) ? call.logs : [];
    const hasSid = logs.some((l) => l.call_sid);
    const latestBySid = new Map();

    logs.forEach((log) => {
      // the first "queued" log of a click-to-call has no SID; hide it once a SID log exists
      if (!log.call_sid && hasSid) return;
      const key = log.call_sid ?? `call-${call.id}`;
      const current = latestBySid.get(key);
      if (!current || log.id > current.id) latestBySid.set(key, log);
    });

    return [...latestBySid.values()].map((log) => ({
      ...call,
      ...log,
      id: call.id,          // parent id, used by the update/sync/recording APIs
      log_id: log.id,
      row_key: `log-${log.id}`,
      parent: call,
      logs: logs.filter((l) => (l.call_sid ?? null) === (log.call_sid ?? null)),
    }));
  });
}

export default function CallTable({ calls: rows }) {
  const calls = Array.isArray(rows) ? rows : [];
  const [openKey, setOpenKey] = useState(null);
  const updateCall = useUpdateCall();
  const syncCall = useSyncCall();
  const error = updateCall.error ?? syncCall.error;

  const logRows = useMemo(() => toLogRows(calls), [calls]);
  const selected = logRows.find((r) => r.row_key === openKey) ?? null;

  if (!logRows.length) return <p className="empty-state">No call records found.</p>;

  return (
    <>
      {error && !selected ? <p className="inline-error" role="alert">{error.message}</p> : null}

      <DataTable columns={TABLE_COLUMNS}>
        {logRows.map((c) => (
          <tr key={c.row_key}>
            <td><strong>{c.customer_name || c.customer_number || "Unknown caller"}</strong></td>
            <td>{c.agent?.name || c.agent_number || "—"}</td>
            <td>
              <span className={`direction-label direction-${c.direction ?? ""}`}>
                {DIRECTION_LABEL[c.direction] ?? "—"}
              </span>
            </td>
            <td>
              <span className={`badge badge-${c.display_status ?? c.status}`}>
                {c.display_status ?? c.status ?? "unknown"}
              </span>
            </td>
            <td>
              <span className={`outcome-text outcome-${c.outcome_tone ?? "warn"}`}>
                {c.outcome_message ?? "—"}
              </span>
            </td>
            <td>{OUTCOMES[c.disposition] ?? "—"}</td>
            <td className="reason-cell" title={c.disposition_reason ?? ""}>{c.disposition_reason || "—"}</td>
            <td>{c.display_duration != null ? fmtSeconds(c.display_duration) : "—"}</td>
            <td>
              {/* ?log= makes the backend stream this row's own recording */}
              <CallRecording call={c} endpoint={`${CallRecordingAPI}?log=${c.log_id}`} />
            </td>
            <td>
              <Button className="table-action" onClick={() => setOpenKey(c.row_key)} type="button">
                Details
              </Button>
            </td>
          </tr>
        ))}
      </DataTable>

      {selected ? (
        <CallDetailsModal
          call={selected}
          onClose={() => setOpenKey(null)}
          syncCall={syncCall}
          updateCall={updateCall}
        />
      ) : null}
    </>
  );
}