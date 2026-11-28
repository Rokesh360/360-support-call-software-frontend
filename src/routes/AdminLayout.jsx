import { Outlet } from "react-router";
import AdminShell from "@/components/layout/AdminShell";
import { AuthProvider } from "@/context/AuthContext";

const AdminLayout = () => (
  <AuthProvider>
    <AdminShell>
      <Outlet />
    </AdminShell>
  </AuthProvider>
);

export default AdminLayout;
