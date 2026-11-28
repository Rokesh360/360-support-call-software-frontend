import { useCallStats } from "@/hooks/api/useCalls";
import { useCallDiversion } from "@/hooks/api/useCallDiversion";

export function useAdminDashboard(enabled = true) {
  const statsQuery = useCallStats(enabled);
  const diversionQuery = useCallDiversion(enabled);

  return {
    stats: statsQuery.data,
    diversion: diversionQuery.data,
    error: statsQuery.error ?? diversionQuery.error,
  };
}
