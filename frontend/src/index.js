
import React from 'react';
import './index.css';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import EmployeeDashboard from './EmployeeDashboard';

const root = createRoot(document.getElementById('root'));
root.render(
  <App />
);
