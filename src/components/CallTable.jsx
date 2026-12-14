import { useMemo, useState } from "react";
import { Button } from "reactstrap";
import { useSyncCall, useUpdateCall } from "@/hooks/api/useCalls";
import { CallRecordingAPI } from "@/lib/API";
import DataTable from "@/components/ui/DataTable";
import { OUTCOMES, fmtSeconds } from "./pages/callFormat/callFormat";
import CallDetailsModal from "./pages/admin/CallDetailsModal";
import CallRecording from "./CallRecording";
import { useEmployees } from "@/hooks/api/useEmployees";

const TABLE_COLUMNS = [
  { key: "from", label: "From" },
  { key: "to", label: "To" },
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

/** One row per call: its main-leg log. Every log stays in `logs` for the history modal. */
function toLogRows(calls) {
  return calls.map((call) => {
    const logs = Array.isArray(call.logs) ? call.logs : [];

    const log =
      call.latest_log?.id
        ? call.latest_log
        : [...logs]
          .reverse()
          .find((l) => (l.leg ?? "primary") === "primary") ?? {};

    return {
      ...call,
      ...log,
      id: call.id,
      log_id: log.id,
      row_key: `call-${call.id}`,
      parent: call,
      selectedLog: log,
      logs,
    };
  });
}

function PartyCell({ party, number, onSelectNumber }) {
  const displayNumber = String(number ?? "").trim();
  const digits = displayNumber.replace(/\D/g, "");
  const validDisplayNumber = digits && !/^0+$/.test(digits) ? displayNumber : "";
  const NumberButton = validDisplayNumber ? (
    <Button
      className="party-number-button"
      onClick={() => onSelectNumber(validDisplayNumber)}
      title="Select this number in the dialer"
      type="button"
    >
      {validDisplayNumber}
    </Button>
  ) : null;

  if (!party) {
    return (
      <>
        {NumberButton ?? <strong>Unknown</strong>}
        <small className="tag-unsaved">Not saved</small>
      </>
    );
  }

  return (
    <>
      <strong>{party.name}</strong>
      {NumberButton}
      {party.company ? <small>{party.company}</small> : null}
      <small className={party.type === "contact" ? "tag-saved" : "tag-user"}>{party.label}</small>
    </>
  );
}

export default function CallTable({ calls: rows, onSelectNumber = () => { } }) {
  const calls = Array.isArray(rows) ? rows : [];
  const [openKey, setOpenKey] = useState(null);
  const updateCall = useUpdateCall();
  const syncCall = useSyncCall();
  const employeesQuery = useEmployees(true);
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
            <td>
              <PartyCell party={c.from_party} number={c.from_number} onSelectNumber={onSelectNumber} />
            </td>
            <td>
              <PartyCell party={c.to_party} number={c.to_number} onSelectNumber={onSelectNumber} />
            </td>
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
            <td
              className="reason-cell"
              title={c.status === "completed" ? c.disposition_reason ?? "" : ""}
            >
              {c.status === "completed" ? c.disposition_reason || "—" : "—"}
            </td>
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
          key={selected.row_key}
          call={selected.parent}
          selectedLog={
            selected.logs.find(
              (log) => log.id === selected.log_id
            ) ?? selected.parent.latest_log ?? selected
          }
          employees={employeesQuery.data ?? []}
          employeesError={employeesQuery.error?.message ?? null}
          onClose={() => setOpenKey(null)}
          syncCall={syncCall}
          updateCall={updateCall}
        />
      ) : null}
    </>
  );
}