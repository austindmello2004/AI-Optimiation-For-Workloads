// Script to pre-populate the employees.db with sample employees
const db = require('./db');

const employees = [
  { name: 'Alice', gender: 'Female', salary: 40000, role: 'Cashier', shift_preference: '09:00-17:00' },
  { name: 'Bob', gender: 'Male', salary: 42000, role: 'Security', shift_preference: '10:00-18:00' },
  { name: 'Carol', gender: 'Female', salary: 41000, role: 'Manager', shift_preference: '12:00-20:00' },
  { name: 'David', gender: 'Male', salary: 43000, role: 'Stock', shift_preference: '14:00-22:00' },
  { name: 'Eve', gender: 'Female', salary: 40500, role: 'Sales', shift_preference: '09:00-17:00' },
  { name: 'Frank', gender: 'Male', salary: 41500, role: 'Sales', shift_preference: '10:00-18:00' },
  { name: 'Grace', gender: 'Female', salary: 42000, role: 'Cashier', shift_preference: '12:00-20:00' },
  { name: 'Heidi', gender: 'Female', salary: 40000, role: 'Stock', shift_preference: '14:00-22:00' },
  { name: 'Ivan', gender: 'Male', salary: 44000, role: 'Security', shift_preference: '09:00-17:00' },
  { name: 'Judy', gender: 'Female', salary: 43000, role: 'Manager', shift_preference: '10:00-18:00' },
  { name: 'Mallory', gender: 'Male', salary: 41000, role: 'Sales', shift_preference: '12:00-20:00' },
  { name: 'Niaj', gender: 'Male', salary: 40500, role: 'Stock', shift_preference: '14:00-22:00' },
  { name: 'Olivia', gender: 'Female', salary: 41500, role: 'Cashier', shift_preference: '09:00-17:00' },
  { name: 'Peggy', gender: 'Female', salary: 42000, role: 'Sales', shift_preference: '10:00-18:00' },
  { name: 'Sybil', gender: 'Female', salary: 40000, role: 'Security', shift_preference: '12:00-20:00' },
  { name: 'Trent', gender: 'Male', salary: 43000, role: 'Manager', shift_preference: '14:00-22:00' },
  { name: 'Victor', gender: 'Male', salary: 40500, role: 'Stock', shift_preference: '09:00-17:00' },
  { name: 'Walter', gender: 'Male', salary: 41500, role: 'Sales', shift_preference: '10:00-18:00' },
  { name: 'Xavier', gender: 'Male', salary: 42000, role: 'Security', shift_preference: '12:00-20:00' },
  { name: 'Yvonne', gender: 'Female', salary: 40000, role: 'Cashier', shift_preference: '14:00-22:00' }
];

db.serialize(() => {
  db.run('DELETE FROM employees');
  const stmt = db.prepare('INSERT INTO employees (name, gender, salary, role, shift_preference) VALUES (?, ?, ?, ?, ?)');
  for (const emp of employees) {
    stmt.run(emp.name, emp.gender, emp.salary, emp.role, emp.shift_preference);
  }
  stmt.finalize();
  console.log('Sample employees inserted.');
  db.close();
});
