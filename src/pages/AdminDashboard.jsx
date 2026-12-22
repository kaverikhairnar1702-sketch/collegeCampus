
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  CalendarDays,
  Megaphone,
  X,
  Trash2,
  Eye,
  Filter,
  Bell,
} from "lucide-react";
import Notification from "../components/common/Notification";
import useNotification from "../hooks/useNotification";
import "./Announcements.css";

const initialAnnouncements = [
  {
    id: 1,
    title: "Semester Examination Timetable Released",
    description:
      "The university has released the semester examination timetable. Students are requested to check the timetable and prepare accordingly. Contact the examination department for any queries.",
    category: "Academic",
    date: "2026-12-18",
    priority: "Important",
  },
  {
    id: 2,
    title: "Annual College Fest Registration",
    description:
      "Registrations are now open for the annual college fest. Students can participate in cultural events, technical competitions, sports and other activities.",
    category: "Events",
    date: "2026-12-16",
    priority: "Normal",
  },
  {
    id: 3,
    title: "Library Working Hours Updated",
    description:
      "The college library will remain open for extended hours during the examination period. Students are requested to carry their valid college ID cards.",
    category: "General",
    date: "2026-12-14",
    priority: "Normal",
  },
  {
    id: 4,
    title: "Final Year Project Submission",
    description:
      "All final year students must submit their project documentation and source code to their respective project guides before the announced deadline.",
    category: "Academic",
    date: "2026-12-12",
    priority: "Important",
  },
];

const categories = ["All", "Academic", "Events", "General"];

function readAnnouncements() {
  try {
    const saved = localStorage.getItem("campusconnect_announcements");
    return saved ? JSON.parse(saved) : initialAnnouncements;
  } catch {
    return initialAnnouncements;
  }
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Announcements() {
  const [announcements, setAnnouncements] = useState(readAnnouncements);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

  const { notification, notify, clearNotification } = useNotification();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Academic",
    priority: "Normal",
  });

  useEffect(() => {
    localStorage.setItem(
      "campusconnect_announcements",
      JSON.stringify(announcements)
    );
  }, [announcements]);

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || item.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [announcements, search, category]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddAnnouncement = (event) => {
    event.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      notify("Please fill in all required fields.", "warning");
      return;
    }

    const newAnnouncement = {
      id: Date.now(),
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      date: new Date().toLocaleDateString("en-CA"),
    };

    setAnnouncements((previous) => [newAnnouncement, ...previous]);

    setFormData({
      title: "",
      description: "",
      category: "Academic",
      priority: "Normal",
    });

    setShowForm(false);
    notify("Announcement published successfully!", "success");
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this announcement?"
    );

    if (!confirmed) return;

    setAnnouncements((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setSelectedAnnouncement(null);
    notify("Announcement deleted successfully!", "success");
  };

  return (
    <div className="announcements-page">
      <Notification
        type={notification.type}
        message={notification.message}
        onClose={clearNotification}
      />

      <div className="announcement-heading">
        <div>
          <div className="announcement-eyebrow">
            <Megaphone size={15} />
            CAMPUS INFORMATION
          </div>

          <h1>Announcements</h1>
          <p>Stay updated with the latest news and campus notifications.</p>
        </div>

        <button
          className="announcement-add-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Add Announcement
        </button>
      </div>

      <div className="announcement-summary">
        <div className="announcement-summary-icon">
          <Bell size={22} />
        </div>

        <div>
          <span>Total Announcements</span>
          <h2>{announcements.length}</h2>
        </div>

        <div className="announcement-summary-note">
          Keep yourself informed about campus activities.
        </div>
      </div>

      <div className="announcement-toolbar">
        <div className="announcement-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search announcements..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {search && (
            <button
              className="announcement-clear-search"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="announcement-filter">
          <Filter size={17} />

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="announcement-section-heading">
        <div>
          <h2>Latest Updates</h2>
          <p>
            Showing {filteredAnnouncements.length} announcement
            {filteredAnnouncements.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {filteredAnnouncements.length === 0 ? (
        <div className="announcement-empty">
          <Megaphone size={35} />
          <h3>No announcements found</h3>
          <p>Try changing your search or category filter.</p>

          <button
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="announcement-grid">
          {filteredAnnouncements.map((item) => (
            <article className="announcement-card" key={item.id}>
              <div className="announcement-card-top">
                <span
                  className={`announcement-category ${item.category.toLowerCase()}`}
                >
                  {item.category}
                </span>

                {item.priority === "Important" && (
                  <span className="announcement-priority">
                    Important
                  </span>
                )}
              </div>

              <h3>{item.title}</h3>

              <p className="announcement-description">
                {item.description}
              </p>

              <div className="announcement-card-footer">
                <span className="announcement-date">
                  <CalendarDays size={15} />
                  {formatDate(item.date)}
                </span>

                <div className="announcement-actions">
                  <button
                    className="announcement-view-btn"
                    onClick={() => setSelectedAnnouncement(item)}
                  >
                    <Eye size={16} />
                    View
                  </button>

                  <button
                    className="announcement-delete-btn"
                    onClick={() => handleDelete(item.id)}
                    aria-label="Delete announcement"
                    title="Delete announcement"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <div
          className="announcement-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <div className="announcement-modal">
            <div className="announcement-modal-header">
              <div>
                <h2>Add Announcement</h2>
                <p>Create a new campus notification.</p>
              </div>

              <button
                className="announcement-close-btn"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAddAnnouncement}>
              <label htmlFor="announcement-title">
                Announcement Title
              </label>

              <input
                id="announcement-title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter announcement title"
                required
              />

              <label htmlFor="announcement-description">
                Description
              </label>

              <textarea
                id="announcement-description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Write announcement details..."
                rows="5"
                required
              />

              <div className="announcement-form-row">
                <div>
                  <label htmlFor="announcement-category">
                    Category
                  </label>

                  <select
                    id="announcement-category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option>Academic</option>
                    <option>Events</option>
                    <option>General</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="announcement-priority">
                    Priority
                  </label>

                  <select
                    id="announcement-priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                  >
                    <option>Normal</option>
                    <option>Important</option>
                  </select>
                </div>
              </div>

              <div className="announcement-modal-actions">
                <button
                  type="button"
                  className="announcement-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="announcement-submit-btn"
                >
                  <Plus size={17} />
                  Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedAnnouncement && (
        <div
          className="announcement-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedAnnouncement(null);
            }
          }}
        >
          <div className="announcement-modal announcement-detail-modal">
            <div className="announcement-modal-header">
              <div>
                <span
                  className={`announcement-category ${selectedAnnouncement.category.toLowerCase()}`}
                >
                  {selectedAnnouncement.category}
                </span>

                <h2>{selectedAnnouncement.title}</h2>
              </div>

              <button
                className="announcement-close-btn"
                onClick={() => setSelectedAnnouncement(null)}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="announcement-detail-date">
              <CalendarDays size={16} />
              Published on {formatDate(selectedAnnouncement.date)}
            </div>

            <p className="announcement-detail-description">
              {selectedAnnouncement.description}
            </p>

            <div className="announcement-modal-actions">
              <button
                className="announcement-cancel-btn"
                onClick={() => setSelectedAnnouncement(null)}
              >
                Close
              </button>

              <button
                className="announcement-delete-confirm-btn"
                onClick={() => handleDelete(selectedAnnouncement.id)}
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
