import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Plus,
  Search,
  Trash2,
  Pencil,
  RefreshCw,
  X,
  GraduationCap,
  Mail,
  Phone,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  UserRound,
  CalendarDays,
  Hash
} from "lucide-react";

import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent
} from "../services/studentService";

import "./Students.css";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  course: "",
  year: ""
};

const PAGE_SIZE = 5;

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudent, setViewingStudent] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load students from MongoDB
  const loadStudents = async () => {
    try {
      setError("");

      const result = await getStudents();

      const records = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : [];

      setStudents(records);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load students. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  // Available filter values
  const courses = useMemo(
    () => [...new Set(students.map((s) => s.course).filter(Boolean))].sort(),
    [students]
  );

  const years = useMemo(
    () => [...new Set(students.map((s) => s.year).filter(Boolean))].sort(),
    [students]
  );

  // Search and filters
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const searchText = [
        student.name,
        student.email,
        student.phone,
        student.course,
        student.year
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());
      const matchesCourse =
        courseFilter === "All" || student.course === courseFilter;
      const matchesYear =
        yearFilter === "All" || student.year === yearFilter;

      return matchesSearch && matchesCourse && matchesYear;
    });
  }, [students, search, courseFilter, yearFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / PAGE_SIZE)
  );

  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * PAGE_SIZE;

  const paginatedStudents = filteredStudents.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, courseFilter, yearFilter]);

  // Statistics
  const courseCount = courses.length;
  const finalYearCount = students.filter((s) =>
    String(s.year || "").toLowerCase().includes("ty")
  ).length;

  // Open add form
  const openAddModal = () => {
    setEditingStudent(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  // Open edit form
  const openEditModal = (student) => {
    setEditingStudent(student);

    setForm({
      name: student.name || "",
      email: student.email || "",
      phone: student.phone || "",
      course: student.course || "",
      year: student.year || ""
    });

    setError("");
    setViewingStudent(null);
    setShowModal(true);
  };

  // Close form
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingStudent(null);
    setForm(initialForm);
    setError("");
  };

  // Form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Add or update student
  const handleSubmit = async (e) => {
    e.preventDefault();

    const studentData = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      course: form.course.trim(),
      year: form.year.trim()
    };

    if (Object.values(studentData).some((value) => !value)) {
      setError("Please fill in all student details.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingStudent) {
        await updateStudent(editingStudent._id, studentData);
        setSuccess("Student updated successfully!");
      } else {
        await createStudent(studentData);
        setSuccess("Student added successfully!");
      }

      await loadStudents();

      setShowModal(false);
      setEditingStudent(null);
      setForm(initialForm);
      setCurrentPage(1);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save student."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete student
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await deleteStudent(id);

      setStudents((previous) =>
        previous.filter((student) => student._id !== id)
      );

      setSuccess("Student deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete student."
      );
    }
  };

  // Refresh
  const handleRefresh = () => {
    setLoading(true);
    loadStudents();
  };

  return (
    <div className="students-page">

      {/* Page heading */}
      <div className="students-header">
        <div>
          <div className="students-breadcrumb">
            Dashboard <span>/</span> Students
          </div>

          <h1>Student Management</h1>

          <p>
            Manage student information and academic records in one place.
          </p>
        </div>

        <button className="student-add-btn" onClick={openAddModal}>
          <Plus size={19} />
          Add Student
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="student-success">
          <span>{success}</span>
          <button onClick={() => setSuccess("")} aria-label="Close notification">
            <X size={17} />
          </button>
        </div>
      )}

      {error && !showModal && (
        <div className="student-error">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Close error">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="students-stats">

        <div className="student-stat-card">
          <div className="student-stat-icon blue">
            <Users size={23} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>{students.length}</h2>
            <small>Registered students</small>
          </div>
        </div>

        <div className="student-stat-card">
          <div className="student-stat-icon purple">
            <BookOpen size={23} />
          </div>
          <div>
            <span>Total Courses</span>
            <h2>{courseCount}</h2>
            <small>Available courses</small>
          </div>
        </div>

        <div className="student-stat-card">
          <div className="student-stat-icon orange">
            <GraduationCap size={23} />
          </div>
          <div>
            <span>Third Year</span>
            <h2>{finalYearCount}</h2>
            <small>TY students</small>
          </div>
        </div>

      </div>

      {/* Student records */}
      <div className="students-card">

        <div className="students-toolbar">
          <div>
            <h2>All Students</h2>
            <p>Student records stored in MongoDB</p>
          </div>

          <button
            className="student-refresh-btn"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh students"
          >
            <RefreshCw size={17} className={loading ? "student-spinning" : ""} />
            Refresh
          </button>
        </div>

        {/* Search and filters */}
        <div className="students-filters">

          <div className="student-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, email, phone or course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch("")} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </div>

          <div className="student-filter-select">
            <Filter size={17} />
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
            >
              <option value="All">All Courses</option>
              {courses.map((course) => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
          </div>

          <div className="student-filter-select">
            <GraduationCap size={17} />
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
            >
              <option value="All">All Years</option>
              {years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Table */}
        <div className="students-table-wrapper">
          <table className="students-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Phone</th>
                <th>Course</th>
                <th>Year</th>
                <th className="student-actions-heading">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="student-empty">
                    <RefreshCw size={22} className="student-spinning" />
                    <span>Loading students...</span>
                  </td>
                </tr>
              ) : paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="student-empty">
                    <Users size={30} />
                    <strong>No students found</strong>
                    <span>Try changing your search or filters.</span>
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <div className="student-info">
                        <div className="student-avatar">
                          {(student.name || "S").charAt(0).toUpperCase()}
                        </div>

                        <div className="student-name-info">
                          <strong>{student.name}</strong>
                          <span>{student.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="student-phone">
                        <Phone size={14} />
                        {student.phone || "—"}
                      </span>
                    </td>

                    <td>
                      <span className="student-course">
                        {student.course || "—"}
                      </span>
                    </td>

                    <td>
                      <span className="student-year">
                        {student.year || "—"}
                      </span>
                    </td>

                    <td>
                      <div className="student-row-actions">
                        <button
                          className="student-view-btn"
                          onClick={() => setViewingStudent(student)}
                          title="View student"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className="student-edit-btn"
                          onClick={() => openEditModal(student)}
                          title="Edit student"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="student-delete-btn"
                          onClick={() => handleDelete(student._id)}
                          title="Delete student"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && (
          <div className="students-pagination">
            <span>
              Showing {filteredStudents.length === 0 ? 0 : startIndex + 1}
              {" "}to{" "}
              {Math.min(startIndex + PAGE_SIZE, filteredStudents.length)}
              {" "}of {filteredStudents.length} students
            </span>

            <div className="pagination-buttons">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={activePage === 1}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="pagination-current">
                {activePage} / {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={activePage === totalPages}
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Add / Edit modal */}
      {showModal && (
        <div className="student-modal-overlay" onClick={closeModal}>
          <div className="student-modal" onClick={(e) => e.stopPropagation()}>

            <div className="student-modal-header">
              <div>
                <span className="student-modal-eyebrow">
                  STUDENT RECORD
                </span>
                <h2>{editingStudent ? "Edit Student" : "Add New Student"}</h2>
                <p>Enter the student's information below.</p>
              </div>

              <button
                className="student-modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {error && <div className="student-error">{error}</div>}

              <div className="student-form-group">
                <label>Full Name</label>
                <div className="student-input-wrapper">
                  <UserRound size={18} />
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter student name"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={80}
                    required
                  />
                </div>
              </div>

              <div className="student-form-group">
                <label>Email Address</label>
                <div className="student-input-wrapper">
                  <Mail size={18} />
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter email address"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="student-form-group">
                <label>Phone Number</label>
                <div className="student-input-wrapper">
                  <Phone size={18} />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter phone number"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={20}
                    required
                  />
                </div>
              </div>

              <div className="student-form-row">
                <div className="student-form-group">
                  <label>Course</label>
                  <div className="student-input-wrapper">
                    <BookOpen size={18} />
                    <input
                      type="text"
                      name="course"
                      placeholder="e.g. BSc IT"
                      value={form.course}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="student-form-group">
                  <label>Academic Year</label>
                  <div className="student-input-wrapper">
                    <CalendarDays size={18} />
                    <input
                      type="text"
                      name="year"
                      placeholder="e.g. TY"
                      value={form.year}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="student-modal-footer">
                <button
                  type="button"
                  className="student-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="student-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingStudent
                      ? "Update Student"
                      : "Save Student"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* View student modal */}
      {viewingStudent && (
        <div
          className="student-modal-overlay"
          onClick={() => setViewingStudent(null)}
        >
          <div
            className="student-modal student-view-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="student-modal-header">
              <div>
                <span className="student-modal-eyebrow">STUDENT PROFILE</span>
                <h2>Student Details</h2>
                <p>Complete student information.</p>
              </div>

              <button
                className="student-modal-close"
                onClick={() => setViewingStudent(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="student-profile-heading">
              <div className="student-profile-avatar">
                {(viewingStudent.name || "S").charAt(0).toUpperCase()}
              </div>
              <h3>{viewingStudent.name}</h3>
              <span>{viewingStudent.course || "Student"}</span>
            </div>

            <div className="student-detail-list">
              <div>
                <Mail size={18} />
                <span>Email Address</span>
                <strong>{viewingStudent.email || "—"}</strong>
              </div>

              <div>
                <Phone size={18} />
                <span>Phone Number</span>
                <strong>{viewingStudent.phone || "—"}</strong>
              </div>

              <div>
                <BookOpen size={18} />
                <span>Course</span>
                <strong>{viewingStudent.course || "—"}</strong>
              </div>

              <div>
                <GraduationCap size={18} />
                <span>Academic Year</span>
                <strong>{viewingStudent.year || "—"}</strong>
              </div>

              <div>
                <Hash size={18} />
                <span>Student Record ID</span>
                <strong>{viewingStudent._id || "—"}</strong>
              </div>
            </div>

            <div className="student-modal-footer">
              <button
                className="student-cancel-btn"
                onClick={() => setViewingStudent(null)}
              >
                Close
              </button>

              <button
                className="student-save-btn"
                onClick={() => openEditModal(viewingStudent)}
              >
                <Pencil size={16} />
                Edit Student
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
