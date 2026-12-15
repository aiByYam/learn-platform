# LearnHub — Bilingual Learning Management System (EN / MY)

LearnHub is a full-stack bilingual (`en` and `my`) Learning Management System built as a TypeScript monorepo (`client/` + `server/`) with PostgreSQL, Prisma ORM, Express.js, React, Vite, Tailwind CSS, and shadcn/ui.

## Architecture

- **Frontend (`client/`)**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui primitives, React Router, TanStack Query, React Hook Form + Zod, `i18next` + `react-i18next` (`Inter` for `en`, `Noto Sans Myanmar` for `my`), Classic Light (`#F8FAFC`) and Classic Dark (`#111827`) theme persistence.
- **Backend (`server/`)**: Layered Express.js API (`routes` -> `controllers` -> `services` -> `repositories` -> `prisma`) with `middleware` (`authenticate`, `authorize` RBAC, `validateRequest` Zod validation, Multer MIME/size upload guards, rate limiting, centralized error handler), `validators`, `config`, and `utils`.
- **Database (`server/prisma/`)**: PostgreSQL schema with 19 models (`Role`, `User`, `Category`, `Course`, `CourseSection`, `Lesson`, `Enrollment`, `LessonProgress`, `Quiz`, `Question`, `QuestionOption`, `QuizAttempt`, `Assignment`, `Submission`, `Certificate`, `Review`, `Announcement`, `Notification`, `SystemSetting`), initial SQL migration (`0001_init`), and idempotent seed script.
- **Security**: `bcryptjs` (12 rounds) password hashing, short-lived access JWT + rotating refresh JWT in `HttpOnly`, `SameSite=Lax` cookies, SHA-256 hashed refresh tokens stored in PostgreSQL, Zod request validation, RBAC enforcement, CORS, Helmet, and auth rate limiting.

## Quick Start

1. Copy environment variables:
   ```bash
   cp .env.example server/.env
   ```
2. Start PostgreSQL (or use Docker):
   ```bash
   docker compose up -d
   ```
3. Install workspace dependencies:
   ```bash
   npm install
   ```
4. Generate Prisma client, apply migrations, and seed initial data:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```
5. Start both `client` (`http://localhost:5173`) and `server` (`http://localhost:5000`):
   ```bash
   npm run dev
   ```
