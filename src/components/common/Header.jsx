
import { useEffect, useRef, useState } from "react";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Header.css";

const searchPages = [
  { name: "Dashboard", path: "/dashboard", keywords: "home overview" },
  { name: "Announcements", path: "/announcements", keywords: "notice updates" },
  { name: "Campus Events", path: "/events", keywords: "program activities" },
  { name: "Complaints", path: "/complaints", keywords: "issues problems" },
  { name: "Study Resources", path: "/resources", keywords: "notes pdf study" },
  { name: "My Profile", path: "/profile", keywords: "student account" },
  { name: "Admin Dashboard", path: "/admin", keywords: "manage students admin" },
];

export default function Header({ onMenuClick }) {
  const [search, setSearch] = useState("");
  const [activeDropdown, setActiveDropdown] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const headerRef = useRef(null);

  const results = search.trim()
    ? searchPages.filter((page) =>
        `${page.name} ${page.keywords}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    : [];

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target)
      ) {
        setActiveDropdown(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setActiveDropdown(null);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    setActiveDropdown(null);
    setSearch("");
  }, [location.pathname]);

  const handleSearch = (event) => {
    event.preventDefault();

    if (results.length > 0) {
      navigate(results[0].path);
      setSearch("");
    }
  };

  const openPage = (path) => {
    navigate(path);
    setActiveDropdown(null);
  };

  const toggleDropdown = (name) => {
    setActiveDropdown((current) =>
      current === name ? null : name
    );
  };

  return (
    <header className="app-header" ref={headerRef}>
      <button
        type="button"
        className="menu-button"
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu size={23} />
      </button>

      <div className="header-search-container">
        <form className="header-search" onSubmit={handleSearch}>
          <Search size={18} />

          <input
            type="search"
            placeholder="Search pages..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search pages"
          />

          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}

          <span className="search-shortcut">Search</span>
        </form>

        {search.trim() && (
          <div className="header-search-results">
            {results.length > 0 ? (
              results.map((page) => (
                <button
                  key={page.path}
                  type="button"
                  onClick={() => {
                    navigate(page.path);
                    setSearch("");
                    setActiveDropdown(null);
                  }}
                >
                  <Search size={15} />
                  <span>{page.name}</span>
                </button>
              ))
            ) : (
              <p>No matching pages found.</p>
            )}
          </div>
        )}
      </div>

      <div className="header-actions">
        <div className="header-notification-wrapper">
          <button
            type="button"
            className="notification-button"
            aria-label="Notifications"
            aria-expanded={activeDropdown === "notifications"}
            onClick={() => toggleDropdown("notifications")}
          >
            <Bell size={20} />
            <span className="notification-dot"></span>
          </button>

          {activeDropdown === "notifications" && (
            <div className="header-dropdown notification-dropdown">
              <strong>Notifications</strong>
              <p>You are all caught up!</p>
            </div>
          )}
        </div>

        <div className="header-divider"></div>

        <div className="header-profile-wrapper">
          <button
            type="button"
            className="profile-button"
            aria-expanded={activeDropdown === "profile"}
            onClick={() => toggleDropdown("profile")}
          >
            <div className="profile-avatar">S</div>

            <div className="profile-details">
              <strong>Student</strong>
              <span>BSc IT · Semester 6</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {activeDropdown === "profile" && (
            <div className="header-dropdown profile-dropdown">
              <button type="button" onClick={() => openPage("/profile")}>
                My Profile
              </button>

              <button type="button" onClick={() => openPage("/admin")}>
                Admin Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
