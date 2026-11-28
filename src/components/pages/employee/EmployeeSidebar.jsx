import { Link } from "react-router";
import BrandLogo from "@/components/BrandLogo";
import { VIEWS } from "./constants";

export default function EmployeeSidebar({ view, stats, pendingDates, employee, onLogout, loggingOut }) {
  return (
    <aside className="admin-sidebar">
      <Link aria-label="Employee home" className="sidebar-brand" to="/employee/dashboard">
        <BrandLogo />
        <span><strong>SUPPORT</strong><small>EMPLOYEE PORTAL</small></span>
      </Link>
      <div className="sidebar-divider" />

      <nav className="sidebar-section" aria-label="Call views">
        <p className="sidebar-section-title">MY CALLS</p>
        {Object.entries(VIEWS).map(([key, item]) => (
          <Link
            className={`sidebar-link${view === key ? " is-active" : ""}`}
            key={key}
            to={`?view=${key}`}
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            <span>{item.label}</span>
            <span className="nav-count">
              {key === "by-date" ? pendingDates.length : item.stat ? stats[item.stat] ?? "–" : ""}
            </span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-spacer" />
      <div className="sidebar-account">
        <span className="user-avatar">
          {String(employee?.name ?? employee?.email ?? "E").charAt(0).toUpperCase()}
        </span>
        <span className="account-details">
          <strong>{employee?.name ?? "Employee"}</strong>
          <small>{employee?.email ?? "Support team"}</small>
        </span>
        <button
          aria-label="Sign out"
          className="logout-button"
          disabled={loggingOut}
          onClick={onLogout}
          title="Sign out"
          type="button"
        >
          ⎋
        </button>
      </div>
    </aside>
  );
}