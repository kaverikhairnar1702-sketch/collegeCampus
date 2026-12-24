
import { useState, useEffect } from "react";

import {
  Users,
  CalendarDays,
  MessageSquare,
  BookOpen,
  ArrowUpRight,
  ClipboardList,
  GraduationCap,
  Bell,
  Sparkles,
  Clock3,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import StatCard from "../components/dashboard/StatCard";
import AnnouncementList from "../components/dashboard/AnnouncementList";
import UpcomingEvents from "../components/dashboard/UpcomingEvents";
import RecentActivity from "../components/dashboard/RecentActivity";

import { getStudents } from "../services/studentService";

import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState({
    students: 0,
    courses: 0,
    events: 0,
    complaints: 0,
    resources: 0,
  });

  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState("");

  // Load dashboard statistics from MongoDB
  useEffect(() => {
    let active = true;

    const getCount = (key) => {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(saved) ? saved.length : 0;
      } catch {
        return 0;
      }
    };

    const loadDashboardData = async () => {
      try {
        setStudentsLoading(true);
        setStudentsError("");

        const response = await getStudents();

        const studentList = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.students)
              ? response.students
              : [];

        const uniqueCourses = new Set(
          studentList
            .map((student) => student.course?.trim().toLowerCase())
            .filter(Boolean)
        );

        if (!active) return;

        setDashboardData({
          students: studentList.length,
          courses: uniqueCourses.size,
          events: getCount("campusconnect_events"),
          complaints: getCount("campusconnect_complaints"),
          resources: getCount("campusconnect_resources"),
        });
      } catch (error) {
        console.error("Dashboard loading error:", error);

        if (active) {
          setStudentsError(
            error.response?.data?.message ||
            "Unable to load student statistics."
          );
        }
      } finally {
        if (active) {
          setStudentsLoading(false);
        }
      }
    };

    loadDashboardData();

    const handleFocus = () => {
      loadDashboardData();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      active = false;
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // Current date
  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Dashboard statistics
  const stats = [
    {
      title: "Total Students",
      value: studentsLoading
        ? "..."
        : studentsError
          ? "—"
          : String(dashboardData.students),
      subtitle: studentsError || "Registered campus students",
      icon: Users,
      color: "blue",
    },
    {
      title: "Upcoming Events",
      value: String(dashboardData.events).padStart(2, "0"),
      subtitle: "Events available on campus",
      icon: CalendarDays,
      color: "purple",
    },
    {
      title: "My Complaints",
      value: String(dashboardData.complaints).padStart(2, "0"),
      subtitle: "Total complaints submitted",
      icon: MessageSquare,
      color: "orange",
    },
    {
      title: "Study Resources",
      value: String(dashboardData.resources).padStart(2, "0"),
      subtitle: "Learning materials available",
      icon: BookOpen,
      color: "green",
    },
  ];

  // Quick Actions
  const quickActions = [
    {
      title: "Student Management",
      description: "Add, view and manage student records",
      icon: Users,
      color: "blue",
      path: "/students",
    },
    {
      title: "Browse Events",
      description: "Explore campus activities",
      icon: CalendarDays,
      color: "purple",
      path: "/events",
    },
    {
      title: "Submit Complaint",
      description: "Report an issue",
      icon: MessageSquare,
      color: "orange",
      path: "/complaints",
    },
    {
      title: "Study Materials",
      description: "Access learning resources",
      icon: BookOpen,
      color: "green",
      path: "/resources",
    },
    {
      title: "My Profile",
      description: "Manage your information",
      icon: GraduationCap,
      color: "blue",
      path: "/profile",
    },
  ];

  // Demo weekly activity
  const activity = [
    { day: "Mon", height: 45 },
    { day: "Tue", height: 70 },
    { day: "Wed", height: 55 },
    { day: "Thu", height: 85 },
    { day: "Fri", height: 62 },
    { day: "Sat", height: 95 },
    { day: "Sun", height: 40 },
  ];

  return (
    <div className="dashboard">

      {/* Welcome Header */}
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-text">
          <span className="dashboard-eyebrow">
            <Sparkles size={15} />
            STUDENT PORTAL
          </span>

          <h1>
            Welcome back, Student! <span>👋</span>
          </h1>

          <p>
            Stay connected with your campus. Here's your daily overview.
          </p>

          <div className="dashboard-date">
            <CalendarDays size={17} />
            <span>{formattedDate}</span>
          </div>
        </div>

        <div className="dashboard-welcome-art">
          <div className="welcome-art-circle">
            <GraduationCap size={76} strokeWidth={1.3} />
          </div>

          <div className="welcome-art-small">
            <BookOpen size={24} />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="dashboard-stats-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Campus Overview</h2>
            <p>Quick overview of your campus activities.</p>
          </div>
        </div>

        <div className="stats-grid">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      </section>

      {/* Campus Banner */}
      <section className="dashboard-banner">
        <div className="dashboard-banner-content">
          <span className="banner-tag">
            YOUR CAMPUS, ONE PLATFORM
          </span>

          <h2>
            Everything you need
            <br />
            for campus life.
          </h2>

          <p>
            Discover events, access study materials and stay connected
            with your college community.
          </p>

          <button
            className="dashboard-banner-button"
            onClick={() => navigate("/events")}
          >
            Explore Campus
            <ArrowUpRight size={17} />
          </button>
        </div>

        <div className="dashboard-banner-art">
          <div className="banner-art-circle">
            <GraduationCap size={100} strokeWidth={1.2} />
          </div>

          <div className="banner-art-decoration decoration-one"></div>
          <div className="banner-art-decoration decoration-two"></div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="dashboard-quick-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Access important features in one click.</p>
          </div>
        </div>

        <div className="dashboard-quick-grid">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <button
                type="button"
                className="dashboard-action-card"
                key={action.title}
                onClick={() => navigate(action.path)}
              >
                <div className={`action-icon ${action.color}`}>
                  <Icon size={22} />
                </div>

                <div className="action-card-text">
                  <h3>{action.title}</h3>
                  <p>{action.description}</p>
                </div>

                <ArrowUpRight
                  className="action-arrow"
                  size={18}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Activity and Information */}
      <section className="dashboard-bottom-grid">

        {/* Activity Chart */}
        <div className="dashboard-panel activity-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Campus Activity</h2>
              <p>Weekly activity overview</p>
            </div>

            <span className="panel-icon">
              <ClipboardList size={19} />
            </span>
          </div>

          <div className="activity-summary">
            <div>
              <strong>Weekly Overview</strong>
              <span>Demo activity data</span>
            </div>

            <span className="activity-status">
              <span></span>
              This week
            </span>
          </div>

          <div className="activity-chart">
            {activity.map((item) => (
              <div className="activity-bar-column" key={item.day}>
                <div className="activity-bar-track">
                  <div
                    className="activity-bar"
                    style={{ height: `${item.height}%` }}
                  ></div>
                </div>

                <span>{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reminders */}
        <div className="dashboard-panel reminder-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Stay Updated</h2>
              <p>Important campus reminders</p>
            </div>

            <span className="panel-icon reminder-icon">
              <Bell size={19} />
            </span>
          </div>

          <div className="reminder-item">
            <div className="reminder-item-icon blue">
              <CalendarDays size={19} />
            </div>

            <div>
              <h3>Upcoming Events</h3>
              <p>Check the latest campus event schedule.</p>

              <button onClick={() => navigate("/events")}>
                View Events <ArrowUpRight size={14} />
              </button>
            </div>
          </div>

          <div className="reminder-divider"></div>

          <div className="reminder-item">
            <div className="reminder-item-icon orange">
              <Clock3 size={19} />
            </div>

            <div>
              <h3>Campus Announcements</h3>
              <p>Don't miss important college updates.</p>

              <button onClick={() => navigate("/announcements")}>
                View Announcements <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Announcements and Events */}
      <section className="dashboard-content-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Campus Updates</h2>
            <p>Latest announcements and upcoming activities.</p>
          </div>
        </div>

        <div className="dashboard-content-grid">
          <AnnouncementList />
          <UpcomingEvents />
        </div>
      </section>

      {/* Recent Campus Activity */}
      <RecentActivity />

    </div>
  );
}

import { useState, useEffect } from "react";

import {
  Users,
  CalendarDays,
  MessageSquare,
  BookOpen,
  ArrowUpRight,
  ClipboardList,
  GraduationCap,
  Bell,
  Sparkles,
  Clock3,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import StatCard from "../components/dashboard/StatCard";
import AnnouncementList from "../components/dashboard/AnnouncementList";
import UpcomingEvents from "../components/dashboard/UpcomingEvents";
import RecentActivity from "../components/dashboard/RecentActivity";

import { getStudents } from "../services/studentService";

import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState({
    students: 0,
    courses: 0,
    events: 0,
    complaints: 0,
    resources: 0,
  });

  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState("");

  // Load dashboard statistics from MongoDB
  useEffect(() => {
    let active = true;

    const getCount = (key) => {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(saved) ? saved.length : 0;
      } catch {
        return 0;
      }
    };

    const loadDashboardData = async () => {
      try {
        setStudentsLoading(true);
        setStudentsError("");

        const response = await getStudents();

        const studentList = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.students)
              ? response.students
              : [];

        const uniqueCourses = new Set(
          studentList
            .map((student) => student.course?.trim().toLowerCase())
            .filter(Boolean)
        );

        if (!active) return;

        setDashboardData({
          students: studentList.length,
          courses: uniqueCourses.size,
          events: getCount("campusconnect_events"),
          complaints: getCount("campusconnect_complaints"),
          resources: getCount("campusconnect_resources"),
        });
      } catch (error) {
        console.error("Dashboard loading error:", error);

        if (active) {
          setStudentsError(
            error.response?.data?.message ||
            "Unable to load student statistics."
          );
        }
      } finally {
        if (active) {
          setStudentsLoading(false);
        }
      }
    };

    loadDashboardData();

    const handleFocus = () => {
      loadDashboardData();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      active = false;
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // Current date
  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Dashboard statistics
  const stats = [
    {
      title: "Total Students",
      value: studentsLoading
        ? "..."
        : studentsError
          ? "—"
          : String(dashboardData.students),
      subtitle: studentsError || "Registered campus students",
      icon: Users,
      color: "blue",
    },
    {
      title: "Upcoming Events",
      value: String(dashboardData.events).padStart(2, "0"),
      subtitle: "Events available on campus",
      icon: CalendarDays,
      color: "purple",
    },
    {
      title: "My Complaints",
      value: String(dashboardData.complaints).padStart(2, "0"),
      subtitle: "Total complaints submitted",
      icon: MessageSquare,
      color: "orange",
    },
    {
      title: "Study Resources",
      value: String(dashboardData.resources).padStart(2, "0"),
      subtitle: "Learning materials available",
      icon: BookOpen,
      color: "green",
    },
  ];

  // Quick Actions
  const quickActions = [
    {
      title: "Student Management",
      description: "Add, view and manage student records",
      icon: Users,
      color: "blue",
      path: "/students",
    },
    {
      title: "Browse Events",
      description: "Explore campus activities",
      icon: CalendarDays,
      color: "purple",
      path: "/events",
    },
    {
      title: "Submit Complaint",
      description: "Report an issue",
      icon: MessageSquare,
      color: "orange",
      path: "/complaints",
    },
    {
      title: "Study Materials",
      description: "Access learning resources",
      icon: BookOpen,
      color: "green",
      path: "/resources",
    },
    {
      title: "My Profile",
      description: "Manage your information",
      icon: GraduationCap,
      color: "blue",
      path: "/profile",
    },
  ];

  // Demo weekly activity
  const activity = [
    { day: "Mon", height: 45 },
    { day: "Tue", height: 70 },
    { day: "Wed", height: 55 },
    { day: "Thu", height: 85 },
    { day: "Fri", height: 62 },
    { day: "Sat", height: 95 },
    { day: "Sun", height: 40 },
  ];

  return (
    <div className="dashboard">

      {/* Welcome Header */}
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-text">
          <span className="dashboard-eyebrow">
            <Sparkles size={15} />
            STUDENT PORTAL
          </span>

          <h1>
            Welcome back, Student! <span>👋</span>
          </h1>

          <p>
            Stay connected with your campus. Here's your daily overview.
          </p>

          <div className="dashboard-date">
            <CalendarDays size={17} />
            <span>{formattedDate}</span>
          </div>
        </div>

        <div className="dashboard-welcome-art">
          <div className="welcome-art-circle">
            <GraduationCap size={76} strokeWidth={1.3} />
          </div>

          <div className="welcome-art-small">
            <BookOpen size={24} />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="dashboard-stats-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Campus Overview</h2>
            <p>Quick overview of your campus activities.</p>
          </div>
        </div>

        <div className="stats-grid">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      </section>

      {/* Campus Banner */}
      <section className="dashboard-banner">
        <div className="dashboard-banner-content">
          <span className="banner-tag">
            YOUR CAMPUS, ONE PLATFORM
          </span>

          <h2>
            Everything you need
            <br />
            for campus life.
          </h2>

          <p>
            Discover events, access study materials and stay connected
            with your college community.
          </p>

          <button
            className="dashboard-banner-button"
            onClick={() => navigate("/events")}
          >
            Explore Campus
            <ArrowUpRight size={17} />
          </button>
        </div>

        <div className="dashboard-banner-art">
          <div className="banner-art-circle">
            <GraduationCap size={100} strokeWidth={1.2} />
          </div>

          <div className="banner-art-decoration decoration-one"></div>
          <div className="banner-art-decoration decoration-two"></div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="dashboard-quick-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Access important features in one click.</p>
          </div>
        </div>

        <div className="dashboard-quick-grid">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <button
                type="button"
                className="dashboard-action-card"
                key={action.title}
                onClick={() => navigate(action.path)}
              >
                <div className={`action-icon ${action.color}`}>
                  <Icon size={22} />
                </div>

                <div className="action-card-text">
                  <h3>{action.title}</h3>
                  <p>{action.description}</p>
                </div>

                <ArrowUpRight
                  className="action-arrow"
                  size={18}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Activity and Information */}
      <section className="dashboard-bottom-grid">

        {/* Activity Chart */}
        <div className="dashboard-panel activity-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Campus Activity</h2>
              <p>Weekly activity overview</p>
            </div>

            <span className="panel-icon">
              <ClipboardList size={19} />
            </span>
          </div>

          <div className="activity-summary">
            <div>
              <strong>Weekly Overview</strong>
              <span>Demo activity data</span>
            </div>

            <span className="activity-status">
              <span></span>
              This week
            </span>
          </div>

          <div className="activity-chart">
            {activity.map((item) => (
              <div className="activity-bar-column" key={item.day}>
                <div className="activity-bar-track">
                  <div
                    className="activity-bar"
                    style={{ height: `${item.height}%` }}
                  ></div>
                </div>

                <span>{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reminders */}
        <div className="dashboard-panel reminder-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Stay Updated</h2>
              <p>Important campus reminders</p>
            </div>

            <span className="panel-icon reminder-icon">
              <Bell size={19} />
            </span>
          </div>

          <div className="reminder-item">
            <div className="reminder-item-icon blue">
              <CalendarDays size={19} />
            </div>

            <div>
              <h3>Upcoming Events</h3>
              <p>Check the latest campus event schedule.</p>

              <button onClick={() => navigate("/events")}>
                View Events <ArrowUpRight size={14} />
              </button>
            </div>
          </div>

          <div className="reminder-divider"></div>

          <div className="reminder-item">
            <div className="reminder-item-icon orange">
              <Clock3 size={19} />
            </div>

            <div>
              <h3>Campus Announcements</h3>
              <p>Don't miss important college updates.</p>

              <button onClick={() => navigate("/announcements")}>
                View Announcements <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Announcements and Events */}
      <section className="dashboard-content-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Campus Updates</h2>
            <p>Latest announcements and upcoming activities.</p>
          </div>
        </div>

        <div className="dashboard-content-grid">
          <AnnouncementList />
          <UpcomingEvents />
        </div>
      </section>

      {/* Recent Campus Activity */}
      <RecentActivity />

    </div>
  );
}

import { useState, useEffect } from "react";

import {
  Users,
  CalendarDays,
  MessageSquare,
  BookOpen,
  ArrowUpRight,
  ClipboardList,
  GraduationCap,
  Bell,
  Sparkles,
  Clock3,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import StatCard from "../components/dashboard/StatCard";
import AnnouncementList from "../components/dashboard/AnnouncementList";
import UpcomingEvents from "../components/dashboard/UpcomingEvents";
import RecentActivity from "../components/dashboard/RecentActivity";

import { getStudents } from "../services/studentService";

import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState({
    students: 0,
    courses: 0,
    events: 0,
    complaints: 0,
    resources: 0,
  });

  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentsError, setStudentsError] = useState("");

  // Load dashboard statistics
  useEffect(() => {
    let active = true;

    const getCount = (key) => {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(saved) ? saved.length : 0;
      } catch {
        return 0;
      }
    };

    const loadDashboardData = async () => {
      try {
        setStudentsLoading(true);
        setStudentsError("");

        const response = await getStudents();

        const studentList = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.students)
              ? response.students
              : [];

        const uniqueCourses = new Set(
          studentList
            .map((student) => student.course?.trim().toLowerCase())
            .filter(Boolean)
        );

        if (!active) return;

        setDashboardData({
          students: studentList.length,
          courses: uniqueCourses.size,
          events: getCount("campusconnect_events"),
          complaints: getCount("campusconnect_complaints"),
          resources: getCount("campusconnect_resources"),
        });
      } catch (error) {
        console.error("Dashboard student loading error:", error);

        if (active) {
          setStudentsError(
            error.response?.data?.message ||
            "Unable to load student statistics."
          );
        }
      } finally {
        if (active) {
          setStudentsLoading(false);
        }
      }
    };

    loadDashboardData();

    const handleFocus = () => {
      loadDashboardData();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      active = false;
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // Current date
  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Dashboard statistics
  const stats = [
    {
      title: "Total Students",
      value: studentsLoading
        ? "..."
        : studentsError
          ? "—"
          : String(dashboardData.students),
      subtitle: studentsError || "Registered campus students",
      icon: Users,
      color: "blue",
    },
    {
      title: "Total Courses",
      value: studentsLoading
        ? "..."
        : studentsError
          ? "—"
          : String(dashboardData.courses),
      subtitle: "Courses from student records",
      icon: BookOpen,
      color: "green",
    },
    {
      title: "Upcoming Events",
      value: String(dashboardData.events).padStart(2, "0"),
      subtitle: "Events available on campus",
      icon: CalendarDays,
      color: "purple",
    },
    {
      title: "My Complaints",
      value: String(dashboardData.complaints).padStart(2, "0"),
      subtitle: "Total complaints submitted",
      icon: MessageSquare,
      color: "orange",
    },
    {
      title: "Study Resources",
      value: String(dashboardData.resources).padStart(2, "0"),
      subtitle: "Learning materials available",
      icon: BookOpen,
      color: "green",
    },
  ];

  // Quick actions
  const quickActions = [
    {
      title: "Browse Events",
      description: "Explore campus activities",
      icon: CalendarDays,
      color: "purple",
      path: "/events",
    },
    {
      title: "Submit Complaint",
      description: "Report an issue",
      icon: MessageSquare,
      color: "orange",
      path: "/complaints",
    },
    {
      title: "Study Materials",
      description: "Access learning resources",
      icon: BookOpen,
      color: "green",
      path: "/resources",
    },
    {
      title: "My Profile",
      description: "Manage your information",
      icon: GraduationCap,
      color: "blue",
      path: "/profile",
    },
  ];

  // Demo weekly activity
  const activity = [
    { day: "Mon", height: 45 },
    { day: "Tue", height: 70 },
    { day: "Wed", height: 55 },
    { day: "Thu", height: 85 },
    { day: "Fri", height: 62 },
    { day: "Sat", height: 95 },
    { day: "Sun", height: 40 },
  ];

  return (
    <div className="dashboard">

      {/* Welcome Header */}
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-text">
          <span className="dashboard-eyebrow">
            <Sparkles size={15} />
            STUDENT PORTAL
          </span>

          <h1>
            Welcome back, Student! <span>👋</span>
          </h1>

          <p>
            Stay connected with your campus. Here's your daily overview.
          </p>

          <div className="dashboard-date">
            <CalendarDays size={17} />
            <span>{formattedDate}</span>
          </div>
        </div>

        <div className="dashboard-welcome-art">
          <div className="welcome-art-circle">
            <GraduationCap size={76} strokeWidth={1.3} />
          </div>

          <div className="welcome-art-small">
            <BookOpen size={24} />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="dashboard-stats-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Campus Overview</h2>
            <p>Quick overview of your campus activities.</p>
          </div>
        </div>

        <div className="stats-grid">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        
