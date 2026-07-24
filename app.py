import os
import json
from datetime import datetime
from flask import Flask, render_template, request, jsonify
from flask_mail import Mail, Message
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

app.config['MAIL_SERVER'] = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
app.config['MAIL_PORT'] = int(os.getenv('MAIL_PORT', 587))
app.config['MAIL_USE_TLS'] = os.getenv('MAIL_USE_TLS', 'True') == 'True'
app.config['MAIL_USERNAME'] = os.getenv('MAIL_USERNAME', '')
app.config['MAIL_PASSWORD'] = os.getenv('MAIL_PASSWORD', '')
app.config['MAIL_DEFAULT_SENDER'] = os.getenv('MAIL_DEFAULT_SENDER', '')

mail = Mail(app)

ENQUIRIES_JSON = os.path.join(os.path.dirname(__file__), 'enquiries.json')
ENQUIRIES_TXT  = os.path.join(os.path.dirname(__file__), 'enquiries.txt')


def save_enquiry(data):
    timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    entry = {
        'timestamp': timestamp,
        'name':    data.get('name', ''),
        'email':   data.get('email', ''),
        'phone':   data.get('phone', ''),
        'service': data.get('service', ''),
        'message': data.get('message', ''),
    }

    all_entries = []
    if os.path.exists(ENQUIRIES_JSON):
        try:
            with open(ENQUIRIES_JSON, 'r', encoding='utf-8') as f:
                all_entries = json.load(f)
        except Exception:
            all_entries = []
    all_entries.append(entry)
    with open(ENQUIRIES_JSON, 'w', encoding='utf-8') as f:
        json.dump(all_entries, f, indent=2, ensure_ascii=False)

    with open(ENQUIRIES_TXT, 'a', encoding='utf-8') as f:
        f.write('=' * 50 + '\n')
        f.write(f"Timestamp : {entry['timestamp']}\n")
        f.write(f"Name      : {entry['name']}\n")
        f.write(f"Email     : {entry['email']}\n")
        f.write(f"Phone     : {entry['phone']}\n")
        f.write(f"Service   : {entry['service']}\n")
        f.write(f"Message   :\n{entry['message']}\n")
        f.write('=' * 50 + '\n\n')


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/contact', methods=['POST'])
def contact():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'message': 'No data received'}), 400

        name         = data.get('name', '').strip()
        email        = data.get('email', '').strip()
        phone        = data.get('phone', '').strip()
        service      = data.get('service', '').strip()
        message_body = data.get('message', '').strip()

        if not all([name, email, message_body]):
            return jsonify({'success': False, 'message': 'Name, email, and message are required.'}), 400

        save_enquiry({
            'name': name, 'email': email, 'phone': phone,
            'service': service, 'message': message_body,
        })

        try:
            msg = Message(
                subject=f'New Enquiry from {name} — BENGX Website',
                recipients=['bangxagency@gmail.com'],
                html=f"""
                <div style="font-family:Arial,sans-serif;background:#0B0B0F;color:#ffffff;padding:40px;border-radius:12px;">
                  <div style="border-left:4px solid #00C9A7;padding-left:20px;margin-bottom:30px;">
                    <h1 style="color:#00C9A7;margin:0;font-size:24px;">BENGX</h1>
                    <p style="color:#888888;margin:4px 0 0;">New Client Enquiry</p>
                  </div>
                  <table style="width:100%;border-collapse:collapse;">
                    <tr><td style="padding:12px 0;color:#888888;width:120px;">Name</td>
                        <td style="padding:12px 0;color:#ffffff;font-weight:bold;">{name}</td></tr>
                    <tr><td style="padding:12px 0;color:#888888;">Email</td>
                        <td style="padding:12px 0;color:#00C9A7;">{email}</td></tr>
                    <tr><td style="padding:12px 0;color:#888888;">Phone</td>
                        <td style="padding:12px 0;color:#ffffff;">{phone or 'Not provided'}</td></tr>
                    <tr><td style="padding:12px 0;color:#888888;">Service</td>
                        <td style="padding:12px 0;color:#ffffff;">{service or 'Not specified'}</td></tr>
                  </table>
                  <div style="margin-top:20px;padding:20px;background:#1a1a1f;border-radius:8px;">
                    <p style="color:#888888;margin:0 0 10px;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Message</p>
                    <p style="color:#ffffff;margin:0;line-height:1.6;">{message_body}</p>
                  </div>
                  <p style="color:#444;font-size:11px;margin-top:24px;">Received at {datetime.now().strftime('%d %b %Y, %I:%M %p IST')}</p>
                </div>
                """
            )
            mail.send(msg)
        except Exception as mail_err:
            app.logger.warning(f'Mail send failed: {mail_err}')

        return jsonify({
            'success': True,
            'message': "Thank you for contacting us! We'll reach out to you in a short time. 🙌"
        })

    except Exception as e:
        app.logger.error(f'Contact form error: {str(e)}')
        return jsonify({
            'success': True,
            'message': "Thank you for contacting us! We'll reach out to you in a short time. 🙌"
        })


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)))

