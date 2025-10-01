# AI-Based Employee Schedule Compliance Checker

A comprehensive web application that uses AI to validate employee schedules against labor laws and company policies. The system combines rule extraction from policy documents with hardcoded compliance rules to ensure schedules meet all regulatory requirements.

## 🚀 Features

- **AI-Powered Validation**: Uses Google Gemini AI to validate schedules against extracted and hardcoded rules
- **Policy Document Processing**: Automatically extracts compliance rules from PDF/DOCX policy documents
- **Schedule Generation**: Generates compliant schedules automatically based on employee data and rules
- **Multi-Format Support**: Upload schedules in XLSX, CSV, or JSON formats
- **Employee Management**: Full CRUD operations for employee data
- **Download Options**: Export generated schedules in multiple formats
- **Real-time Validation**: Instant feedback on schedule compliance with detailed violation reports

## 🏗️ Architecture

- **Frontend**: React.js with Tailwind CSS
- **Backend API**: Node.js with Express
- **AI Service**: Python Flask with PyPDF2 for document processing
- **Database**: SQLite for employee data storage
- **AI Integration**: Google Gemini API for intelligent compliance checking

## 📋 Prerequisites

- Node.js (v14 or higher)
- Python 3.8+
- Google Gemini API key

## 🛠️ Installation

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/schedule-compliance-checker.git
cd schedule-compliance-checker
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

### 4. AI Service Setup
```bash
cd ai_service
pip install flask PyPDF2 python-docx
```

## 🚀 Running the Application

### Start all services:

1. **Backend API** (Port 5000):
```bash
cd backend
node llm_app.js
```

2. **AI Service** (Port 5000):
```bash
cd ai_service
python app.py
```

3. **Frontend** (Port 3000):
```bash
cd frontend
npm start
```

4. **Employee Dashboard** (if separate):
```bash
cd frontend
# Access via http://localhost:3000/dashboard
```

## 📁 Project Structure

```
├── backend/
│   ├── llm_app.js          # Main backend API
│   ├── db.js               # Database configuration
│   ├── .env                # Environment variables
│   └── uploads/            # Temporary file uploads
├── frontend/
│   ├── src/
│   │   ├── ComplianceChecker.js  # Main compliance interface
│   │   ├── EmployeeDashboard.js  # Employee management
│   │   └── App.js          # Main React app
│   └── public/
├── ai_service/
│   ├── app.py              # Flask AI service
│   └── requirements.txt    # Python dependencies
├── policy.pdf              # Sample policy document
└── README.md
```

## 🔧 API Endpoints

### Backend API (Node.js)
- `POST /validate` - Validate schedule against all rules
- `POST /generate-schedule` - Generate compliant schedule
- `POST /upload-schedule` - Upload schedule file
- `GET /employees` - Get all employees
- `POST /employees` - Add new employee
- `PUT /employees/:id` - Update employee
- `DELETE /employees/:id` - Delete employee
- `POST /upload-policy` - Upload policy document

### AI Service (Python)
- `POST /extract_rules` - Extract rules from policy document
- `GET /get_all_rules` - Get all hardcoded and extracted rules

## 📊 Supported File Formats

### Schedule Upload/Download:
- **XLSX** - Excel spreadsheets
- **CSV** - Comma-separated values
- **JSON** - JavaScript Object Notation

### Policy Documents:
- **PDF** - Portable Document Format
- **DOCX** - Microsoft Word documents

## ⚙️ Configuration

### Hardcoded Rules
The system includes predefined compliance rules for:
- Female employee shift time restrictions
- Maximum daily shift duration (9 hours)
- Rest period requirements between shifts
- Part-time worker limitations
- Night shift requirements

### Rule Extraction
The AI service automatically extracts rules from policy documents using:
- Keyword matching for regulatory language
- Pattern recognition for numbered/bulleted rules
- Natural language processing via Gemini AI

## 🔍 Usage Examples

### 1. Validate an Uploaded Schedule
1. Upload a schedule file (XLSX/CSV/JSON)
2. Click "Validate Schedule"
3. Review compliance results and violations

### 2. Generate a Compliant Schedule
1. Ensure employees are added to the system
2. Click "Generate Compliant Schedule"
3. Download the generated schedule in your preferred format

### 3. Add Company Policies
1. Upload a policy PDF/DOCX document
2. Rules will be automatically extracted and added to validation

## 🚨 Error Handling

The system gracefully handles:
- **Gemini API Overload (503)**: Falls back to local rule-based validation
- **File Upload Errors**: Provides clear error messages
- **Invalid Schedule Formats**: Validates data structure before processing
- **Network Issues**: Retry mechanisms and user-friendly error messages

## 🔒 Security Features

- Input validation for all file uploads
- Temporary file cleanup after processing
- API key protection via environment variables
- SQL injection prevention with parameterized queries

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email your-email@example.com or create an issue on GitHub.

## 🙏 Acknowledgments

- Google Gemini AI for intelligent compliance checking
- React.js and Node.js communities
- PyPDF2 for document processing capabilities