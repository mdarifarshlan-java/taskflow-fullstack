import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:8080/api/tasks";

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "TODO",
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchTasks = async (statusFilter = filter) => {
    setLoading(true);
    setError("");
    try {
      const url =
          statusFilter === "ALL" ? API_URL : `${API_URL}?status=${statusFilter}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load tasks");
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(filter);
  }, [filter]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }

    const isEditing = editingId !== null;
    const url = isEditing ? `${API_URL}/${editingId}` : API_URL;
    const method = isEditing ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const msg =
            errData.error ||
            (errData.errors
                ? Object.values(errData.errors).join(", ")
                : "Something went wrong");
        throw new Error(msg);
      }

      setForm(EMPTY_FORM);
      setEditingId(null);
      fetchTasks(filter);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (task) => {
    setEditingId(task.id);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
    });
    setError("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete task");
      fetchTasks(filter);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
      <div className="container">
        <header className="header">
          <h1>TaskFlow</h1>
          <p>Spring Boot + Spring Data JPA + PostgreSQL + React</p>
        </header>

        <form className="card form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Task" : "Add New Task"}</h2>

          {error && <div className="error-box">{error}</div>}

          <input
              type="text"
              name="title"
              placeholder="Task title (required)"
              value={form.title}
              onChange={handleChange}
              maxLength={120}
          />

          <textarea
              name="description"
              placeholder="Description (optional)"
              value={form.description}
              onChange={handleChange}
              maxLength={500}
              rows={3}
          />

          <div className="form-row">
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="TODO">TODO</option>
              <option value="IN_PROGRESS">IN PROGRESS</option>
              <option value="DONE">DONE</option>
            </select>

            <div className="actions">
              {editingId && (
                  <button
                      type="button"
                      className="btn secondary"
                      onClick={handleCancelEdit}
                  >
                    Cancel
                  </button>
              )}
              <button type="submit" className="btn primary">
                {editingId ? "Update Task" : "Add Task"}
              </button>
            </div>
          </div>
        </form>

        <div className="filter-bar">
          <span>Filter:</span>
          {["ALL", "TODO", "IN_PROGRESS", "DONE"].map((status) => (
              <button
                  key={status}
                  className={`chip ${filter === status ? "active" : ""}`}
                  onClick={() => setFilter(status)}
              >
                {status.replace("_", " ")}
              </button>
          ))}
        </div>

        {loading ? (
            <p className="empty">Loading tasks...</p>
        ) : tasks.length === 0 ? (
            <p className="empty">No tasks found. Add one above!</p>
        ) : (
            <div className="task-list">
              {tasks.map((task) => (
                  <div className="card task-item" key={task.id}>
                    <div>
                      <div className="task-header">
                        <h3>{task.title}</h3>
                        <span className={`badge ${task.status.toLowerCase()}`}>
                    {task.status.replace("_", " ")}
                  </span>
                      </div>
                      {task.description && (
                          <p className="task-desc">{task.description}</p>
                      )}
                    </div>
                    <div className="actions">
                      <button
                          className="btn secondary"
                          onClick={() => handleEdit(task)}
                      >
                        Edit
                      </button>
                      <button
                          className="btn danger"
                          onClick={() => handleDelete(task.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
              ))}
            </div>
        )}
      </div>
  );
}