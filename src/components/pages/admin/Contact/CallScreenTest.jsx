import { useState } from "react";
import CallScreen from "../Contact/CallScreen";

export default function CallScreenTest() {
  const [showCall, setShowCall] = useState(true);

  const testCall = {
    id: 1,
    call_sid: "TEST_CALL_SID",
    customer_name: "Test Customer",
    customer_number: "+919876543210",
    status: "in-progress",
    answered_at: new Date().toISOString(),
    display_duration: 0,
    conversation_duration: 0,
  };

  return (
    <div className="container py-4">
      <h3>Call Screen Testing</h3>

      <button
        type="button"
        className="btn btn-primary"
        onClick={() => setShowCall(true)}
      >
        Open Call Screen
      </button>

      {showCall && (
        <CallScreen
          call={testCall}
          onClose={() => setShowCall(false)}
        />
      )}
    </div>
  );
}