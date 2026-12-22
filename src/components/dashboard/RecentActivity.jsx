
import { useEffect, useState } from "react";
import {
  Megaphone,
  CalendarDays,
  MessageSquare,
  BookOpen,
  ArrowRight,
  Activity,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./RecentActivity.css";

const activitySources = [
  {
    key: "campusconnect_announcements",
    label: "Announcement",
    icon: Megaphone,
    color: "blue",
    route: "/announcements",
  },
  {
    key: "campusconnect_events",
    label: "Campus Event",
    icon: CalendarDays,
    color: "purple",
    route: "/events",
  },
  {
    key: "campusconnect_complaints",
    label: "Complaint",
    icon: MessageSquare,
    color: "orange",
    route: "/complaints",
  },
  {
    key: "campusconnect_resources",
    label: "Study Resource",
    icon: BookOpen,
    color: "green",
    route: "/resources",
  },
];

function loadActivities() {
  const activities = [];

  activitySources.forEach((source) => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(source.key) || "[]"
      );

      if (!Array.isArray(saved)) return;

      saved.slice(-5).reverse().forEach((item, index) => {
        activities.push({
          id: `${source.key}-${item.id || item.title || index}`,
          title: item.title || item.name || "Untitled item",
          label: source.label,
          icon: source.icon,
          color: source.color,
          route: source.route,
          createdAt:
            item.createdAt ||
            item.created_at ||
            item.addedAt ||
            item.timestamp ||
            null,
        });
      });
    } catch {
      // Ignore invalid LocalStorage data.
    }
  });

  return activities
    .sort((a, b) => {
      if (!a.createdAt) return 1;
      if (!b.createdAt) return -1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    })
    .slice(0, 8);
}

export default function RecentActivity() {
  const [activities, setActivities] = useState(loadActivities);
  const navigate = useNavigate();

  useEffect(() => {
    const refreshActivities = () => {
      setActivities(loadActivities());
    };

    window.addEventListener("focus", refreshActivities);
    window.addEventListener("storage", refreshActivities);

    return () => {
      window.removeEventListener("focus", refreshActivities);
      window.removeEventListener("storage", refreshActivities);
    };
  }, []);

  return (
    <section className="recent-activity-panel">
      <div className="recent-activity-heading">
        <div>
          <h2>Recent Campus Activity</h2>
          <p>Latest updates from across your campus.</p>
        </div>

        <span className="recent-activity-heading-icon">
          <Activity size={20} />
        </span>
      </div>

      {activities.length > 0 ? (
        <div className="recent-activity-list">
          {activities.map((item) => {
            const Icon = item.icon;

            return (
              <div className="recent-activity-item" key={item.id}>
                <span className={`recent-activity-icon ${item.color}`}>
                  <Icon size={18} />
                </span>

                <div className="recent-activity-info">
                  <h3>{item.title}</h3>
                  <p>{item.label}</p>
                </div>

                <button
                  className="recent-activity-action"
                  onClick={() => navigate(item.route)}
                  aria-label={`View ${item.label}`}
                >
                  <ArrowRight size={17} />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="recent-activity-empty">
          <Activity size={28} />
          <p>No campus activity available yet.</p>
        </div>
      )}
    </section>
  );
}
