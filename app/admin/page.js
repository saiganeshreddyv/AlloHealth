"use client";

import React, { useState, useEffect } from "react";
import "../styles/admin.css";

export default function AdminPage() {
  const [newUser, setNewUser] = useState("");
  const [newPass, setNewPass] = useState("");
  const [modalType, setModalType] = useState(null);
  const [users, setUsers] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [showAddDoctorForm, setShowAddDoctorForm] = useState(false);

  const [docName, setDocName] = useState("");
  const [docSpec, setDocSpec] = useState("");
  const [docStatus, setDocStatus] = useState("Available");
  const [docNext, setDocNext] = useState("Now");

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/users");
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setUsers(data.users);
      } else {
        setUsers([]);
      }
    } catch (error) {
      console.error("Error fetching employees:", error);
      setUsers([]);
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/patients-queue");
      const data = await res.json();
      setPatients(data);
    } catch (error) {
      console.error("Error fetching patients:", error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/doctors");
      const data = await res.json();
      if (data.success && Array.isArray(data.doctors)) {
        setDoctors(data.doctors);
      } else {
        setDoctors([]);
      }
    } catch (error) {
      console.error("Error fetching doctors:", error);
      setDoctors([]);
    }
  };
  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/create-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: newUser, password: newPass }),
      });

      const data = await res.json();
      if (data.success) {
        alert("Employee created successfully!");
        setNewUser("");
        setNewPass("");
        fetchUsers();
        setModalType(null);
      } else {
        alert(data.message || "Failed to create user");
      }
    } catch (error) {
      console.error(error);
      alert("Server not reachable");
    }
  };
  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: docName,
          specialization: docSpec,
          status: docStatus,
          next_available: docNext,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert("Doctor added successfully!");
        setDocName("");
        setDocSpec("");
        setDocStatus("Available");
        setDocNext("Now");
        setShowAddDoctorForm(false);
        fetchDoctors();
      } else {
        alert(data.message || "Failed to add doctor");
      }
    } catch (error) {
      console.error(error);
      alert("Server not reachable");
    }
  };

  const handleLogout = () => {
    alert("Logged out successfully!");
    window.location.href = "/";
  };

  return (
    <div className="admin-container">
      <div className="top-bar">
        <h1>Admin Dashboard</h1>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
      <div className="button-group">
        <button onClick={() => setModalType("create")}>Create User</button>
        <button onClick={() => { fetchUsers(); setModalType("users"); }}>View Users</button>
        <button onClick={() => { fetchPatients(); setModalType("queue"); }}>View Queue Patients</button>
        <button onClick={() => { fetchDoctors(); setModalType("doctors"); }}>Manage Doctors</button>
      </div>
      {modalType && (
        <div className="modal-overlay" onClick={() => setModalType(null)}>
          <div className={`modal ${modalType === "queue" ? "large" : ""}`} onClick={(e) => e.stopPropagation()}>
            {modalType === "create" && (
              <>
                <h2>Create Employee Account</h2>
                <form onSubmit={handleCreateUser}>
                  <input type="text" placeholder="Employee ID" value={newUser} onChange={(e) => setNewUser(e.target.value)} required />
                  <input type="password" placeholder="Password" value={newPass} onChange={(e) => setNewPass(e.target.value)} required />
                  <button type="submit">Create</button>
                </form>
              </>
            )}
            {modalType === "users" && (
              <>
                <h2>Registered Employees</h2>
                <table className="queue-table">
                  <thead><tr><th>ID</th><th>Username</th></tr></thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}><td>{user.id}</td><td>{user.username}</td></tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
            {modalType === "queue" && (
              <>
                <h2>Queue Patients</h2>
                <table className="queue-table">
                  <thead><tr><th>ID</th><th>Name</th><th>Status</th><th>Priority</th><th>Arrival</th></tr></thead>
                  <tbody>
                    {patients.map((p) => (
                      <tr key={p.id} className={p.priority === "Urgent" ? "urgent-row" : ""}>
                        <td>{p.id}</td><td>{p.name}</td><td>{p.status}</td><td>{p.priority}</td><td>{p.arrival}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
            {modalType === "doctors" && (
              <>
                <div className="doctor-header">
                  <h2>Available Doctors</h2>
                  <button onClick={() => setShowAddDoctorForm(!showAddDoctorForm)}>
                    {showAddDoctorForm ? "Close" : "Add Doctor"}
                  </button>
                </div>

                <div className="doctors-list">
                  {doctors.map((doc) => (
                    <div key={doc.id} className="doctor-card">
                      <div>
                        <strong>{doc.name}</strong><br />
                        <small>{doc.specialization}</small>
                      </div>
                      <div>
                        <span className={`status ${doc.status.toLowerCase()}`}>{doc.status}</span>
                        <span className="next">Next: {doc.next_available}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {showAddDoctorForm && (
                  <form onSubmit={handleCreateDoctor} className="doctor-form">
                    <input type="text" placeholder="Doctor Name" value={docName} onChange={(e) => setDocName(e.target.value)} required />
                    <input type="text" placeholder="Specialization" value={docSpec} onChange={(e) => setDocSpec(e.target.value)} required />
                    <select value={docStatus} onChange={(e) => setDocStatus(e.target.value)}>
                      <option>Available</option>
                      <option>Busy</option>
                      <option>Off Duty</option>
                    </select>
                    <input type="text" placeholder="Next Available" value={docNext} onChange={(e) => setDocNext(e.target.value)} />
                    <button type="submit">Add Doctor</button>
                  </form>
                )}
              </>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
