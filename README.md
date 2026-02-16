# AIDamsole Backend API

Express.js backend server for the AIDamsole application, handling contact form submissions, database operations, and email notifications.

## Features

- 📧 Contact form API endpoint
- 🗄️ MongoDB integration with Mongoose
- 📨 Email notifications via Nodemailer (Zoho/Gmail SMTP)
- 🔒 Environment-based configuration
- 🌐 CORS enabled for frontend integration

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Email**: Nodemailer
- **Environment**: dotenv

## Project Structure

```
backend/
├── index.js              # Express server entry point
├── check-env.js          # Environment diagnostic tool
├── package.json          # Dependencies
├── .env                  # Environment variables
├── lib/
│   └── mongodb.js       # Database connection utility
├── models/
│   └── Message.js       # Mongoose models
└── routes/
    └── contact.js       # API routes
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file with the following variables:

```env
# MongoDB
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/dbname

# Email Configuration
SMTP_HOST=smtp.zoho.in
SMTP_PORT=465
SMTP_USER=your-email@domain.com
SMTP_PASS=your-password
EMAIL_FROM=your-email@domain.com
EMAIL_TO=recipient@domain.com

# Optional: Gmail Fallback
SMTP_HOST_GMAIL=smtp.gmail.com
SMTP_PORT_GMAIL=587
SMTP_USER_GMAIL=your-email@gmail.com
SMTP_PASS_GMAIL=your-app-password

# Cloudflare Turnstile CAPTCHA
TURNSTILE_SECRET_KEY=your-turnstile-secret-key
```

### 3. Test Configuration

Run the diagnostic tool to verify your settings:

```bash
node check-env.js
```

### 4. Start Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Server will run on `http://localhost:5000` by default.

## API Endpoints

### POST /api/contact

Submit a contact form message.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "company": "ACME Corp",
  "agency": "Agency Name",
  "message": "Your message here",
  "teamSize": "10-50",
  "type": "contact",
  "captchaToken": "turnstile-client-token"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    ...
  },
  "emailSent": true
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "message": "AIDamsole Backend API is running"
}
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `SMTP_HOST` | SMTP server hostname | Yes |
| `SMTP_PORT` | SMTP server port | Yes |
| `SMTP_USER` | SMTP username | Yes |
| `SMTP_PASS` | SMTP password | Yes |
| `EMAIL_FROM` | Sender email address | Yes |
| `EMAIL_TO` | Recipient email address | Yes |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret key for CAPTCHA verification | Yes |
| `PORT` | Server port (default: 5000) | No |

## Development

The backend uses nodemon for auto-reloading during development. Any changes to `.js` files will automatically restart the server.

## Error Handling

- Validation errors return 400 status
- Server errors return 500 status
- All errors are logged to console
- In development mode, full error stack traces are returned
