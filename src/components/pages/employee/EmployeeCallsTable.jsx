import { Button } from "reactstrap";
import CallRecording from "@/components/CallRecording";
import DataTable from "@/components/ui/DataTable";
import { EmployeeCallsAPI } from "@/lib/API";
import { DISPOSITIONS } from "./constants";
import { formatDate, formatDuration } from "./utils";

const COLUMNS = [
  { key: "customer", label: "Customer" },
  { key: "direction", label: "Direction" },
  { key: "status", label: "Status" },
  { key: "disposition", label: "Outcome" },
  { key: "reason", label: "Reason" },
  { key: "duration", label: "Talk time" },
  { key: "date", label: "Date" },
  { key: "recording", label: "Recording" },
  { key: "action", label: "" },
];

export default function EmployeeCallsTable({ calls, onEdit }) {
  return (
    <DataTable columns={COLUMNS}>
      {calls.map((call) => (
        <tr key={call.id}>
          <td>
            <strong>{call.customer_name || call.customer_number || "Unknown caller"}</strong>
            {call.customer_name && call.customer_number ? <small>{call.customer_number}</small> : null}
          </td>
          <td className="direction-label">{call.direction ?? "—"}</td>
          <td>
            <span className={`badge badge-${call.display_status ?? call.status}`}>
              {call.display_status ?? call.status ?? "unknown"}
            </span>
          </td>
          <td>{DISPOSITIONS[call.disposition] ?? (call.status === "completed" ? "Pending" : "—")}</td>
          <td className="reason-cell" title={call.disposition_reason ?? ""}>
            {call.disposition_reason || "—"}
          </td>
          <td>{formatDuration(call.conversation_duration)}</td>
          <td>{formatDate(call.started_at ?? call.created_at)}</td>
          <td><CallRecording call={call} endpoint={`${EmployeeCallsAPI}/:id/recording`} /></td>
          <td>
            {call.status === "completed" ? (
              <Button className="table-action" onClick={() => onEdit(call)} type="button">
                {call.disposition ? "Edit" : "Update"}
              </Button>
            ) : null}
          </td>
        </tr>
      ))}
    </DataTable>
  );
}