import { Navigate, Outlet } from "react-router-dom";
import { useQueryGetSession } from "@/api";
import { LoadingSpinner } from "@/components/common";

export function GuestGuard() {
  const { data: session, isLoading } = useQueryGetSession();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (session?.user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
