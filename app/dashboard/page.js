"use client";

import React, { useState } from "react";
import Image from "next/image";
import AppointmentManagement from "../components/AppointmentManagement";
import QueueManagement from "../components/QueueManagement";
import "../styles/Dashboard.css";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("appointments");
  const [appointments, setAppointments] = useState([]);
  const [queue, setQueue] = useState([]);

  return (
    <div className="dashboard">
      <header className="header">
        <div className="logo-section">
          <Image
            src="/icons/stethoscope.jpg"
            alt="Clinic Logo"
            width={42}
            height={42}
          />
          <h1>Clinic Front Desk</h1>
        </div>
        <button
          className="logout-btn"
          onClick={() => (window.location.href = "/")}
        >
          Log out
        </button>
      </header>

      <div className="section">
        <h1 className="head">Front Desk Dashboard</h1>
        <div className="tabs">
          <button
            className={activeTab === "queue" ? "active" : ""}
            onClick={() => setActiveTab("queue")}
          >
            Queue Management
          </button>
          <button
            className={activeTab === "appointments" ? "active" : ""}
            onClick={() => setActiveTab("appointments")}
          >
            Appointment Management
          </button>
        </div>
        <div className="tab-content">
          {activeTab === "queue" && (
            <QueueManagement queue={queue} setQueue={setQueue} />
          )}
          {activeTab === "appointments" && (
            <AppointmentManagement
              appointments={appointments}
              setAppointments={setAppointments}
            />
          )}
        </div>
      </div>
    </div>
  );
}
