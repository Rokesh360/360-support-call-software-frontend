import { Link } from "react-router";
import {
  ArrowDownOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  PhoneOutlined,
  RetweetOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/context/AuthContext";
import { useAdminDashboard } from "@/hooks/api/useAdminDashboard";

const AdminDashboardPage = () => {
  const { status: authStatus } = useAuth();
  const { stats, diversion, error } = useAdminDashboard(authStatus === "authenticated");
  const diversionData = diversion?.call_diversion ?? diversion?.diversion ?? diversion;
  const diversionEnabled = Boolean(diversionData?.enabled ?? diversionData?.is_enabled);

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      return "Good Morning";
    }

    if (hour >= 12 && hour < 17) {
      return "Good Afternoon";
    }

    if (hour >= 17 && hour < 21) {
      return "Good Evening";
    }

    return "Good Night";
  };

  return (
    <main className="admin-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>{getGreeting()}, Admin</h1>
          <p className="page-description">Monitor support calls and manage your call operations.</p>
        </div>
        <Link className="button button-primary" to="/admin/calls">
          <PhoneOutlined /> Place a call
        </Link>
      </div>

      {error ? <p className="inline-error" role="alert">{error.message}</p> : null}

      <section className="stats-grid" aria-label="Call summary">
        <article className="stat-card">
          <span className="stat-icon stat-icon-blue"><PhoneOutlined /></span>
          <p>Total calls</p>
          <strong>{stats?.total ?? "—"}</strong>
          <span className="stat-caption">All recorded activity</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-green"><ArrowDownOutlined /></span>
          <p>Incoming calls</p>
          <strong>{stats?.inbound ?? "—"}</strong>
          <span className="stat-caption">Customer-initiated calls</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-purple">
            <PhoneOutlined />
          </span>
          <p>Outgoing calls</p>
          <strong>{stats?.outbound ?? "—"}</strong>
          <span className="stat-caption">Agent-initiated calls</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-orange"><ClockCircleOutlined /></span>
          <p>Active calls</p>
          <strong>{stats?.active ?? "—"}</strong>
          <span className="stat-caption">Queued, ringing, or in progress</span>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-icon-red"><ExclamationCircleOutlined /></span>
          <p>Failed calls</p>
          <strong>{stats?.failed ?? "—"}</strong>
          <span className="stat-caption">Calls needing attention</span>
        </article>
      </section>

      <section className="panel dashboard-shortcuts">
        <div className="panel-heading">
          <div>
            <h2>Operations</h2>
            <p>Open a workspace to manage calls and routing.</p>
          </div>
        </div>
        <div className="shortcut-grid">
          <Link className="shortcut-card" to="/admin/calls">
            <span className="shortcut-icon"><PhoneOutlined /></span>
            <span><strong>Call records</strong><small>Review incoming and outgoing calls</small></span>
            <span className="shortcut-arrow">→</span>
          </Link>
          <Link className="shortcut-card" to="/admin/failed-calls">
            <span className="shortcut-icon shortcut-icon-alert"><ExclamationCircleOutlined /></span>
            <span><strong>Failed calls</strong><small>Inspect calls that did not connect</small></span>
            <span className="shortcut-arrow">→</span>
          </Link>
          <Link className="shortcut-card" to="/admin/call-diversion">
            <span className="shortcut-icon shortcut-icon-route"><RetweetOutlined /></span>
            <span><strong>Call diversion</strong><small>{diversionEnabled ? "Currently enabled" : "Configure forwarding"}</small></span>
            <span className="shortcut-arrow">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
};

export default AdminDashboardPage;
