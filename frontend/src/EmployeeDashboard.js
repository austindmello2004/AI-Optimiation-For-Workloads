import React, { useState, useEffect } from 'react';
import { FaUserShield, FaUsers, FaEdit, FaUserPlus, FaTrash } from 'react-icons/fa';

function EmployeeDashboard() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ name: '', gender: '', salary: '', role: '', shift_preference: '' });
  const [editingId, setEditingId] = useState(null);
  const shiftTimings = [
    "", "09:00-17:00", "10:00-18:00", "12:00-20:00", "14:00-22:00"
  ];

  useEffect(() => {
    // Fetch employees from backend
    async function fetchEmployees() {
      try {
        const res = await fetch('/employees');
        const data = await res.json();
        setEmployees(data);
      } catch (err) {
        console.error('Failed to fetch employees:', err);
      }
    }
    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Update employee
        await fetch(`/employees/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
      } else {
        // Add employee
        await fetch('/employees', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form)
        });
      }
      setForm({ name: '', gender: '', salary: '', role: '', shift_preference: '' });
      setEditingId(null);
      // Refresh employee list
      const res = await fetch('/employees');
      setEmployees(await res.json());
    } catch (err) {
      alert('Error saving employee');
    }
  };

  const handleEdit = (emp) => {
    setEditingId(emp.id);
    setForm({ name: emp.name, gender: emp.gender, salary: emp.salary, role: emp.role, shift_preference: emp.shift_preference });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await fetch(`/employees/${id}`, { method: 'DELETE' });
      // Refresh employee list
      const res = await fetch('/employees');
      setEmployees(await res.json());
    } catch (err) {
      alert('Error deleting employee');
    }
  };

  const navigate = (path) => {
    window.location.href = path;
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-200 flex flex-col items-center font-sans">
        {/* Navbar */}
        {/*
  <nav className="w-full bg-blue-800 py-4 mb-8 shadow-lg">
    <div className="max-w-4xl mx-auto flex justify-center gap-16">
      <a href="/" className="flex items-center gap-2 text-white no-underline font-semibold text-lg hover:text-blue-300 transition">
        <FaUserShield className="inline-block text-xl" /> Compliance Checker
      </a>
      <a href="/employees" className="flex items-center gap-2 text-white no-underline font-semibold text-lg hover:text-blue-300 transition">
        <FaUsers className="inline-block text-xl" /> Employee Dashboard
      </a>
    </div>
  </nav>
*/}
  <div className="bg-white rounded-2xl shadow-xl p-14 w-full max-w-3xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-blue-800 text-xl font-bold flex items-center gap-2 justify-center w-full text-center">
              <FaUsers className="inline-block text-xl" /> Employee Management
            </h2>
            {/*<button onClick={() => navigate('/')} className="bg-blue-800 text-white rounded-lg px-4 py-2 font-semibold flex items-center gap-2 hover:bg-blue-600 transition">
              <FaUserShield /> Back to Schedule
            </button>*/}
          </div>
          <form onSubmit={handleSubmit} className="mb-8 flex flex-wrap gap-4 items-center">
            <input name="name" value={form.name} onChange={handleChange} placeholder="Name" required className="border border-gray-300 rounded px-3 py-2 w-32 focus:outline-none focus:ring-2 focus:ring-blue-400" />
            <select name="gender" value={form.gender} onChange={handleChange} required className="border border-gray-300 rounded px-3 py-2 w-28 focus:outline-none focus:ring-2 focus:ring-blue-400">
              <option value="">Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
            <input name="salary" value={form.salary} onChange={handleChange} placeholder="Salary" type="number" required className="border border-gray-300 rounded px-3 py-2 w-24 focus:outline-none focus:ring-2 focus:ring-blue-400" />
            <input name="role" value={form.role} onChange={handleChange} placeholder="Role" className="border border-gray-300 rounded px-3 py-2 w-24 focus:outline-none focus:ring-2 focus:ring-blue-400" />
            <select name="shift_preference" value={form.shift_preference} onChange={handleChange} className="border border-gray-300 rounded px-3 py-2 w-36 focus:outline-none focus:ring-2 focus:ring-blue-400">
              {shiftTimings.map(time => <option key={time} value={time}>{time ? time : 'Shift Pref.'}</option>)}
            </select>
            <button type="submit" className={`bg-teal-400 text-white rounded-lg px-5 py-2 font-semibold flex items-center gap-2 shadow-md transition ${editingId ? 'bg-blue-500' : 'hover:bg-teal-500'}`}>{editingId ? <FaEdit /> : <FaUserPlus />} {editingId ? 'Update' : 'Add'}</button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', gender: '', salary: '', role: '', shift_preference: '' }); }} className="ml-2 bg-gray-200 text-gray-700 rounded-lg px-4 py-2 font-semibold hover:bg-gray-300 transition">Cancel</button>
            )}
          </form>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-blue-100">
                  <th className="py-2 px-2 border">Name</th>
                  <th className="py-2 px-2 border">Gender</th>
                  <th className="py-2 px-2 border">Salary</th>
                  <th className="py-2 px-2 border">Role</th>
                  <th className="py-2 px-2 border">Shift Pref.</th>
                  <th className="py-2 px-2 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id} className="hover:bg-blue-50">
                    <td className="py-2 px-2 border">{emp.name}</td>
                    <td className="py-2 px-2 border">{emp.gender}</td>
                    <td className="py-2 px-2 border">{emp.salary}</td>
                    <td className="py-2 px-2 border">{emp.role}</td>
                    <td className="py-2 px-2 border">{emp.shift_preference}</td>
                    <td className="py-2 px-2 border">
                      <div className="flex gap-2 justify-center items-center">
                        <button onClick={() => handleEdit(emp)} className="bg-blue-500 text-white rounded px-2 py-1 flex items-center gap-1 hover:bg-blue-600 transition"><FaEdit /> Edit</button>
                        <button onClick={() => handleDelete(emp.id)} className="bg-red-500 text-white rounded px-2 py-1 flex items-center gap-1 hover:bg-red-600 transition"><FaTrash /> Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}


export default EmployeeDashboard;
