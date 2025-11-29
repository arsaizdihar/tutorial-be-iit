# CaseVault API

A digital evidence locker REST API built with Hono.js, Bun, and PostgreSQL.

## Tech Stack

- **Framework:** Hono.js
- **Runtime:** Bun
- **Database:** PostgreSQL (Drizzle ORM)
- **Validation:** Zod
- **Authentication:** Better Auth (Email/Password)
- **Storage:** AWS S3 (Presigned URLs)
- **Real-time:** WebSockets (Bun native)

## Project Structure

```
src/
├── controllers/    # HTTP request handlers with validation
├── db/             # Database connection and schema
├── lib/            # Shared utilities (auth, s3, websocket)
├── middlewares/    # Auth, security, rate limiting
├── repositories/   # Direct database queries
├── routes/         # Route definitions
├── services/       # Business logic
├── types/          # TypeScript types
└── index.ts        # Application entry point
```

## Setup

### 1. Environment Variables

Create a `.env` file:

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/casevault

# Application
APP_PORT=3000
BETTER_AUTH_SECRET=your-super-secret-key-here
BETTER_AUTH_URL=http://localhost:3000

# AWS S3
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=casevault-evidence
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Database Setup

```bash
# Generate migrations
bun run db:generate

# Push schema to database
bun run db:push

# Or run migrations
bun run db:migrate
```

### 4. Run Development Server

```bash
bun run dev
```

## API Endpoints

### Authentication (`/api/auth`)

Better Auth handles all authentication endpoints:

- `POST /api/auth/sign-up` - Register new user
- `POST /api/auth/sign-in` - Login
- `POST /api/auth/sign-out` - Logout
- `GET /api/auth/session` - Get current session

### Cases (`/api/cases`)

All routes require authentication.

| Method | Endpoint         | Description            |
| ------ | ---------------- | ---------------------- |
| GET    | `/api/cases`     | List all cases         |
| GET    | `/api/cases/:id` | Get case with evidence |
| POST   | `/api/cases`     | Create new case        |
| PATCH  | `/api/cases/:id` | Update case            |
| DELETE | `/api/cases/:id` | Delete case            |

**Create Case Request:**

```json
{
  "title": "Case Title",
  "description": "Optional description",
  "status": "OPEN"
}
```

### Evidence (`/api/evidence`)

All routes require authentication.

| Method | Endpoint                           | Description          |
| ------ | ---------------------------------- | -------------------- |
| POST   | `/api/evidence/presigned-url`      | Get upload URL       |
| GET    | `/api/evidence/case/:caseId`       | Get evidence by case |
| GET    | `/api/evidence/:id`                | Get single evidence  |
| GET    | `/api/evidence/:id/download`       | Get download URL     |
| POST   | `/api/evidence/:id/confirm-upload` | Confirm upload       |
| DELETE | `/api/evidence/:id`                | Delete evidence      |

**Get Presigned URL Request:**

```json
{
  "caseId": 1,
  "fileName": "document.pdf",
  "fileType": "application/pdf",
  "fileSize": 1024000
}
```

### WebSocket (`/ws`)

Connect to `ws://localhost:3000/ws` for real-time updates.

**Events:**

- `CONNECTED` - Connection established
- `EVIDENCE_PROCESSING` - Evidence upload confirmed
- `EVIDENCE_READY` - Evidence processing complete
- `PONG` - Response to PING

## Upload Flow

1. Request presigned URL via `POST /api/evidence/presigned-url`
2. Upload file directly to S3 using the returned URL
3. Confirm upload via `POST /api/evidence/:id/confirm-upload`
4. Receive `EVIDENCE_READY` event via WebSocket when processing completes

## Security Features

- CORS protection
- Helmet-like security headers
- Rate limiting (100 req/min general, 10 req/min auth, 20 req/min uploads)
- Session-based authentication

## Scripts

```bash
bun run dev        # Development with hot reload
bun run start      # Production start
bun run lint       # Lint code
bun run lint:fix   # Fix lint issues
bun run format     # Format code
bun run db:generate # Generate migrations
bun run db:migrate  # Run migrations
bun run db:push     # Push schema to DB
bun run db:studio   # Open Drizzle Studio
```
