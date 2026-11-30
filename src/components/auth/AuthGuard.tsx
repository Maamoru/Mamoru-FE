import { Navigate, Outlet } from "react-router-dom";
import { useQueryGetSession } from "@/api";
import { LoadingSpinner } from "@/components/common";

export function AuthGuard() {
  const { data: session, isLoading } = useQueryGetSession();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!session?.user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
