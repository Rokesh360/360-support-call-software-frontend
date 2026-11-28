import { useEffect, useRef, useState } from "react";
import { Button, Input } from "reactstrap";
import { useSyncCall, useUpdateCall } from "@/hooks/api/useCalls";
import { CallRecordingAPI } from "@/lib/API";
import CallRecording from "./CallRecording";
import DataTable from "@/components/ui/DataTable";

const OUTCOMES = { resolved: "Resolved", "follow-up": "Needs follow-up", escalated: "Escalated" };
const TABLE_COLUMNS = [
  { key: "customer", label: "Customer" },
  { key: "direction", label: "Direction" },
  { key: "status", label: "Status" },
  { key: "outcome", label: "Outcome" },
  { key: "disposition", label: "Disposition" },
  { key: "disposition_reason", label: "Disposition reason" },
  { key: "duration", label: "Duration" },
  { key: "recording", label: "Recording" },
  { key: "details", label: <span className="sr-only">Details</span> },
];

const OUTCOME_TONE = {
  "Call was successful": "ok",
  "Call in progress": "ok",
  "Call is connecting": "ok",
  "Client hung-up during call": "bad",
  "Client hung-up before connecting to agent": "warn",
  "Number was busy": "warn",
  "Call was canceled": "warn",
};

function fmtSeconds(value) {
  if (value == null) return "–";
  const s = Math.max(0, Number(value));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s % 60)}`;
}

const timeFmt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Kolkata",
});
const fmtTime = (iso) => (iso ? timeFmt.format(new Date(iso)) : "–");

function Row({ label, children }) {
  return (
    <div className="detail-item">
      <dt>{label}</dt>
      <dd>{children ?? "–"}</dd>
    </div>
  );
}

function CallDetailsModal({ call, onClose, updateCall, syncCall }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const raw = call.raw_payload ?? {};

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        aria-labelledby="call-modal-title"
        aria-modal="true"
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
      >
        <div className="modal-header">
          <div>
            <h2 id="call-modal-title">{call.customer_name || call.customer_number || "Unknown caller"}</h2>
            <span className={`badge badge-${call.display_status}`}>{call.display_status}</span>
          </div>
          <Button aria-label="Close" className="table-action" onClick={onClose} type="button">✕</Button>
        </div>

        {/* <p className={`outcome outcome-${OUTCOME_TONE[call.outcome_message] ?? "warn"}`}>{call.outcome_message}</p> */}

        <dl className="detail-grid">
          <Row label="Direction">{call.direction}</Row>
          <Row label="Customer number">{call.customer_number}</Row>
          <Row label="Agent number">{call.agent_number}</Row>
          <Row label="ExoPhone">{raw.PhoneNumber}</Row>
          <Row label="Started">{fmtTime(call.started_at)}</Row>
          <Row label="Ended">{fmtTime(call.ended_at)}</Row>
          <Row label="Talk time">{fmtSeconds(call.conversation_duration)}</Row>
          <Row label="Total (ring + talk)">{fmtSeconds(call.duration)}</Row>
          <Row label="Disconnected by">{call.disconnected_by}</Row>
          {/* <Row label="Answered by">{raw.AnsweredBy}</Row> */}
          <Row label="Price">{raw.Price != null ? `₹${raw.Price}` : null}</Row>
          {/* <Row label="Call ID"><code>{call.call_sid}</code></Row> */}
        </dl>

        {call.recording_url ? (
          <div className="detail-block">
            <span className="detail-label">Recording</span>
            <CallRecording call={call} endpoint={CallRecordingAPI} />
          </div>
        ) : null}

        <label className="form-field">
          <span>Call notes</span>
          <Input
            type="textarea"
            key={`notes-${call.id}-${call.notes ?? ""}`}
            defaultValue={call.notes ?? ""}
            placeholder="Add notes for this call"
            onBlur={(e) =>
              e.target.value !== (call.notes ?? "") &&
              updateCall.mutate({ call, patch: { notes: e.target.value } })
            }
          />
        </label>

        <label className="form-field">
          <span>Disposition</span>
          {call.disposition === "resolved" ? (
            <span className="resolved">
              {OUTCOMES.resolved}
            </span>
          ) : (
            <Input
              type="select"
              key={`disp-${call.id}-${call.disposition ?? ""}`}
              defaultValue={call.disposition ?? ""}
              onChange={(e) => updateCall.mutate({ call, patch: { disposition: e.target.value || null } })}
            >
              <option value="">Select outcome</option>
              {Object.entries(OUTCOMES).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Input>
          )}
        </label>

        <div className="modal-footer">
          {call.call_sid ? (
            <Button
              className="button button-secondary"
              disabled={syncCall.isPending}
              onClick={() => syncCall.mutate(call)}
              type="button"
            >
              {syncCall.isPending ? "Syncing…" : "Sync Exotel status"}
            </Button>
          ) : null}
          <Button className="button button-primary" onClick={onClose} type="button">Close</Button>
        </div>
      </div>
    </div>
  );
}

export default function CallTable({ calls }) {
  const [openId, setOpenId] = useState(null);
  const updateCall = useUpdateCall();
  const syncCall = useSyncCall();
  const error = updateCall.error ?? syncCall.error;
  const selected = calls.find((c) => c.id === openId) ?? null;

  if (!calls.length) return <p className="empty-state">No call records found.</p>;

  return (
    <>
      {error ? <p className="inline-error" role="alert">{error.message}</p> : null}
      <DataTable columns={TABLE_COLUMNS}>
          {calls.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.customer_name || c.customer_number || "Unknown caller"}</strong>
                  {c.customer_name ? <small>{c.customer_number}</small> : null}
                </td>
                <td><span className="direction-label">{c.direction || "—"}</span></td>
                <td><span className={`badge badge-${c.display_status}`}>{c.display_status || "unknown"}</span></td>
                <td>
                  <span className={`outcome-text outcome-${OUTCOME_TONE[c.outcome_message] ?? "warn"}`}>
                    {c.outcome_message}
                  </span>
                </td>
                <td>{OUTCOMES[c.disposition] ?? "—"}</td>
                <td>{c.disposition_reason || "—"}</td>
                <td>{fmtSeconds(c.conversation_duration)}</td>
                <td><CallRecording call={c} endpoint={CallRecordingAPI} /></td>
                <td>
                  <Button className="table-action" onClick={() => setOpenId(c.id)} type="button">Details</Button>
                </td>
              </tr>
          ))}
      </DataTable>

      {selected ? (
        <CallDetailsModal
          call={selected}
          onClose={() => setOpenId(null)}
          syncCall={syncCall}
          updateCall={updateCall}
        />
      ) : null}
    </>
  );
}