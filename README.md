# PlacementX

MERN stack placement portal with three roles:

- Admin: predefined account, manages users, recruiters, and jobs.
- User: signs up, completes a student profile, uploads a resume, applies for jobs, and receives email notifications when resume criteria match open jobs.
- Recruiter: signs up, completes a recruiter profile, marks hiring status live/open, and posts jobs.

## New Auth And Email Features

- Email OTP login through `/api/auth/otp/request` and `/api/auth/otp/verify`.
- Google and Facebook quick sign-in buttons backed by `/api/auth/social` for demo/local use.
- Gmail/SMTP emails for account creation, OTP codes, shortlisted/selected/rejected updates, and account blocked/restored alerts.
- Theme switcher with Aura, Midnight, and Daylight themes.

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Create `server/.env` from `server/.env.example` and update MongoDB/email settings.

3. Seed the predefined admin:

```bash
npm run seed:admin
```

4. Run both apps:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## Gmail SMTP

To send real Gmail messages, use a Gmail app password:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-gmail-address@gmail.com
SMTP_PASS=your-gmail-app-password
SMTP_FROM="PlacementX <your-gmail-address@gmail.com>"
```

If SMTP is empty, the backend stays functional and logs skipped email actions in the server console.

## Default Admin

Configured through environment variables:

- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

If omitted, the seed script uses:

- Email: `admin@placementx.local`
- Password: `Admin@12345`

Change these values before using the project seriously.

## University Deployment Checklist

1. Build the frontend:

```bash
npm run build --workspace client
```

2. Configure `server/.env` on the university server:

```env
PORT=5000
MONGO_URI=your-mongodb-uri
JWT_SECRET=use-a-long-random-production-secret
CLIENT_URL=https://your-university-domain.example
ADMIN_NAME=PlacementX Admin
ADMIN_EMAIL=admin@placementx.local
ADMIN_PASSWORD=change-this-before-deployment
```

3. Seed the admin and demo placement data:

```bash
npm run seed:admin
npm run seed:demo
```

4. Start the production server:

```bash
npm start
```

The Express server serves the built React app from `client/dist`, exposes APIs under `/api`, and serves uploaded resumes under `/uploads`.

## Demo Accounts

Use these only for review/demo after running the seed commands:

- Admin: `admin@placementx.local` / `Admin@12345`
- Recruiter: `recruiter@placementx.local` / `Recruiter@123`
- Recruiter: `recruiter2@placementx.local` / `Recruiter@123`
- Student: `student@placementx.local` / `Student@123`
- Student: `student2@placementx.local` / `Student@123`
- Student: `student3@placementx.local` / `Student@123`

For real university deployment, change all default passwords and use a strong `JWT_SECRET`.
