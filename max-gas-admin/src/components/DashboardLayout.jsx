import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
  return (
    <div className="d-flex" style={{ minHeight: "100vh" }}>
      <Sidebar />
      <main className="flex-grow-1 p-4" style={{ backgroundColor: "#f0f4ff" }}>
        <Outlet />
      </main>
    </div>
  );
}
