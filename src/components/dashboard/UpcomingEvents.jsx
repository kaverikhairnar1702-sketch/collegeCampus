
import { useNavigate } from "react-router-dom";
import { CalendarDays, ArrowRight } from "lucide-react";

const sampleEvents = [
  {
    id: 1,
    title: "Technical Workshop",
    date: "Upcoming",
    venue: "Computer Lab",
  },
  {
    id: 2,
    title: "Annual Sports Day",
    date: "Upcoming",
    venue: "College Ground",
  },
  {
    id: 3,
    title: "Cultural Festival",
    date: "Upcoming",
    venue: "College Auditorium",
  },
];

export default function UpcomingEvents() {
  const navigate = useNavigate();

  let events = sampleEvents;

  try {
    const saved = JSON.parse(
      localStorage.getItem("campusconnect_events")
    );

    if (Array.isArray(saved)) {
      events = saved;
    }
  } catch {
    events = sampleEvents;
  }

  events = events.slice(0, 4);

  return (
    <div className="dashboard-widget">
      <div className="dashboard-widget-header">
        <div>
          <h3>Upcoming Events</h3>
          <p>Explore what's happening on campus.</p>
        </div>

        <CalendarDays size={21} />
      </div>

      <div className="dashboard-event-list">
        {events.length === 0 ? (
          <p className="dashboard-empty">
            No upcoming events available.
          </p>
        ) : (
          events.map((event, index) => (
            <div className="dashboard-event-item" key={event.id || index}>
              <div className="event-calendar-icon">
                <CalendarDays size={19} />
              </div>

              <div className="event-details">
                <h4>{event.title || event.name || "Campus Event"}</h4>
                <p>{event.venue || event.location || "Campus"}</p>
                <span>{event.date || "Date to be announced"}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <button
        className="dashboard-widget-link"
        onClick={() => navigate("/events")}
      >
        View All Events <ArrowRight size={16} />
      </button>
    </div>
  );
}
