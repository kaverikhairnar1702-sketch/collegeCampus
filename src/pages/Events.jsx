
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  CalendarDays,
  MapPin,
  Clock,
  Users,
  X,
  Eye,
  Trash2,
  Ticket,
  CheckCircle,
  Pencil,
  Filter,
} from "lucide-react";

import Notification from "../components/common/Notification";
import useNotification from "../hooks/useNotification";
import "./Events.css";

const EVENTS_KEY = "campusconnect_events";
const REGISTRATIONS_KEY = "campusconnect_event_registrations";

const categories = [
  "All",
  "Workshop",
  "Seminar",
  "Cultural",
  "Sports",
  "Technical",
  "Other",
];

const getToday = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const sampleEvents = [
  {
    id: "EVT001",
    title: "Web Development Workshop",
    description:
      "Learn HTML, CSS, JavaScript and React through practical activities.",
    category: "Workshop",
    date: "2027-01-15",
    time: "10:00",
    venue: "Computer Lab 1",
    capacity: 60,
    registered: 32,
    organizer: "IT Department",
  },
  {
    id: "EVT002",
    title: "Annual Cultural Fest",
    description:
      "Enjoy music, dance, performances and exciting cultural activities.",
    category: "Cultural",
    date: "2027-01-22",
    time: "11:00",
    venue: "College Auditorium",
    capacity: 200,
    registered: 120,
    organizer: "Student Council",
  },
  {
    id: "EVT003",
    title: "Technical Quiz Competition",
    description:
      "Test your technical knowledge and compete with other students.",
    category: "Technical",
    date: "2027-02-05",
    time: "09:30",
    venue: "Seminar Hall",
    capacity: 80,
    registered: 45,
    organizer: "IT Department",
  },
];

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return fallback;

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const emptyForm = {
  title: "",
  description: "",
  category: "Workshop",
  date: "",
  time: "",
  venue: "",
  capacity: "",
  organizer: "",
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time) => {
  if (!time) return "Time unavailable";

  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function Events() {
  const [events, setEvents] = useState(() =>
    readStorage(EVENTS_KEY, sampleEvents)
  );

  const [registrations, setRegistrations] = useState(() =>
    readStorage(REGISTRATIONS_KEY, [])
  );

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const { notification, notify, clearNotification } = useNotification();

  useEffect(() => {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem(
      REGISTRATIONS_KEY,
      JSON.stringify(registrations)
    );
  }, [registrations]);

  const filteredEvents = useMemo(() => {
    const term = search.toLowerCase().trim();

    return events.filter((event) => {
      const matchesSearch = [
        event.title,
        event.description,
        event.venue,
        event.organizer,
      ].some((value) =>
        String(value || "").toLowerCase().includes(term)
      );

      const matchesCategory =
        category === "All" || event.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [events, search, category]);

  const totalRegistrations = events.reduce(
    (sum, event) => sum + Number(event.registered || 0),
    0
  );

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (event) => {
    setEditingId(event.id);

    setForm({
      title: event.title || "",
      description: event.description || "",
      category: event.category || "Workshop",
      date: event.date || "",
      time: event.time || "",
      venue: event.venue || "",
      capacity: String(event.capacity || ""),
      organizer: event.organizer || "",
    });

    setSelectedEvent(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (Object.values(form).some((value) => !String(value).trim())) {
      notify("Please complete all event fields.", "error");
      return;
    }

    const capacity = Number(form.capacity);

    if (!Number.isInteger(capacity) || capacity <= 0) {
      notify("Enter a valid event capacity.", "error");
      return;
    }

    if (form.date < getToday()) {
      notify("Please select today or a future date.", "error");
      return;
    }

    if (editingId) {
      const existing = events.find((item) => item.id === editingId);

      if (capacity < Number(existing?.registered || 0)) {
        notify(
          "Capacity cannot be less than existing registrations.",
          "error"
        );
        return;
      }

      setEvents((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? { ...item, ...form, capacity }
            : item
        )
      );

      notify("Event updated successfully!");
    } else {
      const newEvent = {
        ...form,
        id: `EVT${Date.now()}`,
        capacity,
        registered: 0,
      };

      setEvents((previous) => [newEvent, ...previous]);
      notify("Event created successfully!");
    }

    closeForm();
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    setEvents((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setRegistrations((previous) =>
      previous.filter((value) => String(value) !== String(id))
    );

    if (selectedEvent?.id === id) {
      setSelectedEvent(null);
    }

    notify("Event deleted successfully!");
  };

  const handleRegistration = (event) => {
    const id = String(event.id);

    const alreadyRegistered = registrations.some(
      (value) => String(value) === id
    );

    if (alreadyRegistered) {
      setRegistrations((previous) =>
        previous.filter((value) => String(value) !== id)
      );

      setEvents((previous) =>
        previous.map((item) =>
          item.id === event.id
            ? {
                ...item,
                registered: Math.max(
                  0,
                  Number(item.registered || 0) - 1
                ),
              }
            : item
        )
      );

      notify("Registration cancelled successfully!");
      return;
    }

    if (
      Number(event.registered || 0) >=
      Number(event.capacity || 0)
    ) {
      notify("Sorry, this event is full.", "error");
      return;
    }

    setRegistrations((previous) => [...previous, event.id]);

    setEvents((previous) =>
      previous.map((item) =>
        item.id === event.id
          ? {
              ...item,
              registered: Number(item.registered || 0) + 1,
            }
          : item
      )
    );

    notify("You have registered successfully!");
  };

  return (
    <div className="events-page">
      <Notification
        type={notification.type}
        message={notification.message}
        onClose={clearNotification}
      />

      <div className="events-heading">
        <div>
          <div className="events-eyebrow">
            <CalendarDays size={15} />
            CAMPUS ACTIVITIES
          </div>

          <h1>Campus Events</h1>
          <p>
            Discover upcoming events and participate in campus activities.
          </p>
        </div>

        <button
          type="button"
          className="events-add-btn"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Create Event
        </button>
      </div>

      <div className="events-stats">
        <div className="event-stat-card">
          <div className="event-stat-icon">
            <CalendarDays size={21} />
          </div>
          <div>
            <h3>{events.length}</h3>
            <p>Total Events</p>
          </div>
        </div>

        <div className="event-stat-card">
          <div className="event-stat-icon">
            <Users size={21} />
          </div>
          <div>
            <h3>{totalRegistrations}</h3>
            <p>Total Registrations</p>
          </div>
        </div>

        <div className="event-stat-card">
          <div className="event-stat-icon">
            <Ticket size={21} />
          </div>
          <div>
            <h3>{registrations.length}</h3>
            <p>My Registrations</p>
          </div>
        </div>
      </div>

      <div className="events-toolbar">
        <div className="events-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search events, venue or organizer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="events-filter">
          <Filter size={17} />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="events-section-heading">
        <h2>Explore Events</h2>
        <span>{filteredEvents.length} events found</span>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="events-empty">
          <CalendarDays size={38} />
          <h3>No events found</h3>
          <p>Try another search or create a new campus event.</p>
        </div>
      ) : (
        <div className="events-grid">
          {filteredEvents.map((event) => {
            const isRegistered = registrations.some(
              (value) => String(value) === String(event.id)
            );

            const isFull =
              Number(event.registered || 0) >=
              Number(event.capacity || 0);

            return (
              <article className="event-card" key={event.id}>
                <div className="event-card-banner">
                  <div className="event-banner-icon">
                    <CalendarDays size={30} />
                  </div>

                  <span className="event-category">
                    {event.category}
                  </span>
                </div>

                <div className="event-card-content">
                  <h3>{event.title}</h3>

                  <p className="event-description">
                    {event.description}
                  </p>

                  <div className="event-info">
                    <CalendarDays size={16} />
                    <span>{formatDate(event.date)}</span>
                  </div>

                  <div className="event-info">
                    <Clock size={16} />
                    <span>{formatTime(event.time)}</span>
                  </div>

                  <div className="event-info">
                    <MapPin size={16} />
                    <span>{event.venue}</span>
                  </div>

                  <div className="event-info">
                    <Users size={16} />
                    <span>
                      {event.registered || 0} / {event.capacity} registered
                    </span>
                  </div>

                  <p className="event-organizer">
                    Organized by: {event.organizer}
                  </p>
                </div>

                <div className="event-card-footer">
                  <button
                    type="button"
                    className="event-view-btn"
                    onClick={() => setSelectedEvent(event)}
                  >
                    <Eye size={16} />
                    View
                  </button>

                  <button
                    type="button"
                    className="event-register-btn"
                    disabled={!isRegistered && isFull}
                    onClick={() => handleRegistration(event)}
                  >
                    {isRegistered ? (
                      <>
                        <CheckCircle size={16} />
                        Registered
                      </>
                    ) : isFull ? (
                      "Full"
                    ) : (
                      <>
                        <Plus size={16} />
                        Register
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="event-delete-btn"
                    title="Delete event"
                    aria-label="Delete event"
                    onClick={() => handleDelete(event.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showForm && (
        <div
          className="event-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="event-modal">
            <div className="event-modal-header">
              <div>
                <h2>{editingId ? "Edit Event" : "Add New Event"}</h2>
                <p>Enter the details of your campus event.</p>
              </div>

              <button
                type="button"
                className="event-close-btn"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="event-form-row">
                <label>
                  Event Title
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Category
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    {categories
                      .filter((item) => item !== "All")
                      .map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                  </select>
                </label>
              </div>

              <label>
                Description
                <textarea
                  name="description"
                  rows="4"
                  value={form.description}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="event-form-row">
                <label>
                  Event Date
                  <input
                    type="date"
                    name="date"
                    min={getToday()}
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Event Time
                  <input
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>

              <div className="event-form-row">
                <label>
                  Venue
                  <input
                    name="venue"
                    value={form.venue}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Maximum Capacity
                  <input
                    type="number"
                    min="1"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>

              <label>
                Organizer
                <input
                  name="organizer"
                  value={form.organizer}
                  onChange={handleChange}
                  required
                />
              </label>

              <div className="event-modal-actions">
                <button
                  type="button"
                  className="event-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" className="event-submit-btn">
                  {editingId ? "Save Changes" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedEvent && (
        <div
          className="event-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedEvent(null);
          }}
        >
          <div className="event-detail-modal">
            <div className="event-modal-header">
              <div>
                <span className="event-category">
                  {selectedEvent.category}
                </span>
                <h2>{selectedEvent.title}</h2>
              </div>

              <button
                type="button"
                className="event-close-btn"
                onClick={() => setSelectedEvent(null)}
              >
                <X size={20} />
              </button>
            </div>

            <p className="event-detail-description">
              {selectedEvent.description}
            </p>

            <div className="event-detail-info">
              <div>
                <CalendarDays size={18} />
                <span>{formatDate(selectedEvent.date)}</span>
              </div>

              <div>
                <Clock size={18} />
                <span>{formatTime(selectedEvent.time)}</span>
              </div>

              <div>
                <MapPin size={18} />
                <span>{selectedEvent.venue}</span>
              </div>

              <div>
                <Users size={18} />
                <span>
                  {selectedEvent.registered || 0} of {selectedEvent.capacity} registrations
                </span>
              </div>
            </div>

            <p className="event-organizer">
              Organized by: {selectedEvent.organizer}
            </p>

            <div className="event-modal-actions">
              <button
                type="button"
                className="event-cancel-btn"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </button>

              <button
                type="button"
                className="event-submit-btn"
                onClick={() => openEditForm(selectedEvent)}
              >
                <Pencil size={16} />
                Edit Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
