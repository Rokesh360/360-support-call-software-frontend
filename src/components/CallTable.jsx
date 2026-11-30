
import { useMemo, useState } from "react";
import { Button } from "reactstrap";
import { useSyncCall, useUpdateCall } from "@/hooks/api/useCalls";
import { CallRecordingAPI } from "@/lib/API";
import DataTable from "@/components/ui/DataTable";
import {
  OUTCOMES,
  OUTCOME_TONE,
  fmtSeconds,
} from "./pages/callFormat/callFormat";
import CallDetailsModal from "./pages/admin/CallDetailsModal";
import CallRecording from "./CallRecording";

const TABLE_COLUMNS = [
  { key: "customer", label: "Customer" },
  { key: "agent", label: "Agent" },
  { key: "direction", label: "Direction" },
  { key: "call_sid", label: "Call SID" },
  { key: "status", label: "Status" },
  { key: "outcome", label: "Outcome" },
  { key: "disposition", label: "Disposition" },
  { key: "disposition_reason", label: "Disposition reason" },
  { key: "duration", label: "Duration" },
  { key: "recording", label: "Recording" },
  { key: "details", label: "Details" },
];

export default function CallTable({ calls: rows }) {
  const calls = Array.isArray(rows) ? rows : [];

  const [selectedLog, setSelectedLog] = useState(null);

  const updateCall = useUpdateCall();
  const syncCall = useSyncCall();

  const error = updateCall.error ?? syncCall.error;

  // One table row per call log
  const callRows = useMemo(() => {
    return calls.flatMap((call) => {
      const logs = Array.isArray(call.logs) ? call.logs : [];

      return logs.map((log) => ({
        ...call,
        ...log,
        parent_call: call,
        parent_call_id: call.id,
        id: log.id,
        log_id: log.id,
        customer_number: call.customer_number,
        agent_number: call.agent_number,
        agent: call.agent,
      }));
    });
  }, [calls]);

  if (!callRows.length) {
    return <p className="empty-state">No call logs found.</p>;
  }

  return (
    <>
      {error && !selectedLog ? (
        <p className="inline-error" role="alert">
          {error.message}
        </p>
      ) : null}

      <DataTable columns={TABLE_COLUMNS}>
        {callRows.map((log) => {
          const direction = log.direction;
          const status = log.status ?? log.new_status ?? "unknown";
          const disposition = log.disposition;
          const reason = log.disposition_reason;

          const outcome =
            status === "completed"
              ? "Completed"
              : ["failed", "busy", "no-answer", "canceled"].includes(status)
                ? "Unsuccessful"
                : "—";

          const recordingCall = {
            ...log.parent_call,
            ...log,
            id: log.parent_call_id,
          };

          return (
            <tr key={`log-${log.log_id}`}>
              <td>
                <strong>
                  {log.customer_name ||
                    log.customer_number ||
                    "Unknown caller"}
                </strong>
              </td>

              <td>
                {log.agent?.name || log.agent_number || "—"}
              </td>

              <td>
                <span
                  className={`direction-label direction-${direction ?? ""}`}
                >
                  {direction === "inbound"
                    ? "Incoming"
                    : direction === "outbound"
                      ? "Outgoing"
                      : "—"}
                </span>
              </td>

              <td className="reason-cell" title={log.call_sid ?? ""}>
                {log.call_sid || "—"}
              </td>

              <td>
                <span className={`badge badge-${status}`}>
                  {status}
                </span>
              </td>

              <td>
                <span
                  className={`outcome-text outcome-${
                    OUTCOME_TONE[outcome] ?? "warn"
                  }`}
                >
                  {outcome}
                </span>
              </td>

              <td>
                {OUTCOMES[disposition] ?? "—"}
              </td>

              <td
                className="reason-cell"
                title={reason ?? ""}
              >
                {reason || "—"}
              </td>

              <td>
                {fmtSeconds(log.conversation_duration ?? log.duration)}
              </td>

              <td>
                <CallRecording
                  call={recordingCall}
                  endpoint={CallRecordingAPI}
                />
              </td>

              <td>
                <Button
                  className="table-action"
                  type="button"
                  onClick={() => setSelectedLog(log)}
                >
                  Details
                </Button>
              </td>
            </tr>
          );
        })}
      </DataTable>

      {selectedLog ? (
        <CallDetailsModal
          call={selectedLog.parent_call}
          selectedLog={selectedLog}
          onClose={() => setSelectedLog(null)}
          syncCall={syncCall}
          updateCall={updateCall}
        />
      ) : null}
    </>
  );
}
