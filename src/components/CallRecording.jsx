import { useEffect, useRef, useState } from "react";
import { Button } from "reactstrap";
import { apiFetch } from "@/lib/apiClient";

export default function CallRecording({ call, endpoint }) {
  const [src, setSrc] = useState(null);
  const [state, setState] = useState("idle"); // idle | loading | ready | error
  const [message, setMessage] = useState("");
  const objectUrl = useRef(null);

  useEffect(() => () => objectUrl.current && URL.revokeObjectURL(objectUrl.current), []);

  if (!call.recording_url) return "—";

  const load = async () => {
    setState("loading");
    try {
      const res = await apiFetch(endpoint.replace(":id", encodeURIComponent(call.id)), {
        headers: { Accept: "audio/*, application/octet-stream" },
      });
      const type = res.headers.get("content-type") ?? "";
      if (!res.ok || type.includes("json") || type.includes("html")) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message ?? `HTTP ${res.status}`);
      }
      const blob = new Blob([await res.blob()], { type: "audio/mpeg" });
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = URL.createObjectURL(blob);
      setSrc(objectUrl.current);
      setState("ready");
    } catch (e) {
      setMessage(e.message);
      setState("error");
    }
  };

  if (state === "ready") {
    return <audio aria-label={`Recording for call ${call.id}`} autoPlay controls src={src} />;
  }

  return (
    <div>
      <Button className="table-action" disabled={state === "loading"} onClick={load} type="button">
        {state === "loading" ? "Loading…" : "▶ Play"}
      </Button>
      {state === "error" ? (
        <small className="inline-error" role="alert">{message || "Recording could not be loaded."}</small>
      ) : null}
    </div>
  );
}