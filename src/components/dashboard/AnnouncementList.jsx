
import { useNavigate } from "react-router-dom";
import { Megaphone, ArrowRight } from "lucide-react";

const sampleAnnouncements = [
  {
    id: 1,
    title: "Semester Examination Notice",
    description: "Check the latest examination updates.",
    category: "Academic",
  },
  {
    id: 2,
    title: "College Cultural Festival",
    description: "Registration is open for student participation.",
    category: "Events",
  },
  {
    id: 3,
    title: "Library Updates",
    description: "New study materials are available.",
    category: "General",
  },
];

export default function AnnouncementList() {
  const navigate = useNavigate();

  let announcements = sampleAnnouncements;

  try {
    const saved = JSON.parse(
      localStorage.getItem("campusconnect_announcements")
    );

    if (Array.isArray(saved)) {
      announcements = saved;
    }
  } catch {
    announcements = sampleAnnouncements;
  }

  announcements = announcements.slice(0, 4);

  return (
    <div className="dashboard-widget">
      <div className="dashboard-widget-header">
        <div>
          <h3>Latest Announcements</h3>
          <p>Stay informed about campus updates.</p>
        </div>

        <Megaphone size={21} />
      </div>

      <div className="dashboard-announcement-list">
        {announcements.length === 0 ? (
          <p className="dashboard-empty">
            No announcements available.
          </p>
        ) : (
          announcements.map((item, index) => (
            <div className="dashboard-announcement-item" key={item.id || index}>
              <div className="announcement-number">
                <Megaphone size={17} />
              </div>

              <div className="announcement-details">
                <h4>{item.title || "Campus Announcement"}</h4>
                <p>{item.description || "View details for more information."}</p>
                <span>{item.category || "General"}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <button
        className="dashboard-widget-link"
        onClick={() => navigate("/announcements")}
      >
        View All Announcements <ArrowRight size={16} />
      </button>
    </div>
  );
}
