
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Input } from "reactstrap";
import { CallRecordingAPI } from "@/lib/API";
import { toast } from "react-toastify";
import {
  OUTCOMES,
  fmtSeconds,
  fmtTime,
} from "../callFormat/callFormat";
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
  employees = [],
  employeesError = null,
}) {
  // Selected call log
  const log = selectedLog ?? call.latest_log ?? call;

  // Merge parent call and selected log details
  const details = {
    ...call,
    ...log,
    id: call.id,
    customer_number: call.customer_number,
    agent_number: call.agent_number,
    agent: call.agent,
  };

  const [escalatedToUserId, setEscalatedToUserId] = useState(
    String(details.escalated_to_user_id ?? "")
  );

  const [selectedDisposition, setSelectedDisposition] =
    useState(details.disposition ?? "");

  const raw = details.payload ?? details.raw_payload ?? {};

  const status =
    details.display_status ??
    details.status ??
    details.new_status ??
    "unknown";

  const isCompleted = status === "completed";

  // Close modal when Escape is pressed
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Update local state when call details change.
  // This does not trigger any API.
  useEffect(() => {
    setSelectedDisposition(details.disposition ?? "");

    setEscalatedToUserId(
      String(details.escalated_to_user_id ?? "")
    );
  }, [
    call.id,
    log.id,
    details.disposition,
    details.escalated_to_user_id,
  ]);

  // Update call disposition
  const handleDisposition = (value) => {
    const previousDisposition = selectedDisposition;

    setSelectedDisposition(value);

    // Wait until an employee is selected
    if (value === "escalated") {
      return;
    }

    updateCall.mutate(
      {
        call,
        patch: {
          disposition: value || null,
          escalated_to_user_id: null,
        },
      },
      {
        onSuccess: () => {
          setEscalatedToUserId("");

          toast.success(
            "Call disposition updated successfully!"
          );
        },
        onError: (error) => {
          setSelectedDisposition(previousDisposition);

          toast.error(
            error.message ||
              "Failed to update call disposition."
          );
        },
      }
    );
  };

  // Escalate call to selected employee
  const handleEscalation = (value) => {
    if (!value || updateCall.isPending) {
      return;
    }

    const userId = Number(value);

    if (!Number.isInteger(userId) || userId <= 0) {
      toast.error("Invalid employee selected.");
      return;
    }

    updateCall.mutate(
      {
        call,
        patch: {
          disposition: "escalated",
          escalated_to_user_id: userId,
        },
      },
      {
        onSuccess: () => {
          setEscalatedToUserId(String(userId));
          setSelectedDisposition("escalated");

          toast.success("Call escalated successfully!");
        },
        onError: (error) => {
          toast.error(
            error.message || "Failed to escalate call."
          );
        },
      }
    );
  };

  // Update disposition reason
  const handleReason = (value) => {
    if (value === (details.disposition_reason ?? "")) {
      return;
    }

    updateCall.mutate(
      {
        call,
        patch: {
          disposition_reason: value,
        },
      },
      {
        onSuccess: () => {
          toast.success(
            "Disposition reason updated successfully!"
          );
        },
        onError: (error) => {
          toast.error(
            error.message ||
              "Failed to update disposition reason."
          );
        },
      }
    );
  };

  // Exotel sync API is triggered ONLY by button click
  const handleSync = () => {
    if (
      syncCall.isPending ||
      !call.id ||
      !details.call_sid
    ) {
      return;
    }

    syncCall.mutate(call, {
      onSuccess: () => {
        toast.success(
          "Exotel status synced successfully!"
        );
      },
      onError: (error) => {
        toast.error(
          error.message ||
            "Failed to sync Exotel status."
        );
      },
    });
  };

  return createPortal(
    <div
      className="modal-backdrop"
      onClick={onClose}
    >
      <div
        aria-labelledby="call-modal-title"
        aria-modal="true"
        className="modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        {/* Modal header */}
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

        {/* Call details */}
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
            {raw.Price != null
              ? `₹${raw.Price}`
              : null}
          </Row>
        </dl>

        {/* Call recording */}
        {details.recording_url ? (
          <div className="detail-block">
            <span className="detail-label">
              Recording
            </span>

            <CallRecording
              call={details}
              endpoint={CallRecordingAPI}
            />
          </div>
        ) : null}

        {/* Disposition */}
        <label className="form-field">
          <span>Disposition</span>

          {details.disposition === "resolved" ? (
            <span className="resolved">
              {OUTCOMES.resolved}
            </span>
          ) : (
            <Input
              type="select"
              value={selectedDisposition}
              disabled={updateCall.isPending}
              onChange={(event) =>
                handleDisposition(event.target.value)
              }
            >
              <option value="">
                Select outcome
              </option>

              {Object.entries(OUTCOMES).map(
                ([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                )
              )}
            </Input>
          )}
        </label>

        {/* Escalated employee dropdown */}
        {selectedDisposition === "escalated" ? (
          <label className="form-field">
            <span>Escalated to employee</span>

            <Input
              type="select"
              value={escalatedToUserId}
              disabled={updateCall.isPending}
              onChange={(event) =>
                handleEscalation(event.target.value)
              }
            >
              <option value="">
                Select employee
              </option>

              {employees.map((employee) => (
                <option
                  key={employee.id}
                  value={employee.id}
                >
                  {employee.name}
                  {employee.phone
                    ? ` (${employee.phone})`
                    : ""}
                </option>
              ))}
            </Input>

            {employeesError ? (
              <p
                className="inline-error"
                role="alert"
              >
                {employeesError}
              </p>
            ) : null}
          </label>
        ) : null}

        {/* Disposition reason */}
        <label className="form-field">
          <span>Disposition reason</span>

          <Input
            type="textarea"
            key={`reason-${details.id}-${details.disposition_reason ?? ""}`}
            defaultValue={
              details.disposition_reason ?? ""
            }
            placeholder="Add reason for this disposition"
            disabled={updateCall.isPending}
            onBlur={(event) =>
              handleReason(event.target.value)
            }
          />
        </label>

        {/* Update API error */}
        {updateCall.error ? (
          <p
            className="inline-error"
            role="alert"
            style={{ margin: "12px 0 0" }}
          >
            {updateCall.error.message}
          </p>
        ) : null}

        {/* Modal footer */}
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
