
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  MessageSquareWarning,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  Eye,
  Trash2,
  Filter,
  CalendarDays,
  Tag,
} from "lucide-react";
import "./Complaints.css";

const initialComplaints = [
  {
    id: "CMP-1001",
    title: "Wi-Fi connection issue",
    description:
      "The Wi-Fi connection in the computer laboratory is unstable. Students are facing difficulty accessing online learning materials.",
    category: "IT & Internet",
    status: "In Progress",
    date: "2026-12-15",
    location: "Computer Lab 2",
  },
  {
    id: "CMP-1002",
    title: "Classroom projector not working",
    description:
      "The projector in classroom 204 is not working properly. Please arrange a technical inspection.",
    category: "Classroom",
    status: "Pending",
    date: "2026-12-17",
    location: "Classroom 204",
  },
  {
    id: "CMP-1003",
    title: "Library seating arrangement",
    description:
      "There are not enough seats available in the library during examination preparation hours.",
    category: "Library",
    status: "Resolved",
    date: "2026-12-10",
    location: "Central Library",
  },
];

const categories = [
  "All",
  "IT & Internet",
  "Classroom",
  "Library",
  "Cleanliness",
  "Other",
];

const statuses = ["All", "Pending", "In Progress", "Resolved"];

function loadComplaints() {
  try {
    const saved = localStorage.getItem("campusconnect_complaints");
    return saved ? JSON.parse(saved) : initialComplaints;
  } catch {
    return initialComplaints;
  }
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  return (
    <span className={`complaint-status ${status.toLowerCase().replace(" ", "-")}`}>
      <span className="complaint-status-dot" />
      {status}
    </span>
  );
}

export default function Complaints() {
  const [complaints, setComplaints] = useState(loadComplaints);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "IT & Internet",
    location: "",
  });

  useEffect(() => {
    localStorage.setItem(
      "campusconnect_complaints",
      JSON.stringify(complaints)
    );
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    return complaints
      .filter((item) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
          item.id.toLowerCase().includes(searchText) ||
          item.title.toLowerCase().includes(searchText) ||
          item.description.toLowerCase().includes(searchText);

        const matchesStatus =
          statusFilter === "All" || item.status === statusFilter;

        const matchesCategory =
          categoryFilter === "All" || item.category === categoryFilter;

        return matchesSearch && matchesStatus && matchesCategory;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [complaints, search, statusFilter, categoryFilter]);

  const pendingCount = complaints.filter(
    (item) => item.status === "Pending"
  ).length;

  const progressCount = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolvedCount = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmitComplaint = (event) => {
    event.preventDefault();

    const newComplaint = {
      id: `CMP-${Date.now().toString().slice(-6)}`,
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
      location: formData.location.trim(),
      status: "Pending",
      date: new Date().toLocaleDateString("en-CA"),
    };

    setComplaints((previous) => [newComplaint, ...previous]);

    setFormData({
      title: "",
      description: "",
      category: "IT & Internet",
      location: "",
    });

    setShowForm(false);
  };

  const handleStatusChange = (id, newStatus) => {
    setComplaints((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );

    setSelectedComplaint((previous) =>
      previous && previous.id === id
        ? { ...previous, status: newStatus }
        : previous
    );
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this complaint?"
    );

    if (!confirmed) return;

    setComplaints((previous) => previous.filter((item) => item.id !== id));
    setSelectedComplaint(null);
  };

  return (
    <div className="complaints-page">
      <div className="complaints-heading">
        <div>
          <div className="complaints-eyebrow">
            <MessageSquareWarning size={15} />
            STUDENT SUPPORT
          </div>
          <h1>Complaints Management</h1>
          <p>Submit issues and keep track of their resolution status.</p>
        </div>

        <button
          className="complaint-add-btn"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Submit Complaint
        </button>
      </div>

      <div className="complaint-stats">
        <div className="complaint-stat-card">
          <div className="complaint-stat-icon total">
            <MessageSquareWarning size={21} />
          </div>
          <div>
            <span>Total Complaints</span>
            <h2>{complaints.length}</h2>
          </div>
        </div>

        <div className="complaint-stat-card">
          <div className="complaint-stat-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="complaint-stat-card">
          <div className="complaint-stat-icon progress">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>In Progress</span>
            <h2>{progressCount}</h2>
          </div>
        </div>

        <div className="complaint-stat-card">
          <div className="complaint-stat-icon resolved">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Resolved</span>
            <h2>{resolvedCount}</h2>
          </div>
        </div>
      </div>

      <div className="complaints-toolbar">
        <div className="complaints-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by complaint ID or title..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="complaints-filter">
          <Filter size={17} />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Statuses" : item}
              </option>
            ))}
          </select>
        </div>

        <div className="complaints-filter">
          <Tag size={16} />
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="complaints-section-heading">
        <div>
          <h2>Complaint Records</h2>
          <p>Showing {filteredComplaints.length} complaints</p>
        </div>
      </div>

      {filteredComplaints.length === 0 ? (
        <div className="complaints-empty">
          <MessageSquareWarning size={36} />
          <h3>No complaints found</h3>
          <p>Try changing your search or filters.</p>
          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("All");
              setCategoryFilter("All");
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="complaints-table-wrapper">
          <table className="complaints-table">
            <thead>
              <tr>
                <th>Complaint</th>
                <th>Category</th>
                <th>Date Submitted</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredComplaints.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="complaint-table-title">{item.title}</div>
                    <span className="complaint-table-id">{item.id}</span>
                  </td>
                  <td>{item.category}</td>
                  <td>
                    <span className="complaint-date">
                      <CalendarDays size={14} />
                      {formatDate(item.date)}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    <div className="complaint-row-actions">
                      <button
                        className="complaint-view-btn"
                        onClick={() => setSelectedComplaint(item)}
                        title="View complaint"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="complaint-delete-btn"
                        onClick={() => handleDelete(item.id)}
                        title="Delete complaint"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div
          className="complaint-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowForm(false);
          }}
        >
          <div className="complaint-modal">
            <div className="complaint-modal-header">
              <div>
                <h2>Submit a Complaint</h2>
                <p>Provide details about the issue you are facing.</p>
              </div>
              <button
                className="complaint-close-btn"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmitComplaint}>
              <label htmlFor="complaint-title">Complaint Title</label>
              <input
                id="complaint-title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter a short title"
                required
              />

              <label htmlFor="complaint-description">Description</label>
              <textarea
                id="complaint-description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Explain the issue in detail..."
                rows="4"
                required
              />

              <div className="complaint-form-row">
                <div>
                  <label htmlFor="complaint-category">Category</label>
                  <select
                    id="complaint-category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    {categories.filter((item) => item !== "All").map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="complaint-location">Location</label>
                  <input
                    id="complaint-location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="e.g. Computer Lab"
                    required
                  />
                </div>
              </div>

              <div className="complaint-modal-actions">
                <button
                  type="button"
                  className="complaint-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="complaint-submit-btn">
                  <Plus size={17} />
                  Submit Complaint
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedComplaint && (
        <div
          className="complaint-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedComplaint(null);
            }
          }}
        >
          <div className="complaint-modal complaint-detail-modal">
            <div className="complaint-modal-header">
              <div>
                <span className="complaint-detail-id">
                  {selectedComplaint.id}
                </span>
                <h2>{selectedComplaint.title}</h2>
              </div>
              <button
                className="complaint-close-btn"
                onClick={() => setSelectedComplaint(null)}
                aria-label="Close details"
              >
                <X size={21} />
              </button>
            </div>

            <div className="complaint-detail-status">
              <span>Current Status</span>
              <StatusBadge status={selectedComplaint.status} />
            </div>

            <p className="complaint-detail-description">
              {selectedComplaint.description}
            </p>

            <div className="complaint-detail-info">
              <span><Tag size={16} /> {selectedComplaint.category}</span>
              <span><MapPin size={16} /> {selectedComplaint.location}</span>
              <span><CalendarDays size={16} /> {formatDate(selectedComplaint.date)}</span>
            </div>

            <div className="complaint-status-editor">
              <label htmlFor="complaint-status-update">
                Update Complaint Status
              </label>
              <select
                id="complaint-status-update"
                value={selectedComplaint.status}
                onChange={(event) =>
                  handleStatusChange(selectedComplaint.id, event.target.value)
                }
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Resolved</option>
              </select>
              <p>
                Demo management control: change the status to simulate staff
                updating a complaint.
              </p>
            </div>

            <div className="complaint-modal-actions">
              <button
                className="complaint-cancel-btn"
                onClick={() => setSelectedComplaint(null)}
              >
                Close
              </button>
              <button
                className="complaint-delete-confirm-btn"
                onClick={() => handleDelete(selectedComplaint.id)}
              >
                <Trash2 size={16} />
                Delete Complaint
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
