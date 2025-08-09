"use client";

import { useState, useEffect } from "react";
import "../styles/AppointmentManagement.css";

export default function AppointmentManagement() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]); 
  const [name, setName] = useState("");
  const [doctor, setDoctor] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showReschedule, setShowReschedule] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [newDateTime, setNewDateTime] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/appointments")
      .then((res) => res.json())
      .then((data) => setAppointments(data))
      .catch((err) => console.error("Fetch error:", err));
  }, []);

 useEffect(() => {
  fetch("http://localhost:5000/api/doctors")
    .then((res) => res.json())
    .then((data) => {
      const doctorArray = Array.isArray(data) ? data : data.doctors || [];
      const availableDoctors = doctorArray.filter(
        (doc) => doc.status && doc.status.toLowerCase() === "available"
      );
      setDoctors(availableDoctors);
    })
    .catch((err) => console.error("Doctor fetch error:", err));
}, []);


  const handleAdd = () => {
    if (!name || !doctor || !dateTime) {
      alert("Please fill all fields.");
      return;
    }

    fetch("http://localhost:5000/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patient_name: name,
        doctor_name: doctor,
        appointment_datetime: dateTime,
      }),
    })
      .then((res) => res.json())
      .then((newApt) => {
        if (newApt.success) {
          setAppointments([...appointments, newApt]);
          setName("");
          setDoctor("");
          setDateTime("");
          setShowModal(false);
        }
      })
      .catch((err) => console.error("Add appointment error:", err));
  };

  const handleAction = (id, action) => {
    if (action === "Cancel") {
      fetch(`http://localhost:5000/api/appointments/${id}`, {
        method: "DELETE",
      })
        .then((res) => res.json())
        .then(() => {
          setAppointments(appointments.filter((apt) => apt.id !== id));
        });
    } else if (action === "Reschedule") {
      const apt = appointments.find((a) => a.id === id);
      setSelectedId(id);
      setNewDateTime(apt.appointment_datetime.replace("Z", ""));
      setShowReschedule(true);
    }
  };

  const handleReschedule = () => {
    if (!newDateTime) {
      alert("Please select a date and time.");
      return;
    }

    fetch(`http://localhost:5000/api/appointments/${selectedId}/reschedule`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointment_datetime: newDateTime }),
    })
      .then((res) => res.json())
      .then(() => {
        setAppointments(
          appointments.map((apt) =>
            apt.id === selectedId
              ? { ...apt, appointment_datetime: newDateTime }
              : apt
          )
        );
        setShowReschedule(false);
      });
  };

  return (
    <div className="appointment-page">
      <div className="header">
        <h2>Appointment Management</h2>
        <button className="add-btn" onClick={() => setShowModal(true)}>
          Schedule Appointment
        </button>
      </div>

      {appointments.length === 0 ? (
        <p>No appointments scheduled.</p>
      ) : (
        appointments.map((apt) => (
          <div key={apt.id} className="appointment-card">
            <div>
              <strong>{apt.patient_name}</strong>
              <p>{apt.doctor_name}</p>
              <p>{new Date(apt.appointment_datetime).toLocaleString()}</p>
            </div>
            <div className="actions">
              <span className="status">{apt.status}</span>
              <select
                className="dropdown"
                onChange={(e) => handleAction(apt.id, e.target.value)}
                defaultValue=""
              >
                <option value="" disabled>
                  Actions
                </option>
                <option value="Cancel">Cancel</option>
                <option value="Reschedule">Reschedule</option>
              </select>
            </div>
          </div>
        ))
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Schedule New Appointment</h3>
            <input
              placeholder="Patient Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <select
              value={doctor}
              onChange={(e) => setDoctor(e.target.value)}
            >
              <option value="">Select Available Doctor</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.name}>
                  {doc.name}
                </option>
              ))}
            </select>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
            />
            <div className="modal-actions">
              <button onClick={handleAdd}>Add</button>
              <button
                className="cancel"
                onClick={() => setShowModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {showReschedule && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Reschedule Appointment</h3>
            <input
              type="datetime-local"
              value={newDateTime}
              onChange={(e) => setNewDateTime(e.target.value)}
            />
            <div className="modal-actions">
              <button onClick={handleReschedule}>Save</button>
              <button
                className="cancel"
                onClick={() => setShowReschedule(false)}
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
