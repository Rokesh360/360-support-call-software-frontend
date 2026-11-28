import { createContext, useContext } from "react";
import { useAdminAuth } from "@/hooks/api/useAdminAuth";

const AuthContext = createContext(undefined);

const AuthProvider = ({ children }) => {
  const auth = useAdminAuth();

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};

export { AuthProvider };

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
