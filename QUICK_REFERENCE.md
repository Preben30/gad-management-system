# GAD Management System - Quick Reference

Quick reference guide for common tasks and commands.

---

## ⚡ Quick Commands

### Backend Commands

```bash
# Navigate to backend
cd gad-server

# Development
bun run dev                    # Start development server
bun install                    # Install dependencies
bunx prisma studio             # Open database GUI

# Database
bunx prisma generate           # Generate Prisma client
bunx prisma migrate dev        # Run migrations (dev)
bunx prisma migrate deploy     # Apply migrations (prod)
bunx prisma db seed            # Seed database
bunx prisma migrate reset      # Reset database (⚠️ destructive)

# Production
bun run build                  # Build for production
bun run start                  # Start production server

# Code Quality
bun run format                 # Format code
bun run lint                   # Lint code
```

### Frontend Commands

```bash
# Navigate to frontend
cd gad-management-system

# Development
pnpm run dev                   # Start development server
pnpm install                   # Install dependencies

# Production
pnpm run build                 # Build for production
pnpm run preview               # Preview production build

# Code Quality
pnpm run lint                  # Lint code
```

---

## 🔑 Default Credentials

```
Email: admin@gad.gov.ph
Password: Admin123!
```

*(Change after first login in production)*

---

## 🌐 Default URLs

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:5173 | React application |
| Backend API | http://localhost:3000 | Express server |
| Database GUI | http://localhost:5555 | Prisma Studio |
| PostgreSQL | localhost:5432 | Database server |

---

## 📁 Important Directories

### Backend (`gad-server/`)

```
src/[feature]/*/*.route.ts     # API routes
src/[feature]/*/*.controller.ts # Request handlers
src/[feature]/*/*.service.ts    # Business logic
prisma/schema.prisma            # Database schema
prisma/seeders/                 # Database seeders
.env                            # Environment variables
```

### Frontend (`gad-management-system/`)

```
src/app/_features/              # Feature modules
src/components/                 # Reusable components
src/hooks/                      # Custom React hooks
src/lib/                        # Utilities
.env                            # Environment variables
```

---

## 🔧 Environment Variables

### Backend (`.env`)

```env
DATABASE_URL="postgresql://user:pass@localhost:5432/gad_db"
PORT=3000
NODE_ENV=development
FRONTEND_URL="http://localhost:5173"
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
OPENAI_API_KEY="sk-..." # Optional for AI features
```

### Frontend (`.env`)

```env
VITE_API_URL="http://localhost:3000"
VITE_SOCKET_URL="http://localhost:3000"
```

---

## 📊 Database Commands

### PostgreSQL

```bash
# Connect to database
psql -U gad_user -d gad_db

# List databases
\l

# List tables
\dt

# Describe table
\d table_name

# Exit
\q
```

### Backup & Restore

```bash
# Backup
pg_dump -U gad_user gad_db > backup.sql

# Restore
psql -U gad_user -d gad_db < backup.sql

# Backup with compression
pg_dump -U gad_user -d gad_db | gzip > backup.sql.gz
```

---

## 🚀 API Quick Reference

### Authentication

```bash
# Login
POST /api/auth/login
Body: { "email": "user@example.com", "password": "password" }

# Get user info
GET /api/auth/info
Headers: { "Cookie": "accessToken=..." }

# Logout
DELETE /api/auth/logout
```

### GAD Plans

```bash
# Get all plans
GET /api/gad-plans

# Get plan by ID
GET /api/gad-plans/:id

# Create plan
POST /api/gad-plans
Body: { "title": "Plan Title", "year": 2026, "status": "Draft" }

# Update plan
PUT /api/gad-plans/:id

# Delete plan
DELETE /api/gad-plans/:id

# AI Generate plan
POST /api/gad-plans/ai/generate-one
```

### Events

```bash
# Get all events
GET /api/events

# Create event
POST /api/events
Body: { 
  "title": "Event Title",
  "startDateTime": "2026-03-01T09:00:00Z",
  "endDateTime": "2026-03-01T17:00:00Z",
  "durationHours": 8
}

# Update event status
PATCH /api/events/:id/status
Body: { "status": "Ongoing" }
```

### Reports

```bash
# Generate annual plan report
POST /api/reports/annual-plan
Body: { "year": 2026 }

# Download report
POST /api/reports/annual-plan/download
Body: { "year": 2026, "format": "excel" }
```

---

## 🔍 Common Database Queries

### Via Prisma Studio

1. Run: `bunx prisma studio`
2. Navigate to table
3. Filter, sort, edit data

### Via SQL

```sql
-- Get all users
SELECT * FROM users;

-- Get active GAD plans
SELECT * FROM gad_plans WHERE status = 'Approved';

-- Get events with attendance count
SELECT e.*, COUNT(ea.id) as attendee_count
FROM events e
LEFT JOIN event_attendances ea ON ea.event_id = e.id
GROUP BY e.id;

-- Get GAD activities by plan
SELECT * FROM gad_activities WHERE gad_plan_id = 1;
```

---

## 🐛 Troubleshooting Quick Fixes

### Database Connection Failed

```bash
# Check if PostgreSQL is running
Get-Service postgresql*

# Start PostgreSQL
Start-Service postgresql-x64-14
```

### Port Already in Use

```bash
# Kill process on port 3000
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Kill process on port 5173
Get-Process -Id (Get-NetTCPConnection -LocalPort 5173).OwningProcess | Stop-Process
```

### Prisma Client Out of Sync

```bash
bunx prisma generate
```

### Clear Node Modules

```bash
# Backend
cd gad-server
Remove-Item -Recurse -Force node_modules
bun install

# Frontend
cd gad-management-system
Remove-Item -Recurse -Force node_modules
pnpm install
```

### Reset Everything

```bash
# Backend
cd gad-server
bunx prisma migrate reset
bunx prisma generate
bunx prisma db seed

# Frontend - clear cache
cd gad-management-system
Remove-Item -Recurse -Force node_modules/.vite
pnpm install
```

---

## 📝 Code Snippets

### Create New API Endpoint (Backend)

```typescript
// [feature]/[feature].route.ts
router.get('/new-endpoint', controller.newEndpoint);

// [feature]/[feature].controller.ts
export const newEndpoint = async (req: Request, res: Response) => {
  try {
    const data = await service.getData();
    return res.json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

// [feature]/[feature].service.ts
export const getData = async () => {
  return await prisma.model.findMany();
};
```

### API Call (Frontend)

```typescript
// Using Axios
import axios from 'axios';

const response = await axios.get('/api/endpoint');
const data = response.data;

// With TanStack Query
import { useQuery } from '@tanstack/react-query';

const { data, isLoading } = useQuery({
  queryKey: ['key'],
  queryFn: () => axios.get('/api/endpoint').then(res => res.data)
});
```

---

## 🎨 Status Values Reference

### User Status
- `Active` - User can login
- `Inactive` - User account disabled
- `Pending` - Awaiting approval
- `Suspended` - Temporarily disabled

### GAD Plan Status
- `Draft` - Being created
- `ForApproval` - Submitted for review
- `Approved` - Approved and active
- `ReturnForImprovement` - Needs revision

### Event Status
- `Scheduled` - Upcoming event
- `Ongoing` - Currently happening
- `Completed` - Finished
- `Cancelled` - Cancelled

### Attendance Status
- `Registered` - Signed up
- `Attended` - Participated
- `Absent` - Did not attend
- `Cancelled` - Registration cancelled

---

## 📊 Report Types

| Type | Description | Formats |
|------|-------------|---------|
| `annual_plan` | Annual GAD plan | Excel, PDF, Word |
| `accomplishment` | Accomplishment report | Excel, PDF, Word |
| `budget_utilization` | Budget usage | Excel, PDF, Word |
| `quarterly_progress` | Quarterly progress | Excel, PDF, Word |
| `activity_implementation` | Activity status | Excel, PDF, Word |

---

## 🔐 Common Permissions

Based on role (to be implemented):

| Role | Permissions |
|------|------------|
| **Admin** | Full access to all features |
| **GAD Focal Point** | Create/edit plans, manage activities, view reports |
| **Department Head** | Approve plans, view reports |
| **Staff** | View plans, register for events |
| **Viewer** | Read-only access |

---

## 📱 Browser Debugging

### Chrome DevTools

```
F12                    # Open DevTools
Ctrl+Shift+C          # Inspect element
Ctrl+Shift+I          # Console
Ctrl+Shift+M          # Toggle device view
```

### Common Checks

1. **Console Tab**: JavaScript errors
2. **Network Tab**: API calls, status codes
3. **Application Tab**: Cookies, localStorage
4. **Sources Tab**: Breakpoints, debugging

---

## 🔄 Git Commands

```bash
# Clone repository
git clone <repo-url>

# Create new branch
git checkout -b feature/feature-name

# Stage changes
git add .

# Commit
git commit -m "Description of changes"

# Push to remote
git push origin feature/feature-name

# Pull latest changes
git pull origin main

# View status
git status
```

---

## 📦 Package Management

### Bun (Backend)

```bash
bun add package-name              # Add package
bun add -d package-name           # Add dev dependency
bun remove package-name           # Remove package
bun update                        # Update all packages
```

### pnpm (Frontend)

```bash
pnpm add package-name             # Add package
pnpm add -D package-name          # Add dev dependency
pnpm remove package-name          # Remove package
pnpm update                       # Update all packages
```

---

## 🚨 Emergency Commands

### Stop All Services

```bash
# Kill backend (port 3000)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Kill frontend (port 5173)
Get-Process -Id (Get-NetTCPConnection -LocalPort 5173).OwningProcess | Stop-Process

# Stop PostgreSQL
Stop-Service postgresql-x64-14
```

### Database Emergency Reset

```bash
cd gad-server

# ⚠️ WARNING: Deletes all data!
bunx prisma migrate reset

# Seed with fresh data
bunx prisma db seed
```

### Clear All Caches

```bash
# Backend
cd gad-server
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force .next
bun install

# Frontend
cd gad-management-system
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force .vite
Remove-Item -Recurse -Force dist
pnpm install
```

---

## 📞 Quick Links

- **Setup Guide**: [SETUP.md](SETUP.md)
- **Features Documentation**: [FEATURES_DOCUMENTATION.md](FEATURES_DOCUMENTATION.md)
- **API Reference**: [API_REFERENCE.md](API_REFERENCE.md)
- **Database Schema**: [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)
- **Main README**: [README.md](README.md)

---

## 🎯 Daily Development Workflow

### Morning Start

```bash
# 1. Start PostgreSQL (if not running)
Start-Service postgresql-x64-14

# 2. Terminal 1 - Backend
cd gad-server
bun run dev

# 3. Terminal 2 - Frontend
cd gad-management-system
pnpm run dev

# 4. Open browser
# http://localhost:5173
```

### Before Committing

```bash
# Format and lint
cd gad-server && bun run format && bun run lint
cd ../gad-management-system && pnpm run lint

# Test functionality manually
# Check for errors in console
# Verify changes work as expected

# Commit
git add .
git commit -m "descriptive message"
git push
```

### End of Day

```bash
# Commit work
git add .
git commit -m "End of day commit"
git push

# Stop servers (Ctrl+C in terminals)

# Optional: Stop PostgreSQL
Stop-Service postgresql-x64-14
```

---

**Version**: 1.0.0  
**Last Updated**: February 25, 2026

*Keep this file handy for quick reference during development!*
