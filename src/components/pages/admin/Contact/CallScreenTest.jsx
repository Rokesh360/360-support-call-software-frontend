
import { useEffect, useState } from "react";
import CallScreen from "../Contact/CallScreen";

const createTestCall = () => ({
  id: 1,
  call_sid: "TEST_CALL_SID",
  customer_name: "Test Customer",
  customer_number: "+919876543210",
  status: "in-progress",
  answered_at: new Date().toISOString(),
  display_duration: 0,
  conversation_duration: 0,
});

export default function CallScreenTest() {
  const [showCall, setShowCall] = useState(true);
  const [testCall, setTestCall] = useState(createTestCall);

  useEffect(() => {
    if (!showCall || testCall.status !== "in-progress") return;

    const timer = setTimeout(() => {
      setTestCall((prev) => ({
        ...prev,
        status: "completed",
        display_duration: 30,
        conversation_duration: 30,
      }));
    }, 30000);

    return () => clearTimeout(timer);
  }, [showCall, testCall.status]);

  const openCall = () => {
    setTestCall(createTestCall());
    setShowCall(true);
  };

  return (
    <div className="container py-4">
      <h3>Call Screen Testing</h3>

      <button
        type="button"
        className="btn btn-primary"
        onClick={openCall}
      >
        Open Call Screen
      </button>

      {showCall && (
        <CallScreen
          call={testCall}
          testMode
          onClose={() => setShowCall(false)}
        />
      )}
    </div>
  );
}
