import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAuthContext } from "@/features/auth/hooks/use-auth-context";

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isLoggedIn } = useAuthContext();

  if (isLoggedIn === false) return <Navigate to="/" replace />;
  if (!isLoggedIn) return null;

  return children;
}
