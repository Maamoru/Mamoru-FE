import { Outlet } from "react-router-dom";

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-white text-mamoru-ink antialiased">
      <Outlet />
    </div>
  );
}
