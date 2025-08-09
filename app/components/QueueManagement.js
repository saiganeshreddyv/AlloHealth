
"use client";
import { useState, useEffect } from "react";
import "../styles/QueueManagement.css";

export default function QueueManagement() {
  const [queue, setQueue] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: "",
    arrival: "",
    wait_time: "", 
    status: "Waiting",
    priority: "Normal",
  });
  useEffect(() => {
    fetch("http://localhost:5000/api/patients")
      .then((res) => res.json())
      .then((data) => {
        const sorted = sortPatients(data);
        setQueue(sorted);
      })
      .catch((err) => console.error("Error fetching patients:", err));
  }, []);
  const sortPatients = (patients) => {
    return [...patients].sort((a, b) => {
      if (a.priority === "Urgent" && b.priority !== "Urgent") return -1;
      if (a.priority !== "Urgent" && b.priority === "Urgent") return 1;
      return 0;
    });
  };

  const handleAddPatient = () => {
    if (!newPatient.name) return;

    fetch("http://localhost:5000/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPatient),
    })
      .then((res) => res.json())
      .then((savedPatient) => {
        const updated = sortPatients([...queue, savedPatient]);
        setQueue(updated);
        setNewPatient({
          name: "",
          arrival: "",
          wait_time: "",
          status: "Waiting",
          priority: "Normal",
        });
        setShowModal(false);
      })
      .catch((err) => console.error("Error adding patient:", err));
  };

  const handleChange = (index, field, value) => {
    const patient = queue[index];
    const updatedQueue = [...queue];
    updatedQueue[index] = { ...patient, [field]: value };
    setQueue(sortPatients(updatedQueue));

    if (field === "status" || field === "priority") {
      fetch(`http://localhost:5000/api/patients/${patient.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      }).catch((err) => console.error(`Error updating ${field}:`, err));
    }
  };
  const handleDelete = (index) => {
    setQueue(queue.filter((_, i) => i !== index));
  };

  return (
    <div className="queue-container">
      <div className="queue-header">
        <h2>Queue Management</h2>
        <div className="controls-right">
          <button className="add-btn" onClick={() => setShowModal(true)}>
            Add New Patient to Queue
          </button>
        </div>
      </div>

      {queue.length === 0 && <p className="empty-note">No patients in queue.</p>}

      <div className="queue-list">
        {queue.map((p, i) => (
          <div className="queue-item" key={p.id || i}>
            <div className="left">
              <div className="number">{i + 1}</div>
              <div className="patient-details">
                <div className="patient-name">{p.name || "Unnamed"}</div>
                <div className="patient-status">
                  {p.priority === "Urgent" && (
                    <svg
                      className="icon icon-triangle"
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                      <path d="M12 9v4"></path>
                      <path d="M12 17h.01"></path>
                    </svg>
                  )}
                  <span
                    className={`status-text ${
                      p.status === "Waiting"
                        ? "status-waiting"
                        : p.status === "With Doctor"
                        ? "status-doctor"
                        : ""
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="right">
              <div className="arrival-info">
                <div>
                  Arrival: <span className="time">{p.arrival || "--:--"}</span>
                </div>
                <div>
                  Est. Wait:{" "}
                  <span className="wait">
                    {p.wait_time ?? "--"}{" "}
                    {p.wait_time !== null && p.wait_time !== undefined
                      ? "min"
                      : ""}
                  </span>
                </div>
              </div>

              <select
                className="select-status"
                value={p.status}
                onChange={(e) => handleChange(i, "status", e.target.value)}
              >
                <option>Waiting</option>
                <option>With Doctor</option>
                <option>Completed</option>
              </select>

              <select
                className="select-priority"
                value={p.priority}
                onChange={(e) => handleChange(i, "priority", e.target.value)}
              >
                <option>Normal</option>
                <option>Urgent</option>
              </select>

              <button className="remove-btn" onClick={() => handleDelete(i)}>
                X
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3>Add Patient</h3>
            <input
              type="text"
              placeholder="Patient name"
              value={newPatient.name}
              onChange={(e) =>
                setNewPatient({ ...newPatient, name: e.target.value })
              }
            />
            <input
              type="time"
              value={newPatient.arrival}
              onChange={(e) =>
                setNewPatient({ ...newPatient, arrival: e.target.value })
              }
            />
            <input
              type="number"
              placeholder="Estimated wait (min)"
              value={newPatient.wait_time ?? ""}
              onChange={(e) =>
                setNewPatient({
                  ...newPatient,
                  wait_time: e.target.value !== "" ? Number(e.target.value) : "",
                })
              }
            />
            <div className="modal-row">
              <select
                value={newPatient.status}
                onChange={(e) =>
                  setNewPatient({ ...newPatient, status: e.target.value })
                }
              >
                <option>Waiting</option>
                <option>With Doctor</option>
                <option>Completed</option>
              </select>
              <select
                value={newPatient.priority}
                onChange={(e) =>
                  setNewPatient({ ...newPatient, priority: e.target.value })
                }
              >
                <option>Normal</option>
                <option>Urgent</option>
              </select>
            </div>

            <div className="modal-actions">
              <button className="modal-add" onClick={handleAddPatient}>
                Add
              </button>
              <button
                className="modal-cancel"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
