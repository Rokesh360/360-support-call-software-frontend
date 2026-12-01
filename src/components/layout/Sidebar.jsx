import { Link, useLocation, useNavigate } from "react-router";
import {
  DashboardOutlined,
  ExclamationCircleOutlined,
  LogoutOutlined,
  PhoneOutlined,
  PhoneTwoTone,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/context/AuthContext";
import BrandLogo from "@/components/BrandLogo";
import { Button } from "reactstrap";

const sections = [
  {
    label: "WORKSPACE",
    links: [
      { href: "/admin/dashboard", label: "Overview", icon: <DashboardOutlined /> },
      { href: "/admin/calls", label: "Call records", icon: <PhoneOutlined /> },
      { href: "/admin/failed-calls", label: "Failed calls", icon: <ExclamationCircleOutlined /> },
    ],
  },
  {
    label: "MASTER DATA",
    links: [
      { href: "/admin/contacts", label: "Contacts", icon: <UserOutlined /> },
    ],
  },
  {
    label: "CONFIGURATION",
    links: [
      { href: "/admin/call-diversion", label: "Call diversion", icon: <PhoneTwoTone twoToneColor="#f4b51c" /> },
      { href: "/admin/employees", label: "Employees", icon: <TeamOutlined /> },
    ],
  },
];

export default function Sidebar({ user }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const activeHref = sections
    .flatMap((section) => section.links)
    .find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.href;
  function signOut() {
    logout(undefined, {
      onSettled: () => navigate("/admin/login", { replace: true }),
    });
  }

  return (
    <aside className="admin-sidebar">
      <Link aria-label="360 Info admin home" className="sidebar-brand" to="/admin/dashboard">
        <BrandLogo />
        <span><strong>SUPPORT</strong><small>CALL OPERATIONS</small></span>
      </Link>
      <div className="sidebar-divider" />
      {sections.map((section) => (
        <nav aria-label={section.label} className="sidebar-section" key={section.label}>
          <p className="sidebar-section-title">{section.label}</p>
          {section.links.map(({ href, label, icon }) => {
            const active = activeHref === href;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={`sidebar-link${active ? " is-active" : ""}`}
                to={href}
                key={href}
              >
                <span aria-hidden="true" className="sidebar-link-icon">{icon}</span>
                <span>{label}</span>
                {href === "/admin/failed-calls" ? <span className="nav-indicator" /> : null}
              </Link>
            );
          })}
        </nav>
      ))}
      <div className="sidebar-spacer" />
      <div className="sidebar-account">
        <span className="user-avatar">{String(user?.name ?? user?.email ?? "A").charAt(0).toUpperCase()}</span>
        <span className="account-details">
          <strong>{user?.name ?? "Administrator"}</strong>
          <small>{user?.email ?? "Admin account"}</small>
        </span>
        <Button aria-label="Sign out" className="logout-button" onClick={signOut} title="Sign out" type="button">
          <LogoutOutlined />
        </Button>
      </div>
      <p className="sidebar-version">360 Support · Admin</p>
    </aside>
  );
}
