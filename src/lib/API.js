// Base URL of the Laravel API. In development this is "/api", which the Vite
// dev server proxies to the backend (see vite.config.js).
export const API_BASE_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

// Paths below are relative to API_BASE_URL.
export const LoginAPI = "/login";
export const LogoutAPI = "/logout";

export const EmployeeAPI = "/employee";
export const EmployeeLoginAPI = `${EmployeeAPI}/login`;
export const EmployeeMeAPI = `${EmployeeAPI}/me`;
export const EmployeeLogoutAPI = `${EmployeeAPI}/logout`;
export const EmployeeEmployeesAPI = `${EmployeeAPI}/employees`;
export const EmployeeCallsAPI = `${EmployeeAPI}/calls`;
export const EmployeeCallAPI = `${EmployeeCallsAPI}/:id`;
export const EmployeeFailedCallsAPI = `${EmployeeCallsAPI}/failed`;

export const AdminMeAPI = "/me";
export const EmployeesAPI = "/employees";
export const CallsAPI = "/calls";
export const CallAPI = `${CallsAPI}/:id`;
export const CallSyncAPI = `${CallsAPI}/:id/sync`;
export const CallRecordingAPI = `${CallsAPI}/:id/recording`;
export const CallStatsAPI = `${CallsAPI}/stats`;
export const FailedCallsAPI = `${CallsAPI}/failed`;
export const CallDiversionAPI = "/call-diversion";
export const ProductsAPI = "/products";
export const ContactsAPI = "/contacts";
export const ContactLookupAPI = `${ContactsAPI}/lookup`;
export const ContactAPI = `${ContactsAPI}/:contact`;
export const ContactCallsAPI = `${ContactAPI}/calls`;
