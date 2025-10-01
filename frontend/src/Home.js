
import React from 'react';
import { FaUserShield, FaUsers, FaRobot, FaCheckCircle, FaChartLine, FaCog, FaClipboardList } from 'react-icons/fa';

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-300 flex flex-col items-center font-sans">
      {/* Hero Section */}
      <div className="w-full max-w-4xl mx-auto mt-16 mb-8 px-6">
        <div className="bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center">
          <h1 className="text-blue-900 text-4xl font-extrabold mb-4 flex items-center gap-3">
            <FaRobot className="text-3xl" /> AI Compliance & Workforce Scheduler
          </h1>
          <p className="text-gray-700 text-xl mb-4 text-center max-w-2xl">
            Welcome to your all-in-one AI-powered solution for employee scheduling and compliance. Our platform leverages advanced rule-based logic and LLM to analyze, validate, and generate optimal shift rosters—ensuring your workforce is always compliant and efficient.
          </p>
          <div className="flex flex-wrap gap-4 justify-center mt-4">
            <a href="/employees" className="bg-blue-800 text-white rounded-xl px-6 py-3 font-semibold flex items-center gap-2 hover:bg-blue-600 transition shadow-md">
              <FaUsers /> Employee Information
            </a>
            <a href="/compliance" className="bg-teal-500 text-white rounded-xl px-6 py-3 font-semibold flex items-center gap-2 hover:bg-teal-600 transition shadow-md">
              <FaUserShield /> Compliance Checker
            </a>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="w-full max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
        {/* Feature Card 1 */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:scale-105 transition-transform">
          <FaCheckCircle className="text-green-500 text-4xl mb-3" />
          <h2 className="text-blue-800 font-bold text-xl mb-2">Automated Compliance Checking</h2>
          <p className="text-gray-700">Instantly analyze employee schedules and flag any policy violations, ensuring regulatory compliance and peace of mind.</p>
        </div>
        {/* Feature Card 2 */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:scale-105 transition-transform">
          <FaChartLine className="text-blue-500 text-4xl mb-3" />
          <h2 className="text-blue-800 font-bold text-xl mb-2">LLM-Powered Schedule Generation</h2>
          <p className="text-gray-700">Leverage LLM to generate fully compliant, optimized shift rosters tailored to your workforce and business needs.</p>
        </div>
        {/* Feature Card 3 */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:scale-105 transition-transform">
          <FaUsers className="text-purple-500 text-4xl mb-3" />
          <h2 className="text-blue-800 font-bold text-xl mb-2">Employee Management Dashboard</h2>
          <p className="text-gray-700">Easily add, edit, and manage employees, set shift preferences, and view workforce data in a modern dashboard.</p>
        </div>
        {/* Feature Card 4 */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:scale-105 transition-transform">
          <FaClipboardList className="text-yellow-500 text-4xl mb-3" />
          <h2 className="text-blue-800 font-bold text-xl mb-2">Shift Preference & Capacity Enforcement</h2>
          <p className="text-gray-700">Support for time-based shift preferences and automatic enforcement of maximum employees per shift for optimal coverage.</p>
        </div>
        {/* Feature Card 5 */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:scale-105 transition-transform">
          <FaCog className="text-gray-500 text-4xl mb-3" />
          <h2 className="text-blue-800 font-bold text-xl mb-2">Modern, Elegant UI</h2>
          <p className="text-gray-700">Enjoy a beautiful, responsive interface and layouts built for a seamless user experience.</p>
        </div>
        {/* Feature Card 6 */}
        <div className="bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:scale-105 transition-transform">
          <FaRobot className="text-teal-500 text-4xl mb-3" />
          <h2 className="text-blue-800 font-bold text-xl mb-2">Extensible AI Features</h2>
          <p className="text-gray-700">Future-ready platform for policy extraction from documents, advanced optimization, and custom AI integrations.</p>
        </div>
      </div>
    </div>
  );
}

export default Home;
