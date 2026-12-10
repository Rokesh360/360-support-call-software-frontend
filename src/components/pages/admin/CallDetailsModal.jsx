
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Button, Input } from "reactstrap";
import { CallRecordingAPI } from "@/lib/API";
import { toast } from "react-toastify";
import { OUTCOMES, fmtSeconds, fmtTime } from "../callFormat/callFormat";
import CallRecording from "@/components/CallRecording";

function Row({ label, children }) {
  return (
    <div className="detail-item">
      <dt>{label}</dt>
      <dd>{children ?? "–"}</dd>
    </div>
  );
}

export default function CallDetailsModal({
  call,
  selectedLog,
  onClose,
  updateCall,
  syncCall,
}) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Use the selected log instead of the parent's latest log.
  const log = selectedLog ?? call.latest_log ?? call;

  // Merge parent details and selected log details.
  const details = {
    ...call,
    ...log,
    id: call.id,
    customer_number: call.customer_number,
    agent_number: call.agent_number,
    agent: call.agent,
  };

  const raw = details.payload ?? details.raw_payload ?? {};

  const status =
    details.display_status ??
    details.status ??
    details.new_status ??
    "unknown";
  const isCompleted = details.display_status === "completed";


  const handleDisposition = (value) => {
    updateCall.mutate(
      {
        call,
        patch: {
          disposition: value || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("Call disposition updated successfully!");
        },
        onError: (error) => {
          toast.error(
            error.message || "Failed to update call disposition."
          );
        },
      }
    );
  };

  const handleReason = (value) => {
    if (value !== (details.disposition_reason ?? "")) {
      updateCall.mutate(
        {
          call,
          patch: {
            disposition_reason: value,
          },
        },
        {
          onSuccess: () => {
            toast.success("Disposition reason updated successfully!");
          },
          onError: (error) => {
            toast.error(
              error.message || "Failed to update disposition reason."
            );
          },
        }
      );
    }
  };

  const handleSync = () => {
    syncCall.mutate(call, {
      onSuccess: () => toast.success("Exotel status synced successfully!"),
      onError: (error) =>
        toast.error(error.message || "Failed to sync Exotel status."),
    });
  };

  return createPortal(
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
            <h2 id="call-modal-title">
              {details.customer_name ||
                details.customer_number ||
                "Unknown caller"}
            </h2>

            <span className={`badge badge-${status}`}>
              {status}
            </span>
          </div>

          <Button
            aria-label="Close"
            className="table-action"
            onClick={onClose}
            type="button"
          >
            ✕
          </Button>
        </div>

        <dl className="detail-grid">
          <Row label="Direction">
            {details.direction === "inbound"
              ? "Incoming"
              : details.direction === "outbound"
                ? "Outgoing"
                : details.direction}
          </Row>

          <Row label="Customer number">
            {details.customer_number}
          </Row>

          <Row label="Agent number">
            {details.agent_number}
          </Row>

          <Row label="Agent">
            {details.agent?.name}
          </Row>

          <Row label="ExoPhone">
            {raw.PhoneNumber}
          </Row>

          <Row label="Call SID">
            {details.call_sid}
          </Row>

          <Row label="Started">
            {fmtTime(details.started_at)}
          </Row>

          <Row label="Ended">
            {fmtTime(details.ended_at)}
          </Row>

          <Row label="Talk time">
            {fmtSeconds(details.conversation_duration)}
          </Row>

          <Row label="Total (ring + talk)">
            {fmtSeconds(details.duration)}
          </Row>

          <Row label="Disconnected by">
            {details.disconnected_by}
          </Row>

          <Row label="Price">
            {raw.Price != null ? `₹${raw.Price}` : null}
          </Row>
        </dl>

        {details.recording_url ? (
          <div className="detail-block">
            <span className="detail-label">Recording</span>

            <CallRecording
              call={details}
              endpoint={CallRecordingAPI}
            />
          </div>
        ) : null}

        {isCompleted ? (
          <>
            <label className="form-field">
              <span>Disposition</span>

              {details.disposition === "resolved" ? (
                <span className="resolved">
                  {OUTCOMES.resolved}
                </span>
              ) : (
                <Input
                  type="select"
                  key={`disp-${details.id}-${details.disposition ?? ""}`}
                  defaultValue={details.disposition ?? ""}
                  onChange={(e) => handleDisposition(e.target.value)}
                >
                  <option value="">Select outcome</option>

                  {Object.entries(OUTCOMES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Input>
              )}
            </label>

            <label className="form-field">
              <span>Disposition reason</span>

              <Input
                type="textarea"
                key={`reason-${details.id}-${details.disposition_reason ?? ""}`}
                defaultValue={details.disposition_reason ?? ""}
                placeholder="Add reason for this disposition"
                onBlur={(e) => handleReason(e.target.value)}
              />
            </label>
          </>
        ) : null}

        {updateCall.error ? (
          <p
            className="inline-error"
            role="alert"
            style={{ margin: "12px 0 0" }}
          >
            {updateCall.error.message}
          </p>
        ) : null}

        <div className="modal-footer">
          {isCompleted && details.call_sid ? (
            <Button
              className="button button-secondary"
              disabled={syncCall.isPending}
              onClick={handleSync}
              type="button"
            >
              {syncCall.isPending
                ? "Syncing…"
                : "Sync Exotel status"}
            </Button>
          ) : null}

          <Button
            className="button button-primary"
            onClick={onClose}
            type="button"
          >
            Close
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
