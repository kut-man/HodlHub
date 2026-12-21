import { type PropsWithChildren } from "react";
import { Navigate } from "react-router";

import { useAuthContext } from "./auth-context";

type ProtectedRouteProps = PropsWithChildren;

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isLoggedIn } = useAuthContext();

  if (isLoggedIn === false) {
    return <Navigate to="/" replace />;
  }

  if (!isLoggedIn) {
    return null;
  }

  return children;
}
