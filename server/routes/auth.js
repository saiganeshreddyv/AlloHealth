const express = require("express");
const router = express.Router();
const db = require("../db");

router.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ? AND password = ?",
    [username, password],
    (err, results) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
      }
      if (results.length > 0) {
        res.json({ success: true });
      } else {
        res.json({ success: false, message: "Invalid credentials" });
      }
    }
  );
});
router.post("/create-user", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password are required" });
  }

  db.query(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, password],
    (err, result) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ success: false, message: "Error creating user" });
      }
      res.json({ success: true, message: "User created successfully" });
    }
  );
});
router.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ? AND password = ?",
    [username, password],
    (err, results) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ success: false, message: "Server error" });
      }
      if (results.length > 0) {
        res.json({ success: true });
      } else {
        res.json({ success: false, message: "Invalid credentials" });
      }
    }
  );
});
router.post("/create-user", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password are required" });
  }

  db.query(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, password],
    (err, result) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ success: false, message: "Error creating user" });
      }
      res.json({ success: true, message: "User created successfully" });
    }
  );
});


router.get("/users", (req, res) => {
  db.query("SELECT id, username FROM users", (err, results) => {
    if (err) {
      console.error("DB error:", err);
      return res.status(500).json({
        success: false,
        message: "Error fetching users"
      });
    }
    res.json({
      success: true,
      users: results
    });
  });
});




router.post("/patients", (req, res) => {
  const { name, arrival, wait_time, status, priority } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Name is required" });
  }

  db.query(
    `INSERT INTO patients (name, arrival, wait_time, status, priority) 
     VALUES (?, ?, ?, ?, ?)`,
    [
      name,
      arrival || null, 
      wait_time || 0,  
      status || "Waiting",
      priority || "Normal"
    ],
    (err, result) => {
      if (err) {
        console.error("DB insert error:", err);
        return res.status(500).json({ error: "Failed to add patient" });
      }
      res.json({
        id: result.insertId,
        name,
        arrival,
        wait_time,
        status,
        priority
      });
    }
  );
});

router.get("/patients", (req, res) => {
  db.query(
    `SELECT * FROM patients
     ORDER BY priority='Urgent' DESC, arrival ASC`,
    (err, results) => {
      if (err) {
        console.error("DB fetch error:", err);
        return res.status(500).json({ error: "Failed to fetch patients" });
      }
      res.json(results);
    }
  );
});

router.get("/patients-queue", (req, res) => {
  db.query(
    `SELECT id, name, status, priority, arrival
     FROM patients
     ORDER BY 
       CASE WHEN priority = 'Urgent' THEN 0 ELSE 1 END,
       arrival ASC`,
    (err, results) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ success: false, message: "Error fetching patients" });
      }
      res.json(results);
    }
  );
});


router.patch("/patients/:id/status", (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  db.query(
    `UPDATE patients SET status = ? WHERE id = ?`,
    [status, id],
    (err) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ error: "Failed to update status" });
      }
      res.json({ id, status });
    }
  );
});
router.post("/appointments", (req, res) => {
  const { patient_name, doctor_name, appointment_datetime } = req.body;

  if (!patient_name || !doctor_name || !appointment_datetime) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  db.query(
    `INSERT INTO appointments (patient_name, doctor_name, appointment_datetime) 
     VALUES (?, ?, ?)`,
    [patient_name, doctor_name, appointment_datetime],
    (err, result) => {
      if (err) {
        console.error("DB insert error:", err);
        return res.status(500).json({ success: false, message: "Error creating appointment" });
      }
      res.json({
        success: true,
        id: result.insertId,
        patient_name,
        doctor_name,
        appointment_datetime,
        status: "Booked"
      });
    }
  );
});

router.get("/appointments", (req, res) => {
  db.query(
    `SELECT * FROM appointments ORDER BY appointment_datetime ASC`,
    (err, results) => {
      if (err) {
        console.error("DB fetch error:", err);
        return res.status(500).json({ success: false, message: "Failed to fetch appointments" });
      }
      res.json(results);
    }
  );
});

router.patch("/appointments/:id/status", (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  db.query(
    `UPDATE appointments SET status = ? WHERE id = ?`,
    [status, id],
    (err) => {
      if (err) {
        console.error("DB update error:", err);
        return res.status(500).json({ success: false, message: "Failed to update status" });
      }
      res.json({ success: true, id, status });
    }
  );
});

router.patch("/appointments/:id/reschedule", (req, res) => {
  const { appointment_datetime } = req.body;
  const { id } = req.params;

  db.query(
    `UPDATE appointments SET appointment_datetime = ? WHERE id = ?`,
    [appointment_datetime, id],
    (err) => {
      if (err) {
        console.error("DB reschedule error:", err);
        return res.status(500).json({ success: false, message: "Failed to reschedule" });
      }
      res.json({ success: true, id, appointment_datetime });
    }
  );
});

router.delete("/appointments/:id", (req, res) => {
  const { id } = req.params;

  db.query(`DELETE FROM appointments WHERE id = ?`, [id], (err) => {
    if (err) {
      console.error("DB delete error:", err);
      return res.status(500).json({ success: false, message: "Failed to delete" });
    }
    res.json({ success: true, message: "Appointment deleted" });
  });
});

router.post("/create-doctor", (req, res) => {
  const { name, specialization, status, next_available } = req.body;

  if (!name || !specialization) {
    return res.status(400).json({ success: false, message: "Name and specialization are required" });
  }

  db.query(
    "INSERT INTO doctors (name, specialization, status, next_available) VALUES (?, ?, ?, ?)",
    [name, specialization, status || "Available", next_available || "Now"],
    (err, result) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ success: false, message: "Error adding doctor" });
      }
      res.json({ success: true, message: "Doctor added successfully" });
    }
  );
});
router.get("/doctors", (req, res) => {
  db.query("SELECT * FROM doctors", (err, results) => {
    if (err) {
      console.error("DB error:", err);
      return res.status(500).json({
        success: false,
        message: "Error fetching doctors"
      });
    }
    res.json({
      success: true,
      doctors: results
    });
  });
});


module.exports = router;
