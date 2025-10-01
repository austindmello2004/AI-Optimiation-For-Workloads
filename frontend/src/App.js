import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './Home';
import EmployeeDashboard from './EmployeeDashboard';
import ComplianceChecker from './ComplianceChecker';

function Navbar() {
  return (
    <nav className="w-full bg-blue-800 py-4 mb-8 shadow-lg">
      <div className="max-w-4xl mx-auto flex justify-center gap-16">
        <a href="/" className="flex items-center gap-2 text-white no-underline font-semibold text-lg hover:text-blue-300 transition">
          Home
        </a>
        <a href="/compliance" className="flex items-center gap-2 text-white no-underline font-semibold text-lg hover:text-blue-300 transition">
          Compliance Checker
        </a>
        <a href="/employees" className="flex items-center gap-2 text-white no-underline font-semibold text-lg hover:text-blue-300 transition">
          Employee Information
        </a>
      </div>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/employees" element={<EmployeeDashboard />} />
        <Route path="/compliance" element={<ComplianceChecker />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
