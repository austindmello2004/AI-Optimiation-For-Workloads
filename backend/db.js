// SQLite setup and Employee model for backend
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./employees.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    gender TEXT NOT NULL,
    salary REAL NOT NULL,
    role TEXT,
    shift_preference TEXT
  )`);
});

module.exports = db;