import React, { useState } from 'react';
import axios from 'axios';
import { FaUserShield } from 'react-icons/fa';
import * as XLSX from 'xlsx';

function ComplianceChecker() {
  const [scheduleFile, setScheduleFile] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generatedSchedule, setGeneratedSchedule] = useState([]);
  const [genLoading, setGenLoading] = useState(false);

  const generateSchedule = async () => {
    setGenLoading(true);
    setGeneratedSchedule([]);
    try {
      const res = await axios.post('/generate-schedule');
      if (res.data.schedule) {
        setGeneratedSchedule(res.data.schedule);
      } else if (res.data.error) {
        alert('Error: ' + res.data.error);
      }
    } catch (e) {
      alert('Failed to generate schedule.');
    }
    setGenLoading(false);
  };

  const uploadSchedule = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScheduleFile(file);
    const formData = new FormData();
    formData.append('file', file);
    setLoading(true);
    try {
      const res = await axios.post('/upload-schedule', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSchedule(res.data.schedule || []);
      setResult(null);
    } catch (err) {
      alert('Failed to upload schedule: ' + (err.response?.data?.error || err.message));
    }
    setLoading(false);
  };

  const validate = async () => {
    setLoading(true);
    const res = await axios.post('/validate', { schedule });
    setResult(res.data);
    setLoading(false);
  };


  // Download helpers
  const downloadJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(generatedSchedule, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = 'schedule.json';
    a.click();
  };

  const downloadCSV = () => {
    if (!generatedSchedule.length) return;
    const header = Object.keys(generatedSchedule[0]);
    const csvRows = [header.join(',')];
    generatedSchedule.forEach(row => {
      csvRows.push(header.map(h => JSON.stringify(row[h] ?? '')).join(','));
    });
    const csvStr = csvRows.join('\n');
    const blob = new Blob([csvStr], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'schedule.csv';
    a.click();
  };

  const downloadXLSX = () => {
    const ws = XLSX.utils.json_to_sheet(generatedSchedule);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Schedule');
    XLSX.writeFile(wb, 'schedule.xlsx');
  };

  return (
  <div className="bg-white rounded-2xl shadow-xl p-14 w-full max-w-3xl text-center mx-auto mt-10">
      <h1 className="text-blue-800 text-2xl font-bold mb-6 flex items-center justify-center gap-2">
        <FaUserShield className="inline-block text-xl" /> Compliance & Policy Checker
      </h1>
      <label className="font-medium text-gray-700 block mb-4">
        Upload Schedule (xlsx/csv/json):
        <input
          type="file"
          accept=".xlsx,.csv,.json"
          className="block mx-auto mt-4 mb-2 border border-gray-300 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
          onChange={uploadSchedule}
          disabled={loading}
        />
      </label>
      <button
        onClick={validate}
        disabled={!schedule.length || loading}
        className={`bg-gradient-to-r from-teal-400 to-blue-500 text-white rounded-lg px-8 py-3 text-lg font-semibold shadow-md mt-2 mb-6 transition ${(!schedule.length || loading) ? 'opacity-60 cursor-not-allowed' : 'hover:scale-105'}`}
      >
        {loading ? 'Validating...' : 'Validate Schedule'}
      </button>
      <div className="min-h-[60px]">
        {result && result.raw_gemini_text && (
          <div className="mb-4 text-left">
            <pre className="bg-gray-100 rounded p-3 text-base text-gray-800 whitespace-pre-wrap">{result.raw_gemini_text}</pre>
          </div>
        )}
        {/* fallback: show JSON if raw_gemini_text is not present */}
        {result && !result.raw_gemini_text && (
          <div className="mb-4 text-left">
            <pre className="bg-gray-100 rounded p-3 text-base text-gray-800 whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
      </div>
      <button
        onClick={generateSchedule}
        disabled={genLoading}
        className={`bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg px-8 py-3 text-lg font-semibold shadow-md mt-4 mb-4 transition ${genLoading ? 'opacity-60 cursor-not-allowed' : 'hover:scale-105'}`}
      >
        {genLoading ? 'Generating...' : 'Generate Compliant Schedule'}
      </button>

      {generatedSchedule.length > 0 && (
        <div className="mt-8">
          <h3 className="text-blue-800 font-semibold mb-2">Generated Compliant Schedule</h3>
          <div className="max-h-72 overflow-y-auto w-full">
            <table className="w-full border-collapse text-sm table-fixed">
              <thead>
                <tr className="bg-blue-100">
                  <th className="py-2 px-4 border">Name</th>
                  <th className="py-2 px-4 border">Gender</th>
                  <th className="py-2 px-4 border">Salary</th>
                  <th className="py-2 px-4 border">Day</th>
                  <th className="py-2 px-4 border">Shift Start</th>
                  <th className="py-2 px-4 border">Shift End</th>
                </tr>
              </thead>
              <tbody>
                {generatedSchedule.map((row, i) => (
                  <tr key={i} className="hover:bg-blue-50">
                    <td className="py-2 px-4 border">{row.name}</td>
                    <td className="py-2 px-4 border">{row.gender}</td>
                    <td className="py-2 px-4 border">{row.salary}</td>
                    <td className="py-2 px-4 border">{row.day}</td>
                    <td className="py-2 px-4 border">{row.shift_start_time}</td>
                    <td className="py-2 px-4 border">{row.shift_end_time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Download buttons */}
          <div className="flex flex-wrap gap-4 justify-center mt-6">
            <button onClick={downloadXLSX} className="bg-blue-700 text-white px-5 py-2 rounded-lg font-semibold shadow hover:bg-blue-900 transition">Download XLSX</button>
            <button onClick={downloadCSV} className="bg-teal-500 text-white px-5 py-2 rounded-lg font-semibold shadow hover:bg-teal-700 transition">Download CSV</button>
            <button onClick={downloadJSON} className="bg-gray-600 text-white px-5 py-2 rounded-lg font-semibold shadow hover:bg-gray-800 transition">Download JSON</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ComplianceChecker;
