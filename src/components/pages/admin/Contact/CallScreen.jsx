import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCall, useSyncCall } from "@/hooks/api/useCalls";
import { fmtSeconds } from "../../callFormat/callFormat";
import useCallAudio from "@/hooks/api/useCallAudio";

const RINGING = new Set(["queued", "ringing"]);
const LIVE = new Set(["queued", "ringing", "in-progress"]);
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];

const ENDED_TITLE = {
  completed: "Call ended",
  busy: "Number was busy",
  "no-answer": "No answer",
  failed: "Call failed",
  canceled: "Call canceled",
};

const QUALITY = {
  good: { label: "Good connection", tone: "good" },
  fair: { label: "Fair connection", tone: "fair" },
  poor: { label: "Poor connection", tone: "poor" },
};

/** Live loudness (0-100) of a MediaStream. */
function useLevel(stream, active) {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (!stream || !active) {
      setLevel(0);
      return;
    }
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let raf;
    const tick = () => {
      analyser.getByteFrequencyData(data);
      setLevel(Math.min(100, (data.reduce((a, b) => a + b, 0) / data.length) * 1.6));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      ctx.close();
    };
  }, [stream, active]);

  return level;
}

function Ctl({ label, icon, active, danger, disabled, onClick, title }) {
  return (
    <div className="ctl">
      <button
        aria-label={label}
        aria-pressed={active}
        className={`ctl-btn${active ? " is-active" : ""}${danger ? " is-danger" : ""}`}
        disabled={disabled}
        onClick={onClick}
        title={title}
        type="button"
      >
        {icon}
      </button>
      <span>{label}</span>
    </div>
  );
}

export default function CallScreen({
  call: initial,
  onClose,
  phone = null,
  testMode = false,
}) {
  const callQuery = useCall(initial.id, !testMode, {
    poll: !testMode,
  });
  const syncCall = useSyncCall();
  const call = testMode ? initial : callQuery.data ?? initial;
  const status = call.status ?? "queued";

  const ringing = RINGING.has(status);
  const connected = status === "in-progress";
  const live = LIVE.has(status);
  const webrtc = Boolean(phone);

  const [muted, setMuted] = useState(false);
  const [pad, setPad] = useState(false);
  const [typed, setTyped] = useState("");

  // timer counts from the real pickup time
  const answeredAt = call.answered_at ? new Date(call.answered_at).getTime() : null;
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!connected) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [connected]);
  const elapsed = connected ? Math.max(0, Math.floor((now - (answeredAt ?? now)) / 1000)) : null;
  const finalTime = !live ? call.display_duration ?? call.conversation_duration : null;

  // localhost: the webhook can't reach you, so pull this call's status while it is live
  const syncRef = useRef(syncCall);
  syncRef.current = syncCall;
  useEffect(() => {
    if (!live || !call.call_sid) return;
    const t = setInterval(() => syncRef.current.mutate(call), 5000);
    return () => clearInterval(t);
  }, [live, call.call_sid]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (testMode || !live || !call.call_sid) return;

    const t = setInterval(
      () => syncRef.current.mutate(call),
      5000
    );

    return () => clearInterval(t);
  }, [testMode, live, call.call_sid]);

  const audio = useCallAudio({ stream: phone?.remoteStream ?? null, enabled: connected });
  const micLevel = useLevel(phone?.localStream ?? null, connected && !muted);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    phone?.mute?.(next);
  };

  const press = (d) => {
    setTyped((v) => (v + d).slice(-20));
    phone?.sendDigits?.(d);
  };

  const hangUp = () => {
    phone?.hangup?.();
    onClose();
  };

  const name = call.customer_name || call.customer_number;
  const quality = QUALITY[phone?.quality] ?? null;
  const noWebrtc = "Needs browser calling (WebRTC)";

  const statusText = ringing
    ? status === "queued" ? "Calling your phone…" : "Ringing…"
    : connected
      ? "Connected"
      : ENDED_TITLE[status] ?? "Call ended";

  return createPortal(
    <div className="modal-backdrop">
      <div className="modal call-screen" role="dialog" aria-modal="true" aria-label="Call screen">
        <div className="cs-top">
          <span className={`cs-pill cs-pill-${connected ? "live" : live ? "wait" : "end"}`}>
            <i /> {connected ? "LIVE" : live ? "CONNECTING" : "ENDED"}
          </span>
          {quality && connected ? (
            <span className={`cs-quality cs-quality-${quality.tone}`} title={quality.label}>
              <b /><b /><b />
            </span>
          ) : null}
        </div>

        <div className={`cs-avatar${ringing ? " is-ringing" : ""}${connected ? " is-live" : ""}`}>
          {String(name ?? "?").charAt(0).toUpperCase()}
        </div>

        <h2 className="cs-name">{name}</h2>
        {call.customer_name ? <p className="cs-sub">{call.customer_number}</p> : null}

        <p className={`cs-status cs-status-${status}`}>{statusText}</p>

        {connected ? <p className="cs-timer">{fmtSeconds(elapsed)}</p> : null}
        {!live && finalTime != null ? <p className="cs-timer">{fmtSeconds(finalTime)}</p> : null}

        {ringing ? (
          <p className="cs-sub">
            {status === "queued"
              ? "Answer your phone. We connect the customer next."
              : "Waiting for the customer to pick up."}
          </p>
        ) : null}

        {connected ? (
          <>
            <div className="cs-meter" aria-hidden="true">
              <span style={{ width: `${muted ? 0 : micLevel}%` }} />
            </div>
            <p className="cs-sub">
              {webrtc
                ? muted ? "Microphone muted" : audio.playing ? "Receiving call audio" : "Connecting audio…"
                : "Audio plays on your phone. Browser audio is not connected."}
            </p>
          </>
        ) : null}

        {pad && live ? (
          <div className="cs-pad">
            <output>{typed || "\u00A0"}</output>
            <div className="cs-pad-grid">
              {KEYS.map((k) => (
                <button disabled={!connected || !webrtc} key={k} onClick={() => press(k)} type="button">
                  {k}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {audio.element}

        {live ? (
          <div className="cs-controls">
            <Ctl
              active={muted}
              disabled={!connected || !webrtc}
              icon={muted ? "🔇" : "🎙"}
              label={muted ? "Unmute" : "Mute"}
              onClick={toggleMute}
              title={webrtc ? undefined : noWebrtc}
            />
            <Ctl
              active={!audio.speakerOn}
              disabled={!connected || !webrtc}
              icon={audio.speakerOn ? "🔊" : "🔈"}
              label="Speaker"
              onClick={audio.toggleSpeaker}
              title={webrtc ? undefined : noWebrtc}
            />
            <Ctl
              active={pad}
              disabled={!connected}
              icon="⌗"
              label="Keypad"
              onClick={() => setPad((v) => !v)}
            />
            <Ctl danger icon="📞" label={webrtc ? "End" : "Hide"} onClick={hangUp} />
          </div>
        ) : (
          <button className="cs-close" onClick={onClose} type="button">Close</button>
        )}
      </div>
    </div>,
    document.body,
  );
}