const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "root",
  database: "hospital_db",
});

db.connect((err) => {
  if (err) {
    console.error("failed:", err);
    return;
  }
  console.log("Connected ");
});

module.exports = db;
