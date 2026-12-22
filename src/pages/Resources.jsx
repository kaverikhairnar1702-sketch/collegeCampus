
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  BookOpen,
  FileText,
  Video,
  Presentation,
  Download,
  Eye,
  Trash2,
  X,
  ExternalLink,
  GraduationCap,
  FolderOpen,
} from "lucide-react";
import "./Resources.css";

const initialResources = [
  {
    id: 1,
    title: "Python Programming Notes",
    subject: "Programming",
    type: "PDF Notes",
    description: "Fundamentals of Python, variables, loops, functions and examples.",
    url: "",
    addedOn: "2026-12-10",
  },
  {
    id: 2,
    title: "Database Management System",
    subject: "Database",
    type: "Study Guide",
    description: "DBMS concepts, SQL queries, normalization and database design.",
    url: "",
    addedOn: "2026-12-11",
  },
  {
    id: 3,
    title: "Web Development Question Bank",
    subject: "Web Development",
    type: "Question Bank",
    description: "Important HTML, CSS, JavaScript and React practice questions.",
    url: "",
    addedOn: "2026-12-12",
  },
  {
    id: 4,
    title: "Computer Networks Presentation",
    subject: "Networking",
    type: "Presentation",
    description: "Introduction to computer networks, protocols and network models.",
    url: "",
    addedOn: "2026-12-13",
  },
  {
    id: 5,
    title: "Data Analytics Learning Video",
    subject: "Data Analytics",
    type: "Video",
    description: "Learning material covering data analysis concepts and techniques.",
    url: "",
    addedOn: "2026-12-14",
  },
];

const resourceTypes = [
  "PDF Notes",
  "Study Guide",
  "Question Bank",
  "Presentation",
  "Video",
  "Practical",
  "Other",
];

const subjects = [
  "Programming",
  "Database",
  "Web Development",
  "Networking",
  "Data Analytics",
  "Other",
];

function getResourceIcon(type) {
  switch (type) {
    case "Video":
      return <Video size={22} />;
    case "Presentation":
      return <Presentation size={22} />;
    case "Question Bank":
    case "Practical":
      return <FileText size={22} />;
    default:
      return <BookOpen size={22} />;
  }
}

function ResourceModal({ resource, onClose }) {
  if (!resource) return null;

  return (
    <div className="resources-modal-overlay" onClick={onClose}>
      <div
        className="resources-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="resources-modal-header">
          <div>
            <span className="resources-modal-label">RESOURCE DETAILS</span>
            <h2>{resource.title}</h2>
          </div>
          <button
            className="resources-icon-button"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="resources-detail-list">
          <div>
            <span>Subject</span>
            <strong>{resource.subject}</strong>
          </div>
          <div>
            <span>Resource Type</span>
            <strong>{resource.type}</strong>
          </div>
          <div>
            <span>Added On</span>
            <strong>{resource.addedOn}</strong>
          </div>
        </div>

        <div className="resources-description">
          <h4>Description</h4>
          <p>{resource.description}</p>
        </div>

        {resource.url ? (
          <button
            className="resources-primary-button resources-full-button"
            onClick={() =>
              window.open(resource.url, "_blank", "noopener,noreferrer")
            }
          >
            <ExternalLink size={17} />
            Open Resource
          </button>
        ) : (
          <p className="resources-no-link">
            No resource URL has been added for this item yet.
          </p>
        )}
      </div>
    </div>
  );
}

export default function Resources() {
  const [resources, setResources] = useState(() => {
    try {
      const saved = localStorage.getItem("campusconnect_resources");
      return saved ? JSON.parse(saved) : initialResources;
    } catch {
      return initialResources;
    }
  });

  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    subject: "Programming",
    type: "PDF Notes",
    description: "",
    url: "",
  });

  useEffect(() => {
    localStorage.setItem(
      "campusconnect_resources",
      JSON.stringify(resources)
    );
  }, [resources]);

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        resource.title.toLowerCase().includes(searchText) ||
        resource.subject.toLowerCase().includes(searchText) ||
        resource.description.toLowerCase().includes(searchText);

      const matchesSubject =
        subjectFilter === "All" || resource.subject === subjectFilter;

      const matchesType =
        typeFilter === "All" || resource.type === typeFilter;

      return matchesSearch && matchesSubject && matchesType;
    });
  }, [resources, search, subjectFilter, typeFilter]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddResource = (event) => {
    event.preventDefault();

    const newResource = {
      ...formData,
      id: Date.now(),
      addedOn: new Date().toISOString().split("T")[0],
    };

    setResources((previous) => [newResource, ...previous]);

    setFormData({
      title: "",
      subject: "Programming",
      type: "PDF Notes",
      description: "",
      url: "",
    });

    setShowForm(false);
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this resource?"
    );

    if (!confirmed) return;

    setResources((previous) =>
      previous.filter((resource) => resource.id !== id)
    );

    if (selectedResource?.id === id) {
      setSelectedResource(null);
    }
  };

  const totalResources = resources.length;
  const linkedResources = resources.filter((item) => item.url.trim()).length;
  const totalSubjects = new Set(resources.map((item) => item.subject)).size;

  return (
    <div className="resources-page">
      <div className="resources-heading">
        <div>
          <span className="resources-eyebrow">LEARNING MATERIALS</span>
          <h1>Study Resources</h1>
          <p>Find notes, question banks, presentations and other study materials.</p>
        </div>

        <button
          className="resources-primary-button"
          onClick={() => setShowForm((previous) => !previous)}
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Add Resource"}
        </button>
      </div>

      <div className="resources-stats">
        <div className="resources-stat-card">
          <div className="resources-stat-icon blue">
            <FolderOpen size={22} />
          </div>
          <div>
            <span>Total Resources</span>
            <h2>{totalResources}</h2>
          </div>
        </div>

        <div className="resources-stat-card">
          <div className="resources-stat-icon purple">
            <GraduationCap size={22} />
          </div>
          <div>
            <span>Subjects Covered</span>
            <h2>{totalSubjects}</h2>
          </div>
        </div>

        <div className="resources-stat-card">
          <div className="resources-stat-icon green">
            <Download size={22} />
          </div>
          <div>
            <span>Available Links</span>
            <h2>{linkedResources}</h2>
          </div>
        </div>
      </div>

      {showForm && (
        <section className="resources-form-card">
          <div className="resources-section-heading">
            <div>
              <h2>Add New Resource</h2>
              <p>Enter the details of your study material.</p>
            </div>
          </div>

          <form onSubmit={handleAddResource}>
            <div className="resources-form-grid">
              <div className="resources-form-group">
                <label>Resource Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Enter resource title"
                  required
                />
              </div>

              <div className="resources-form-group">
                <label>Subject *</label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                >
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              <div className="resources-form-group">
                <label>Resource Type *</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  required
                >
                  {resourceTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="resources-form-group">
                <label>Resource URL</label>
                <input
                  type="url"
                  name="url"
                  value={formData.url}
                  onChange={handleInputChange}
                  placeholder="https://example.com/resource"
                />
              </div>

              <div className="resources-form-group resources-form-full">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Write a short description..."
                  rows="3"
                  required
                />
              </div>
            </div>

            <div className="resources-form-actions">
              <button
                type="button"
                className="resources-secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="resources-primary-button">
                <Plus size={17} />
                Save Resource
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="resources-library">
        <div className="resources-section-heading">
          <div>
            <h2>Resource Library</h2>
            <p>Browse available learning materials.</p>
          </div>
          <span className="resources-result-count">
            {filteredResources.length} resources
          </span>
        </div>

        <div className="resources-filters">
          <div className="resources-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search resources..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(event) => setSubjectFilter(event.target.value)}
            aria-label="Filter by subject"
          >
            <option value="All">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            aria-label="Filter by resource type"
          >
            <option value="All">All Types</option>
            {resourceTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {filteredResources.length === 0 ? (
          <div className="resources-empty">
            <FolderOpen size={38} />
            <h3>No resources found</h3>
            <p>Try another search or change your filters.</p>
          </div>
        ) : (
          <div className="resources-grid">
            {filteredResources.map((resource) => (
              <article className="resources-card" key={resource.id}>
                <div className="resources-card-top">
                  <div className="resources-file-icon">
                    {getResourceIcon(resource.type)}
                  </div>
                  <button
                    className="resources-delete-button"
                    onClick={() => handleDelete(resource.id)}
                    title="Delete resource"
                    aria-label={`Delete ${resource.title}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <span className="resources-type-tag">{resource.type}</span>
                <h3>{resource.title}</h3>
                <p className="resources-card-description">
                  {resource.description}
                </p>

                <div className="resources-card-meta">
                  <span>{resource.subject}</span>
                  <span>{resource.addedOn}</span>
                </div>

                <div className="resources-card-actions">
                  <button
                    className="resources-view-button"
                    onClick={() => setSelectedResource(resource)}
                  >
                    <Eye size={16} />
                    Details
                  </button>

                  {resource.url ? (
                    <button
                      className="resources-open-button"
                      onClick={() =>
                        window.open(
                          resource.url,
                          "_blank",
                          "noopener,noreferrer"
                        )
                      }
                    >
                      <ExternalLink size={16} />
                      Open
                    </button>
                  ) : (
                    <span className="resources-link-unavailable">
                      No link
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ResourceModal
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
      />
    </div>
  );
}
