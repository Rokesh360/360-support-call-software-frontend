import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import QueryProvider from "@/components/QueryProvider";
import Loader from "@/components/ui/Loader";
import RequireSession from "@/routes/RequireSession";
import AdminLayout from "@/routes/AdminLayout";
import HomePage from "@/components/pages/HomePage";
import AdminHomePage from "@/components/pages/admin/AdminHomePage";
import CallsRedirectPage from "@/components/pages/CallsRedirectPage";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CallScreenTest from "./components/pages/admin/Contact/CallScreenTest";

const LoginPage = lazy(() => import("@/components/pages/LoginPage"));
const AdminDashboardPage = lazy(() => import("@/components/pages/admin/AdminDashboardPage"));
const AdminCallsPage = lazy(() => import("@/components/pages/admin/AdminCallsPage"));
const AdminFailedCallsPage = lazy(() => import("@/components/pages/admin/AdminFailedCallsPage"));
const AdminEmployeesPage = lazy(() => import("@/components/pages/admin/AdminEmployeesPage"));
const AdminContactsPage = lazy(() => import("@/components/pages/admin/AdminContactsPage"));
const AdminCallDiversionPage = lazy(() => import("@/components/pages/admin/AdminCallDiversionPage"));
const EmployeeDashboardPage = lazy(() => import("@/components/pages/employee/EmployeeDashboardPage"));
const AboutPage = lazy(() => import("@/components/pages/AboutPage"));
const ContactPage = lazy(() => import("@/components/pages/ContactPage"));
const ProductsPage = lazy(() => import("@/components/pages/ProductsPage"));
const ProductDetailsPage = lazy(() => import("@/components/pages/ProductDetailsPage"));
const NotFoundPage = lazy(() => import("@/components/pages/NotFoundPage"));

const RouteLoading = () => (
  <main className="route-loading">
    <Loader label="Loading page..." />
  </main>
);

const App = () => (
  <QueryProvider>
    <BrowserRouter basename="/360-support-call-software">
      <Suspense fallback={<RouteLoading />}>
        <Routes>
          <Route element={<HomePage />} index />

          <Route element={<AdminLayout />} path="admin">
            <Route element={<LoginPage />} path="login" />
            <Route element={<RequireSession scope="admin" />}>
              <Route element={<AdminHomePage />} index />
              <Route element={<AdminDashboardPage />} path="dashboard" />
              <Route element={<AdminCallsPage />} path="calls" />
              <Route element={<AdminFailedCallsPage />} path="failed-calls" />
              <Route element={<AdminEmployeesPage />} path="employees" />
              <Route element={<AdminContactsPage />} path="contacts" />
              <Route element={<AdminCallDiversionPage />} path="call-diversion" />
              <Route
                path="/admin/call-screen-test"
                element={<CallScreenTest />}
              />
            </Route>
          </Route>

          <Route path="employee">
            <Route element={<LoginPage />} path="login" />
            <Route element={<RequireSession scope="employee" />}>
              <Route element={<Navigate replace to="/employee/dashboard" />} index />
              <Route element={<EmployeeDashboardPage />} path="dashboard" />
            </Route>
          </Route>

          <Route element={<CallsRedirectPage />} path="calls" />
          <Route element={<AboutPage />} path="about" />
          <Route element={<ContactPage />} path="contact" />
          <Route element={<ProductsPage />} path="products" />
          <Route element={<ProductDetailsPage />} path="products/:id" />
          <Route element={<NotFoundPage />} path="404" />
          <Route element={<Navigate replace to="/404" />} path="*" />
        </Routes>
      </Suspense>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="colored"
      />
    </BrowserRouter>
  </QueryProvider>
);

export default App;
