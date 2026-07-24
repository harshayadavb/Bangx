# BENGX Creative Agency Website

**Built in Bengaluru. Built for Growth.**

A production-ready, full-stack single-page agency website built with Python Flask.

---

## Tech Stack

- **Backend**: Python Flask + Flask-Mail
- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Email**: Gmail SMTP via Flask-Mail
- **Fonts**: Syne (headings) + DM Sans (body)

---

## Quick Start

### 1. Clone / navigate to project

```bash
cd bengx_website-present
```

### 2. Create virtual environment

```bash
python -m venv venv
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your Gmail credentials:

```
MAIL_USERNAME=your_gmail@gmail.com
MAIL_PASSWORD=your_16_char_app_password
MAIL_DEFAULT_SENDER=your_gmail@gmail.com
MAIL_RECIPIENT=your_gmail@gmail.com
```

> **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App Passwords. Generate one for "Mail".

### 5. Run the server

```bash
python app.py
```

Visit: [http://localhost:5000](http://localhost:5000)

---

## Project Structure

```
bengx_website/
├── app.py                  # Flask backend + email handler
├── requirements.txt        # Python dependencies
├── .env.example            # Environment variable template
├── .env                    # Your actual credentials (git-ignored)
├── templates/
│   └── index.html          # Single-page HTML
├── static/
│   ├── css/style.css       # Full stylesheet
│   └── js/main.js          # Vanilla JS interactions
└── README.md
```

---

## Features

- ✅ Sticky navbar with scroll-triggered blur
- ✅ Animated hero with floating service cards
- ✅ Continuous marquee ticker
- ✅ Services section with pricing
- ✅ Portfolio cards with hover interactions
- ✅ Why BENGX value propositions
- ✅ 4-step process visual
- ✅ AJAX contact form with Flask-Mail
- ✅ Mobile-responsive with hamburger menu
- ✅ Intersection Observer animations
- ✅ Custom teal scrollbar

---

## Production Deployment

For production, use Gunicorn:

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 app:app
```

Or deploy to Railway, Render, or any Python-supporting platform.

---

© 2025 BENGX Creative Agency · Bengaluru, India
