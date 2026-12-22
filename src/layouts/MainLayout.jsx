import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="page-content">
          <Outlet />
        </main>

        <footer className="app-footer">
          © 2026 CampusConnect. All rights reserved.
        </footer>
      </div>
    </div>
  );
}