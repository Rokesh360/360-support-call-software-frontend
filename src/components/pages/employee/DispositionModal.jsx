import { useState } from "react";
import { Input, Modal, Select } from "antd";
import { DISPOSITIONS } from "./constants";

export default function DispositionModal({ call, mutation, onClose }) {
  const isResolved = call.disposition === "resolved";
  const [disposition, setDisposition] = useState(call.disposition ?? undefined);
  const [reason, setReason] = useState(call.disposition_reason ?? "");
  const [touched, setTouched] = useState(false);

  const reasonInvalid = reason.trim().length < 3;

  const submit = () => {
    if (isResolved) return;
    setTouched(true);
    if (!disposition || reasonInvalid) return;
    mutation.mutate({ call, disposition, reason: reason.trim() }, { onSuccess: onClose });
  };

  return (
    <Modal
      confirmLoading={mutation.isPending}
      footer={isResolved ? null : undefined}
      okText="Save outcome"
      onCancel={onClose}
      onOk={submit}
      open
      title={`Update outcome · ${call.customer_name || call.customer_number || "Unknown caller"}`}
    >
      {isResolved ? (
        <span className="resolved">Resolved</span>
      ) : (
        <>
          <div className="form-field" style={{ marginBottom: 14 }}>
            <span>Outcome</span>
            <Select
              onChange={setDisposition}
              options={Object.entries(DISPOSITIONS).map(([value, label]) => ({ value, label }))}
              placeholder="Select outcome"
              status={touched && !disposition ? "error" : undefined}
              style={{ width: "100%" }}
              value={disposition}
            />
          </div>

          <div className="form-field">
            <span>Reason (required)</span>
            <Input.TextArea
              maxLength={1000}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why was this outcome chosen?"
              rows={4}
              showCount
              status={touched && reasonInvalid ? "error" : undefined}
              value={reason}
            />
            {touched && reasonInvalid ? (
              <small className="inline-error" style={{ margin: "6px 0 0" }}>Enter at least 3 characters.</small>
            ) : null}
          </div>
        </>
      )}

      {!isResolved && mutation.error ? (
        <p className="inline-error" role="alert" style={{ margin: "12px 0 0" }}>{mutation.error.message}</p>
      ) : null}
    </Modal>
  );
}