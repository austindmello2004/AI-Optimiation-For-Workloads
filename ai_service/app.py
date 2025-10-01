from flask import Flask, request, jsonify
import tempfile
import os
from PyPDF2 import PdfReader
import docx
import re

app = Flask(__name__)

HARDCODED_RULES = [
    # --- Project Proposal Based Rules (Operational & Gender Safety) ---
    {
        'rule_name': 'No late shifts for female employees (Project Policy)',
        'target_field': 'shift_end_time',
        'employee_gender': 'Female',
        'operator': 'less_than_or_equal_to',
        'value': '21:00',
        'violation_message': 'Female employees cannot work beyond 9 PM (Project Policy).'
    },
    {
        'rule_name': 'Mandatory rest period for male night staff',
        'target_field': 'shift_start_time',
        'employee_gender': 'Male',
        'operator': 'not_in_time_range',
        'value': ['01:00', '05:00'],
        'violation_message': 'Male staff cannot be scheduled between 1 AM and 5 AM.'
    },
    {
        'rule_name': 'Maximum daily shift duration (Operational)',
        'target_field': 'shift_duration',
        'operator': 'less_than_or_equal_to',
        'value': 9.0,
        'violation_message': 'Daily shift duration must not exceed 9 hours.'
    },
    {
        'rule_name': 'Mandatory handover period (Operational)',
        'target_field': 'handover_duration',
        'operator': 'greater_than_or_equal_to',
        'value': 1.0,
        'violation_message': 'Shift must include a mandatory 1-hour handover period.'
    },
    # --- Maharashtra Shops and Establishments Act, 2017 Rules (Section 13) ---
    {
        'rule_name': 'Mandatory twelve hours rest between shifts',
        'target_field': 'rest_between_shifts',
        'operator': 'greater_than_or_equal_to',
        'value': 12.0,
        'violation_message': 'There must be at least twelve consecutive hours of rest between a worker\'s last shift and the next shift (Rule 16(2)).'
    },
    {
        'rule_name': 'Mandatory minimum three women in night shift',
        'target_field': 'women_per_night_shift_count',
        'shift_is_night': True,
        'operator': 'greater_than_or_equal_to',
        'value': 3,
        'violation_message': 'The number of women workers in the night shift shall not be less than three at any point of time (Rule 13(2)(ii)).'
    },
    {
        'rule_name': 'Prohibition of night shift for new mothers',
        'target_field': 'pre_post_natal_period',
        'employee_gender': 'Female',
        'operator': 'not_during_period',
        'value': 24.0,
        'violation_message': 'Female worker cannot be scheduled during the 24-week period before and after childbirth.'
    },
    # --- Maharashtra Shops and Establishments Act, 2017 Rules (Section 17 - Part-Time) ---
    {
        'rule_name': 'Maximum daily hours for part-time workers',
        'target_field': 'shift_duration',
        'employee_type': 'Part-time',
        'operator': 'less_than_or_equal_to',
        'value': 5.0,
        'violation_message': 'Part-time worker cannot be allowed to work more than five hours in a day.'
    },
    {
        'rule_name': 'Prohibition of overtime for part-time workers',
        'target_field': 'overtime_hours',
        'employee_type': 'Part-time',
        'operator': 'equal_to',
        'value': 0.0,
        'violation_message': 'Part-time worker is not allowed to work overtime.'
    },
    # --- General Operational Rules (Rule 15 - Overlapping) ---
    {
        'rule_name': 'Prohibition of overlapping shifts',
        'target_field': 'shift_overlap_count',
        'operator': 'equal_to',
        'value': 0,
        'violation_message': 'Work shall not be carried out by means of a system of shifts so arranged that more than one relay of workers is engaged in work of the same kind at the same time.'
    },
]

# Store extracted rules in memory (you can use a database for persistence)
extracted_rules_cache = []

def extract_text_from_pdf(file_path):
    reader = PdfReader(file_path)
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text

def extract_text_from_docx(file_path):
    doc = docx.Document(file_path)
    return "\n".join([p.text for p in doc.paragraphs])

def extract_rule_sentences(text):
    sentences = re.split(r'(?<=[.!?])\s+', text)
    rule_keywords = [
        'must', 'shall', 'should', 'cannot', 'not allowed', 'prohibited', 'forbidden', 'required', 'may not',
        'is not permitted', 'is required to', 'no employee shall', 'every employer shall', 'it is unlawful',
        'not permitted', 'restriction', 'duty', 'obligation', 'not less than', 'not more than', 'minimum', 'maximum'
    ]
    rules = []
    for sentence in sentences:
        s = sentence.strip()
        if len(s) < 10:  # Skip very short sentences
            continue
        if any(word in s.lower() for word in rule_keywords):
            rules.append({'text': s})
        elif re.match(r'^(\d+\.|[a-zA-Z]\)|-|•|\*)\s', s):
            if len(s.split()) > 3:
                rules.append({'text': s})
    return rules

@app.route('/extract_rules', methods=['POST'])
def extract_rules():
    global extracted_rules_cache
    file = request.files['file']
    ext = os.path.splitext(file.filename)[1].lower()
    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        file.save(tmp.name)
        if ext == '.pdf':
            text = extract_text_from_pdf(tmp.name)
        elif ext in ['.docx', '.doc']:
            text = extract_text_from_docx(tmp.name)
        else:
            text = tmp.read().decode('utf-8')
    os.unlink(tmp.name)
    rules = extract_rule_sentences(text)
    # Cache the extracted rules
    extracted_rules_cache = rules
    print(f"Extracted {len(rules)} rules from policy document")
    return jsonify({'rules': rules, 'hardcoded_rules': HARDCODED_RULES, 'policy_text': text})

@app.route('/get_all_rules', methods=['GET'])
def get_all_rules():
    return jsonify({
        'hardcoded_rules': HARDCODED_RULES,
        'extracted_rules': extracted_rules_cache
    })

if __name__ == '__main__':
    app.run(port=5000, debug=True)