// --- Employee DB setup ---
const db = require('./db');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const express = require('express');
const multer = require('multer');
const axios = require('axios');
const xlsx = require('xlsx');
const fs = require('fs');
const FormData = require('form-data');
require('dotenv').config();

const app = express();
const upload = multer({ dest: 'uploads/' });
let cachedRules = [];
let cachedPolicyText = '';

// On startup, extract rules and policy text from fixed policy document
async function loadPolicyRules() {
  const policyPath = 'c:/Users/Austin Dmello/BE Major Project/policy.pdf';
  if (!fs.existsSync(policyPath)) {
    console.error('Policy document not found:', policyPath);
    return;
  }
  const form = new FormData();
  form.append('file', fs.createReadStream(policyPath), 'policy.pdf');
  try {
    const response = await axios.post('http://127.0.0.1:5000/extract_rules', form, {
      headers: form.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    });
    cachedRules = [...(response.data.rules || []), ...(response.data.hardcoded_rules || [])];
    cachedPolicyText = response.data.policy_text || '';
    console.log('Policy rules loaded:', cachedRules.length);
    console.log('Extracted rules:', response.data.rules?.length || 0);
    console.log('Hardcoded rules:', response.data.hardcoded_rules?.length || 0);
  } catch (err) {
    console.error('Failed to load policy rules:', err.message);
  }
}

loadPolicyRules();

// --- ROUTES ---

// Endpoint to upload a policy file and extract rules using the AI service
app.post('/upload-policy', upload.single('file'), async (req, res) => {
  try {
    const filePath = req.file.path;
    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath));
    const response = await axios.post('http://localhost:5000/extract_rules', formData, {
      headers: formData.getHeaders(),
    });
    fs.unlinkSync(filePath);
    // Log extracted rules and policy text to backend console for debugging
    console.log('Extracted Rules:', response.data.rules);
    console.log('Hardcoded Rules:', response.data.hardcoded_rules);
    console.log('Policy Text:', response.data.policy_text);
    res.json(response.data);
  } catch (err) {
    console.error('Error extracting rules:', err.message);
    res.status(500).json({ error: 'Failed to extract rules from policy.' });
  }
});

// Get all rules from AI service
app.get('/get_all_rules', async (req, res) => {
  try {
    const response = await axios.get('http://localhost:5000/get_all_rules');
    res.json(response.data);
  } catch (err) {
    res.json({ hardcoded_rules: cachedRules.filter(r => r.rule_name), extracted_rules: cachedRules.filter(r => r.text) });
  }
});

// Generate a compliant schedule for all employees
app.post('/generate-schedule', express.json(), async (req, res) => {
  try {
    db.all('SELECT * FROM employees', [], async (err, employees) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!employees.length) return res.status(400).json({ error: 'No employees found' });
    
    // Use rules and policy text from cache
    const rules = cachedRules;
    const policyText = cachedPolicyText;
  
    // Compose prompt for Gemini to generate a compliant schedule
    const prompt = `You are a compliance officer and expert scheduler. Given the following employee list, policy document, and rules, generate a weekly shift schedule that is fully compliant.\n\nRequirements:\n- Each employee must be assigned to work exactly 3 days per week (not all days).\n- Only assign shifts on Monday to Friday. Do not assign any shifts on Saturday or Sunday.\n- Use the employee's shift_preference as the shift timing if set, otherwise choose a reasonable slot.\n- No more than 3 employees can be assigned to the same shift timing on the same day. If a shift is full, assign the employee to another available shift.\n- Output the schedule as a JSON array of objects with fields: name, gender, salary, day, shift_start_time, shift_end_time.\n\nPolicy Document:\n${policyText}\n\nRules:\n${JSON.stringify(rules, null, 2)}\n\nEmployees:\n${JSON.stringify(employees, null, 2)}\n\nSchedule:`;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: 'Gemini API key not set in .env' });
      }
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      let schedule = [];
      let aiError = null;
      try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        // Try to parse JSON from LLM response
        const match = text.match(/\[.*\]/s);
        if (match) {
          schedule = JSON.parse(match[0]);
        } else {
          schedule = JSON.parse(text);
        }
      } catch (err) {
        // If Gemini API is overloaded, generate a fallback schedule
        if (err.status === 503) {
          aiError = 'Gemini AI service is overloaded. Showing fallback schedule.';
          // Fallback: assign each employee to 3 random weekdays, max 3 per shift per day
          const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
          const shiftTimes = [
            { start: '09:00', end: '17:00' },
            { start: '10:00', end: '18:00' },
            { start: '11:00', end: '19:00' }
          ];
          // Track assignments per day/shift
          const assignments = {};
          employees.forEach(emp => {
            let assignedDays = [];
            while (assignedDays.length < 3) {
              const day = days[Math.floor(Math.random() * days.length)];
              if (!assignedDays.includes(day)) assignedDays.push(day);
            }
            assignedDays.forEach(day => {
              // Pick a shift
              let shift = shiftTimes[Math.floor(Math.random() * shiftTimes.length)];
              // Enforce max 3 per shift per day
              const key = `${day}_${shift.start}_${shift.end}`;
              if (!assignments[key]) assignments[key] = [];
              if (assignments[key].length < 3) {
                assignments[key].push(emp.name);
                schedule.push({
                  name: emp.name,
                  gender: emp.gender,
                  salary: emp.salary,
                  day,
                  shift_start_time: shift.start,
                  shift_end_time: shift.end
                });
              } else {
                // Find another shift with space
                for (let alt of shiftTimes) {
                  const altKey = `${day}_${alt.start}_${alt.end}`;
                  if (!assignments[altKey]) assignments[altKey] = [];
                  if (assignments[altKey].length < 3) {
                    assignments[altKey].push(emp.name);
                    schedule.push({
                      name: emp.name,
                      gender: emp.gender,
                      salary: emp.salary,
                      day,
                      shift_start_time: alt.start,
                      shift_end_time: alt.end
                    });
                    break;
                  }
                }
              }
            });
          });
        } else {
          return res.status(500).json({ error: err.message });
        }
      }
      if (aiError) {
        res.json({ schedule, warning: aiError });
      } else {
        res.json({ schedule });
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all employees
app.get('/employees', (req, res) => {
  db.all('SELECT * FROM employees', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Update employee by id
app.put('/employees/:id', express.json(), (req, res) => {
  const { name, gender, salary, role, shift_preference } = req.body;
  const id = req.params.id;

  db.run(
    'UPDATE employees SET name = ?, gender = ?, salary = ?, role = ?, shift_preference = ? WHERE id = ?',
    [name, gender, salary, role, shift_preference, id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// Add a new employee
app.post('/employees', express.json(), (req, res) => {
  const { name, gender, salary, role, shift_preference } = req.body;
  db.run(
    'INSERT INTO employees (name, gender, salary, role, shift_preference) VALUES (?, ?, ?, ?, ?)',
    [name, gender, salary, role, shift_preference],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});

// Delete an employee
app.delete('/employees/:id', (req, res) => {
  db.run('DELETE FROM employees WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

// Upload schedule (XLSX/CSV/JSON)
app.post('/upload-schedule', upload.single('file'), (req, res) => {
  const filePath = req.file.path;
  const ext = req.file.originalname.split('.').pop().toLowerCase();
  let schedule = [];
  try {
    if (ext === 'xlsx' || ext === 'csv') {
      const wb = xlsx.readFile(filePath);
      const ws = wb.Sheets[wb.SheetNames[0]];
      schedule = xlsx.utils.sheet_to_json(ws);
    } else if (ext === 'json') {
      schedule = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
    fs.unlinkSync(filePath);
    res.json({ schedule });
  } catch (err) {
    fs.unlinkSync(filePath);
    res.status(500).json({ error: err.message });
  }
});

// Gemini LLM-based validation
app.post('/validate', express.json({ limit: '10mb' }), async (req, res) => {
  try {
    const { schedule } = req.body;
    
    // Get ALL rules (extracted + hardcoded) from AI service
    let allRules = cachedRules;
    try {
      const aiServiceResponse = await axios.get('http://localhost:5000/get_all_rules');
      allRules = [
        ...(aiServiceResponse.data.hardcoded_rules || []),
        ...(aiServiceResponse.data.extracted_rules || [])
      ];
      console.log('✅ Using rules from AI service:');
      console.log('  - Hardcoded rules:', aiServiceResponse.data.hardcoded_rules?.length || 0);
      console.log('  - Extracted rules:', aiServiceResponse.data.extracted_rules?.length || 0);
      console.log('Using rules from AI service:', allRules.length);
    } catch (err) {
      console.log('AI service unavailable, using cached rules:', allRules.length);
    }

    const policyText = cachedPolicyText;

    // Helper to convert structured rules to readable sentences
    function ruleToSentence(rule) {
      if (rule.violation_message) return rule.violation_message;
      if (rule.text) return rule.text;
      if (rule.rule_name && rule.value !== undefined) {
        if (rule.operator === 'less_than_or_equal_to') {
          return `${rule.rule_name}: ${rule.target_field} must be less than or equal to ${rule.value}.`;
        }
        if (rule.operator === 'greater_than_or_equal_to') {
          return `${rule.rule_name}: ${rule.target_field} must be greater than or equal to ${rule.value}.`;
        }
        if (rule.operator === 'equal_to') {
          return `${rule.rule_name}: ${rule.target_field} must be equal to ${rule.value}.`;
        }
        if (rule.operator === 'not_in_time_range' && Array.isArray(rule.value)) {
          return `${rule.rule_name}: ${rule.target_field} must not be in time range ${rule.value.join(' to ')}.`;
        }
        if (rule.operator === 'not_during_period') {
          return `${rule.rule_name}: ${rule.target_field} must not be during the ${rule.value}-week period.`;
        }
      }
      if (typeof rule === 'string') return rule;
      return JSON.stringify(rule);
    }

    // Remove handover rule unless present in schedule
    const hasHandover = Array.isArray(schedule) && schedule.some(row => row.handover_duration !== undefined);
    const filteredRules = allRules.filter(rule => {
      if (rule.rule_name && rule.rule_name.toLowerCase().includes('handover')) {
        return hasHandover;
      }
      return true;
    });
    
    const readableRules = filteredRules.map(ruleToSentence).filter(Boolean);
    
    console.log('--- All Rules sent to Gemini ---');
    console.log('Total rules count:', allRules.length);
    allRules.forEach((rule, i) => {
      if (rule.text) {
        console.log(`${i+1}. [EXTRACTED] ${rule.text}`);
      } else if (rule.violation_message) {
        console.log(`${i+1}. [HARDCODED] ${rule.violation_message}`);
      } else {
        console.log(`${i+1}. [OTHER] ${JSON.stringify(rule)}`);
      }
    });
    console.log('----------------------------------------------------');
    
    if (!process.env.GEMINI_API_KEY) {
      console.error('Gemini API key not set in .env');
      return res.status(500).json({ error: 'Gemini API key not set in .env' });
    }
    
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    
    // Build a summary table for all employees
    const employeeSummary = Array.isArray(schedule)
      ? schedule.map(row => {
          let duration = null;
          let durationCheck = 'N/A';
          let timeCheck = '';
          if (row.shift_start_time && row.shift_end_time) {
            const [sh, sm] = row.shift_start_time.split(':').map(Number);
            const [eh, em] = row.shift_end_time.split(':').map(Number);
            duration = ((eh * 60 + em) - (sh * 60 + sm)) / 60;
            if (duration === 9) {
              durationCheck = 'Compliant (exactly 9 hours)';
            } else if (duration > 9) {
              durationCheck = 'Violation (greater than 9 hours)';
            } else {
              durationCheck = 'Compliant';
            }
            // Female shift_end_time rule
            if (row.gender && row.gender.toLowerCase() === 'female') {
              const [endH, endM] = row.shift_end_time.split(':').map(Number);
              if (endH > 21 || (endH === 21 && endM > 0)) {
                timeCheck = 'Violation (shift_end_time after 21:00)';
              } else {
                timeCheck = 'Compliant (shift_end_time 21:00 or earlier)';
              }
            }
          }
          return `- ${row.name} (${row.gender}): shift_start_time ${row.shift_start_time}, shift_end_time ${row.shift_end_time}, shift duration ${duration !== null ? duration + ' hours' : 'N/A'} => Duration: ${durationCheck}${timeCheck ? ', Female time: ' + timeCheck : ''}`;
        })
      : [];

    const prompt = `You are a compliance officer. Given the employee schedule, policy document, and rules, determine if the schedule is compliant.\n\nRules:\n- Only flag a violation if shift duration is greater than 9 hours (e.g., 9.5, 10, etc). If shift duration is exactly 9 hours, this is compliant.\n- For female employees, also check: Only flag a violation if shift_end_time is after 21:00. Do NOT flag a violation for shift_end_time of 21:00 or earlier.\n\nFor each employee, check BOTH rules and list violations for either.\n\nChecklist:\n${employeeSummary.length ? employeeSummary.join('\n') : 'None'}\n\nIf all rules are met, respond with \"Approved\". If any rule is broken, respond with \"Rejected\" and list the violations.\n\nPolicy Document:\n${policyText}\n\nRules:\n${readableRules.map((r, i) => `${i+1}. ${r}`).join('\n')}\n\nSchedule:\n${JSON.stringify(schedule, null, 2)}`;
    
    let result, text;
    try {
      result = await model.generateContent(prompt);
      text = result.response.text();
    } catch (err) {
      // Handle Gemini API errors (e.g., 503 Service Unavailable)
      if (err.status === 503) {
        return res.status(200).json({
          status: 'error',
          error: 'AI service is overloaded or unavailable. Validation could not be performed. Please try again later.',
          statusCode: 503
        });
      }
      // Other errors
      return res.status(200).json({
        status: 'error',
        error: 'Validation failed due to a server error: ' + err.message,
        details: err.stack
      });
    }
    
    console.log('Gemini LLM response:', text);
    
    // Parse Gemini's response
    let status = 'Rejected';
    let violations = [];
    if (/approved/i.test(text)) {
      status = 'Approved';
    }
    if (/rejected/i.test(text) || /violation/i.test(text)) {
      status = 'Rejected';
      let lines = text.split('\n').filter(l => l.toLowerCase().includes('violation') || l.startsWith('-'));
      // If no lines found, try to extract all lines after the first line (assuming first line is 'Rejected')
      if (lines.length === 0) {
        const allLines = text.split('\n');
        if (allLines.length > 1) {
          lines = allLines.slice(1); // skip first line
        }
      }
      violations = lines
        .map(l => l
          .replace(/^[-\s]*/, '') // remove leading dash and spaces
          .replace(/\*\*|\*|__/g, '') // remove **, *, __
          .replace(/_/g, '') // remove _
          .replace(/\s{2,}/g, ' ') // collapse multiple spaces
          .replace(/\s*:\s*/g, ': ') // normalize colons
          .trim()
        )
        .filter(l => l.length > 0)
        .map(message => ({ message }));
    }
    
    if (status === 'Approved') {
      res.json({ status: 'Approved', violations: [], raw_gemini_text: text });
    } else {
      res.json({ status: 'Rejected', violations: violations.length ? violations : [{ message: text }], raw_gemini_text: text });
    }
  } catch (err) {
    console.error('Error in /validate:', err);
    res.status(500).json({ error: err.message, details: err.stack });
  }
});

// Robust error logging for debugging
process.on('uncaughtException', function (err) {
  console.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', function (reason, p) {
  console.error('Unhandled Rejection:', reason);
});

app.listen(5000, () => console.log('Backend running on port 5000'));