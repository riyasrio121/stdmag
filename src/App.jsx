import { useState } from "react";
import "./App.css";

const STORAGE_KEY = "students";

function loadStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStudents(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function App() {
  const [students, setStudents] = useState(loadStudents);
  const [name, setName] = useState("");
  const [regno, setRegno] = useState("");
  const [dept, setDept] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  function resetForm() {
    setName("");
    setRegno("");
    setDept("");
    setEditingId(null);
    setError("");
  }

  function handleSubmit(e) {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedRegno = regno.trim();
    const trimmedDept = dept.trim();

    if (!trimmedName || !trimmedRegno || !trimmedDept) {
      setError("Please fill in Name, Register Number, and Department.");
      return;
    }

    const duplicate = students.some(
      (s) =>
        s.regno.toLowerCase() === trimmedRegno.toLowerCase() &&
        s.id !== editingId
    );
    if (duplicate) {
      setError(`Register Number "${trimmedRegno}" already exists.`);
      return;
    }

    const updated =
      editingId !== null
        ? students.map((s) =>
            s.id === editingId
              ? { ...s, name: trimmedName, regno: trimmedRegno, dept: trimmedDept }
              : s
          )
        : [
            ...students,
            {
              id: Date.now(),
              name: trimmedName,
              regno: trimmedRegno,
              dept: trimmedDept,
            },
          ];

    setStudents(updated);
    saveStudents(updated);
    resetForm();
  }

  function startEdit(student) {
    setEditingId(student.id);
    setName(student.name);
    setRegno(student.regno);
    setDept(student.dept);
    setError("");
  }

  function deleteStudent(id) {
    const updated = students.filter((student) => student.id !== id);
    setStudents(updated);
    saveStudents(updated);
    if (editingId === id) {
      resetForm();
    }
  }

  const query = search.trim().toLowerCase();
  const filteredStudents = query
    ? students.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.regno.toLowerCase().includes(query) ||
          s.dept.toLowerCase().includes(query)
      )
    : students;

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <h1>Student Management System</h1>
          <p className="subtitle">
            Add, search, update, and manage student records
          </p>
        </header>

        <form className="student-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <input
              type="text"
              placeholder="Enter Student Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              type="text"
              placeholder="Enter Register Number"
              value={regno}
              onChange={(e) => setRegno(e.target.value)}
            />
            <input
              type="text"
              placeholder="Enter Department"
              value={dept}
              onChange={(e) => setDept(e.target.value)}
            />
          </div>

          {error && <p className="error-msg">{error}</p>}

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              {editingId !== null ? "Update Student" : "Add Student"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                className="btn-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="list-header">
          <div className="list-title">
            <h2>Student List</h2>
            <span className="badge">{students.length}</span>
          </div>
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, reg no, or dept..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Register No</th>
                <th>Department</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-state">
                    {students.length === 0
                      ? "No students added yet. Add a student above."
                      : "No matching students found."}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => (
                  <tr key={student.id}>
                    <td>{index + 1}</td>
                    <td>{student.name}</td>
                    <td>{student.regno}</td>
                    <td>{student.dept}</td>
                    <td className="action-cell">
                      <button
                        type="button"
                        className="btn-edit"
                        onClick={() => startEdit(student)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => deleteStudent(student.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;
