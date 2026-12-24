
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Megaphone,
  CalendarDays,
  MessageSquare,
  BookOpen,
  UserRound,
  GraduationCap,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

const navigationItems = [
  {
    title: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Announcements",
    path: "/announcements",
    icon: Megaphone,
  },
  {
    title: "Campus Events",
    path: "/events",
    icon: CalendarDays,
  },
  {
    title: "Complaints",
    path: "/complaints",
    icon: MessageSquare,
  },
  {
    title: "Study Resources",
    path: "/resources",
    icon: BookOpen,
  },
  {
    title: "Student Management",
    path: "/students",
    icon: Users,
  },
  {
    title: "My Profile",
    path: "/profile",
    icon: UserRound,
  },
  {
    title: "Admin Dashboard",
    path: "/admin",
    icon: ShieldCheck,
  },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-logo">
              <GraduationCap size={25} />
            </div>

            <div className="sidebar-brand-text">
              <h2>CampusConnect</h2>
              <span>Student Portal</span>
            </div>
          </div>

          <button
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-menu">
          <p className="sidebar-menu-label">MAIN MENU</p>

          <nav className="sidebar-nav">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? "active" : ""}`
                  }
                  onClick={onClose}
                >
                  <Icon size={19} strokeWidth={1.9} />
                  <span>{item.title}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-help">
            <div className="sidebar-help-icon">
              <GraduationCap size={20} />
            </div>

            <div>
              <strong>Need Help?</strong>
              <span>Contact your campus</span>
            </div>
          </div>

          <div className="sidebar-version">
            CampusConnect v1.0.0
          </div>
        </div>
      </aside>
    </>
  );
}
