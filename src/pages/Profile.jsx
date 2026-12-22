
import { useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  BookOpen,
  CalendarDays,
  IdCard,
  Pencil,
  Save,
  X,
} from "lucide-react";

import Notification from "../components/common/Notification";
import useNotification from "../hooks/useNotification";
import "./Profile.css";

const STORAGE_KEY = "campusconnect_profile";

const defaultProfile = {
  name: "Kaveri Khairnar",
  email: "kaveri@example.com",
  phone: "",
  address: "",
  studentId: "CC2026001",
  course: "B.Sc. Information Technology",
  year: "Third Year",
  semester: "Semester 6",
  department: "Information Technology",
  admissionYear: "2024",
};

function getSavedProfile() {
  try {
    const savedProfile = localStorage.getItem(STORAGE_KEY);

    return savedProfile
      ? { ...defaultProfile, ...JSON.parse(savedProfile) }
      : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

export default function Profile() {
  const [profile, setProfile] = useState(getSavedProfile);
  const [formData, setFormData] = useState(getSavedProfile);
  const [isEditing, setIsEditing] = useState(false);

  const { notification, notify, clearNotification } =
    useNotification();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setFormData({ ...profile });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({ ...profile });
    setIsEditing(false);
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim()) {
      notify("Name and email are required.", "error");
      return;
    }

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(formData)
      );

      setProfile({ ...formData });
      setIsEditing(false);

      notify("Profile updated successfully!", "success");
    } catch {
      notify("Unable to save profile. Please try again.", "error");
    }
  };

  const getInitials = (name) => {
    return name
      .trim()
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  const displayField = (label, value, Icon) => (
    <div className="profile-info-item">
      <div className="profile-info-icon">
        <Icon size={19} />
      </div>

      <div className="profile-info-content">
        <span>{label}</span>
        <strong>{value || "Not provided"}</strong>
      </div>
    </div>
  );

  const inputField = (label, name, Icon, type = "text") => (
    <div className="profile-form-group">
      <label htmlFor={name}>{label}</label>

      <div className="profile-input-wrapper">
        <Icon size={18} />

        <input
          id={name}
          type={type}
          name={name}
          value={formData[name] || ""}
          onChange={handleChange}
          placeholder={`Enter ${label.toLowerCase()}`}
        />
      </div>
    </div>
  );

  return (
    <div className="profile-page">
      <Notification
        type={notification.type}
        message={notification.message}
        onClose={clearNotification}
      />

      <div className="profile-page-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal and academic information.</p>
        </div>

        {!isEditing && (
          <button
            className="profile-edit-btn"
            onClick={handleEdit}
            type="button"
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        )}
      </div>

      <div className="profile-main-card">
        <div className="profile-banner"></div>

        <div className="profile-overview">
          <div className="profile-avatar">
            {getInitials(profile.name)}
          </div>

          <div className="profile-overview-details">
            <h2>{profile.name}</h2>
            <p>{profile.course}</p>

            <span className="profile-student-badge">
              <IdCard size={14} />
              {profile.studentId}
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className="profile-section-card">
          <div className="profile-section-heading">
            <div>
              <h2>
                <UserRound size={20} />
                Personal Information
              </h2>
              <p>Your basic contact information.</p>
            </div>
          </div>

          {isEditing ? (
            <div className="profile-form-grid">
              {inputField("Full Name", "name", UserRound)}
              {inputField("Email Address", "email", Mail, "email")}
              {inputField("Phone Number", "phone", Phone, "tel")}
              {inputField("Address", "address", MapPin)}
            </div>
          ) : (
            <div className="profile-info-grid">
              {displayField("Full Name", profile.name, UserRound)}
              {displayField("Email Address", profile.email, Mail)}
              {displayField("Phone Number", profile.phone, Phone)}
              {displayField("Address", profile.address, MapPin)}
            </div>
          )}
        </div>

        <div className="profile-section-card">
          <div className="profile-section-heading">
            <div>
              <h2>
                <GraduationCap size={21} />
                Academic Information
              </h2>
              <p>Your current academic details.</p>
            </div>
          </div>

          {isEditing ? (
            <div className="profile-form-grid">
              {inputField("Student ID", "studentId", IdCard)}
              {inputField("Course", "course", BookOpen)}
              {inputField("Academic Year", "year", GraduationCap)}
              {inputField("Semester", "semester", CalendarDays)}
              {inputField("Department", "department", BookOpen)}
              {inputField("Admission Year", "admissionYear", CalendarDays)}
            </div>
          ) : (
            <div className="profile-info-grid">
              {displayField("Student ID", profile.studentId, IdCard)}
              {displayField("Course", profile.course, BookOpen)}
              {displayField("Academic Year", profile.year, GraduationCap)}
              {displayField("Semester", profile.semester, CalendarDays)}
              {displayField("Department", profile.department, BookOpen)}
              {displayField("Admission Year", profile.admissionYear, CalendarDays)}
            </div>
          )}
        </div>

        {isEditing && (
          <div className="profile-form-actions">
            <button
              type="button"
              className="profile-cancel-btn"
              onClick={handleCancel}
            >
              <X size={17} />
              Cancel
            </button>

            <button
              type="submit"
              className="profile-save-btn"
            >
              <Save size={17} />
              Save Changes
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
