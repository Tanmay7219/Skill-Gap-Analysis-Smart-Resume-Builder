# CareerCraft API

Base URL: `http://localhost:8080/api`

Successful JSON responses use the resource-specific shape shown below. Errors use:

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "details": { "email": "must be a well-formed email address" },
  "path": "/api/auth/register",
  "timestamp": "2026-01-01T12:00:00Z"
}
```

After login or registration, send `Authorization: Bearer <token>` for private routes.

## Authentication

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create a password account |
| POST | `/auth/login` | Public | Authenticate with email/password |
| POST | `/auth/google` | Public | Verify Google ID credential (requires `GOOGLE_CLIENT_ID`) |
| POST | `/auth/logout` | Authenticated | Stateless logout acknowledgment; client must discard the token |
| GET | `/auth/me` | Authenticated | Get the current account profile |
| PUT | `/auth/me` | Authenticated | Update the current account profile |
| PUT | `/auth/password` | Authenticated | Change password after checking the current password |
| GET | `/auth/preferences` | Authenticated | Get this account's notification settings |
| PUT | `/auth/preferences` | Authenticated | Save this account's notification settings |
| DELETE | `/auth/me` | Authenticated | Delete the current account and owned data |

Notification settings body:

```json
{ "weeklyDigest": true, "atsScoreAlerts": false }
```

Registration body:

```json
{
  "fullName": "Alex Example",
  "email": "alex@example.com",
  "password": "at-least-8-characters",
  "country": "United States",
  "state": "Washington",
  "city": "Seattle",
  "location": "Seattle, Washington"
}
```

Profile update body:

```json
{
  "fullName": "Alex Example",
  "email": "alex@example.com",
  "university": "Example University",
  "degree": "BSc Computer Science",
  "headline": "Platform Engineer",
  "country": "United States",
  "state": "Washington",
  "city": "Seattle",
  "location": "Seattle, Washington",
  "skills": ["Java", "Docker"]
}
```

`skills` is an optional list of up to 50 technical skills. The `GET` and `PUT` `/auth/me` routes return the profile object directly.

## Resumes

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/resumes` | Create a resume owned by the current user |
| POST | `/resumes/extract-doc` | Extract text from an uploaded legacy `.doc` file |
| GET | `/resumes` | List only the current user's resumes |
| GET | `/resumes/{id}` | Read an owned resume |
| PUT | `/resumes/{id}` | Update an owned resume |
| DELETE | `/resumes/{id}` | Delete an owned resume |

Resume fields support the current builder (`title`, `template`, `headline`, `name`, `email`, `location`, `summary`, `skills`, `education`, `experience`) and structured data (`personalInformation`, `projects`). `skills`, `education`, and `experience` can be text or JSON values.

`POST /resumes/extract-doc` accepts an authenticated multipart request with a `file` part, limited to 10 MB. It extracts text without storing the uploaded file and returns `{ "text": "..." }`. PDF and DOCX resumes are extracted in the browser.

## Skill gap analysis

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/skills/analyze` | Analyze a saved `resumeId` or supplied `resumeText` against `jobDescription` |
| GET | `/skills/history` | List the current user's saved analyses |
| GET | `/skills/recommendations` | Get learning suggestions based on the latest analysis |

Match percentage is `matched skills / detected required skills * 100`, rounded to the nearest integer. A description with no recognized catalog skills yields `0%`. The catalog is rule-based; scores and recommendations are not AI or hiring guarantees.

Example:

```json
{
  "resumeId": "resume-uuid",
  "targetRole": "Java Full Stack Developer",
  "jobTitle": "Software Engineer",
  "companyName": "Example Inc.",
  "jobDescription": "Requires Java, Spring Boot, MySQL, Docker.",
  "resumeText": null
}
```

## Health

`GET /api/health` is public and checks database connectivity.
