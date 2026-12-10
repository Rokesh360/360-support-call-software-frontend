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

function normalizePhone(value) {
  return String(value ?? "").replace(/\D/g, "").replace(/^0+/, "");
}

export default function EmployeeCallsTable({ calls, onEdit }) {
  return (
    <DataTable columns={COLUMNS}>
      {calls.map((call) => {
        const log = call.latest_log ?? call.logs?.[0] ?? {};
        const status = call.status ?? log.status;
        const displayStatus = call.display_status ?? log.display_status ?? status;
        const direction = call.direction ?? log.direction;
        const disposition = call.disposition ?? log.disposition;
        const isResolved = disposition === "resolved";
        const dispositionReason =
          call.disposition_reason ?? log.disposition_reason;
        const conversationDuration =
          call.conversation_duration ??
          call.display_duration ??
          log.conversation_duration ??
          log.display_duration ??
          log.duration;
        const employeePhone = normalizePhone(call.user?.phone);
        const customerIsEmployee =
          employeePhone &&
          normalizePhone(call.customer_number) === employeePhone;
        const alternateCustomerNumber = customerIsEmployee
          ? [call.from_number, call.to_number].find(
              (number) => normalizePhone(number) !== employeePhone
            )
          : null;
        const customerName =
          call.user?.name &&
          call.customer_name?.trim().toLowerCase() ===
            call.user.name.trim().toLowerCase()
            ? null
            : call.customer_name;
        const customerNumber =
          customerIsEmployee
            ? alternateCustomerNumber ?? null
            : call.customer_number;
        const normalizedCall = {
          ...call,
          customer_name: customerName,
          customer_number: customerNumber,
          status,
          display_status: displayStatus,
          direction,
          disposition,
          disposition_reason: dispositionReason,
          conversation_duration: conversationDuration,
          started_at: call.started_at ?? log.started_at,
          recording_url: call.recording_url ?? log.recording_url,
        };

        return (
          <tr key={call.id}>
            <td>
              <strong>{customerName || customerNumber || "Unknown caller"}</strong>
              {customerName && customerNumber ? <small>{customerNumber}</small> : null}
            </td>
            <td className="direction-label">{direction ?? "—"}</td>
            <td>
              <span className={`badge badge-${displayStatus}`}>
                {displayStatus ?? "unknown"}
              </span>
            </td>
            <td>
              {isResolved ? (
                <span className="resolved">Resolved</span>
              ) : (
                DISPOSITIONS[disposition] ??
                (status === "completed" ? "Pending" : "—")
              )}
            </td>
            <td
              className="reason-cell"
              title={status === "completed" ? dispositionReason ?? "" : ""}
            >
              {status === "completed" ? dispositionReason || "—" : "—"}
            </td>
            <td>{formatDuration(conversationDuration)}</td>
            <td>{formatDate(call.started_at ?? log.started_at ?? call.created_at)}</td>
            <td><CallRecording call={normalizedCall} endpoint={`${EmployeeCallsAPI}/:id/recording`} /></td>
            <td>
              {displayStatus === "completed" && !isResolved ? (
                <Button className="table-action" onClick={() => onEdit(normalizedCall)} type="button">
                  {disposition ? "Edit" : "Update"}
                </Button>
              ) : null}
            </td>
          </tr>
        );
      })}
    </DataTable>
  );
}