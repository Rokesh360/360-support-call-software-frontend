import { useEffect, useRef, useState } from "react";

export default function useCallAudio({ stream, enabled }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!stream || !enabled) {
      el.srcObject = null;
      setPlaying(false);
      return;
    }

    el.srcObject = stream;
    el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [stream, enabled]);

  return {
    available: Boolean(stream),
    playing,
    speakerOn,
    toggleSpeaker: () => setSpeakerOn((v) => !v),
    ref,
  };
}