# GAD Management System - Setup Guide

Complete setup instructions for the GAD Management System.

---

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [System Requirements](#system-requirements)
- [Installation Steps](#installation-steps)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Database Setup](#2-database-setup)
  - [3. Backend Setup](#3-backend-setup)
  - [4. Frontend Setup](#4-frontend-setup)
- [Running the Application](#running-the-application)
- [Environment Variables](#environment-variables)
- [Database Migrations & Seeding](#database-migrations--seeding)
- [Development Workflow](#development-workflow)
- [Production Deployment](#production-deployment)
- [Troubleshooting](#troubleshooting)
- [Additional Configuration](#additional-configuration)

---

## Prerequisites

Before you begin, ensure you have the following installed on your system:

### Required Software

1. **Node.js** (v18.x or higher)
   - Download: https://nodejs.org/
   - Verify installation: `node --version`

2. **Bun** (Latest version)
   - Installation:
     ```bash
     # Windows (PowerShell)
     powershell -c "irm bun.sh/install.ps1 | iex"
     ```
   - Verify installation: `bun --version`

3. **pnpm** (Latest version)
   - Installation:
     ```bash
     npm install -g pnpm
     ```
   - Verify installation: `pnpm --version`

4. **PostgreSQL** (v14.x or higher)
   - Download: https://www.postgresql.org/download/
   - Verify installation: `psql --version`

5. **Git**
   - Download: https://git-scm.com/
   - Verify installation: `git --version`

### Optional Tools

- **pgAdmin** - PostgreSQL GUI management tool
- **Postman** - API testing tool
- **VS Code** - Recommended code editor

---

## System Requirements

### Minimum Hardware Requirements

- **CPU**: Dual-core processor (2 GHz or higher)
- **RAM**: 4 GB
- **Storage**: 2 GB free space
- **OS**: Windows 10/11, macOS 10.15+, or Linux

### Recommended Hardware Requirements

- **CPU**: Quad-core processor (3 GHz or higher)
- **RAM**: 8 GB or more
- **Storage**: 5 GB free space (SSD recommended)
- **OS**: Windows 11 or latest macOS/Linux

---

## Installation Steps

### 1. Clone the Repository

```bash
# Navigate to your desired directory
cd C:\Users\YourUsername\Documents

# Clone the repository (replace with your actual repo URL)
git clone https://github.com/yourusername/gadims.git

# Navigate to project directory
cd gadims
```

---

### 2. Database Setup

#### Step 2.1: Create PostgreSQL Database

1. **Open PostgreSQL Command Line** or **pgAdmin**

2. **Create Database User** (if not exists):
   ```sql
   CREATE USER gad_user WITH PASSWORD 'your_secure_password';
   ```

3. **Create Database**:
   ```sql
   CREATE DATABASE gad_db
     WITH OWNER = gad_user
     ENCODING = 'UTF8'
     LC_COLLATE = 'en_US.UTF-8'
     LC_CTYPE = 'en_US.UTF-8'
     TEMPLATE = template0;
   ```

4. **Grant Privileges**:
   ```sql
   GRANT ALL PRIVILEGES ON DATABASE gad_db TO gad_user;
   ```

5. **Verify Database Creation**:
   ```sql
   \l  -- List all databases
   \c gad_db  -- Connect to database
   ```

#### Step 2.2: Configure Database Connection

The database connection will be configured via environment variables in the next steps.

---

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd gad-server
```

#### Step 3.1: Install Dependencies

```bash
bun install
```

This will install all required packages including:
- Express.js
- Prisma
- Socket.IO
- TypeScript
- And all other dependencies

#### Step 3.2: Configure Environment Variables

Create a `.env` file in the `gad-server` directory:

```bash
# Windows PowerShell
New-Item .env -ItemType File
```

Add the following configuration (edit values as needed):

```env
# Database Configuration
DATABASE_URL="postgresql://gad_user:your_secure_password@localhost:5432/gad_db"

# Server Configuration
PORT=3000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:5173"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-this-in-production"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Email Configuration (Optional - for notifications)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
EMAIL_FROM="GAD System <noreply@gad.gov.ph>"

# AI Configuration (Optional - for AI features)
OPENAI_API_KEY="your-openai-api-key"
OPENAI_MODEL="gpt-4"

# File Upload Configuration
MAX_FILE_SIZE=5242880  # 5MB in bytes
UPLOAD_DIR="./uploads"

# Report Generation
REPORT_DIR="./reports"
TEMP_DIR="./temp"
```

#### Step 3.3: Generate Prisma Client

```bash
bunx prisma generate
```

#### Step 3.4: Run Database Migrations

```bash
# Create and apply migrations
bunx prisma migrate dev --name initial_setup
```

This will:
- Create all database tables
- Set up relationships
- Create indexes
- Apply constraints

#### Step 3.5: Seed Database (Optional but Recommended)

```bash
bunx prisma db seed
```

This will create:
- Default roles (Admin, GAD Focal Point, Staff, Viewer)
- Admin user account (check console output for credentials)
- Sample data (if configured)

#### Step 3.6: Verify Backend Setup

```bash
# Test the setup
bun run dev
```

You should see:
```
🚀 Server running on http://localhost:3000
✅ Socket.IO initialized
🔌 Socket.IO ready for connections
```

Press `Ctrl+C` to stop the server.

---

### 4. Frontend Setup

Open a **new terminal** and navigate to the frontend directory:

```bash
cd gad-management-system
```

#### Step 4.1: Install Dependencies

```bash
pnpm install
```

This will install all required packages including:
- React
- TypeScript
- Vite
- TanStack Query
- Tailwind CSS
- Shadcn/ui components
- And all other dependencies

#### Step 4.2: Configure Environment Variables

Create a `.env` file in the `gad-management-system` directory:

```bash
# Windows PowerShell
New-Item .env -ItemType File
```

Add the following configuration:

```env
# API Configuration
VITE_API_URL="http://localhost:3000"
VITE_SOCKET_URL="http://localhost:3000"

# Application Configuration
VITE_APP_NAME="GAD Management System"
VITE_APP_VERSION="1.0.0"

# Feature Flags (Optional)
VITE_ENABLE_AI_FEATURES="true"
VITE_ENABLE_CHAT="true"
VITE_ENABLE_ANALYTICS="true"

# File Upload
VITE_MAX_FILE_SIZE="5242880"  # 5MB
```

#### Step 4.3: Verify Frontend Setup

```bash
# Test the setup
pnpm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

## Running the Application

### Development Mode

You need **two terminal windows** - one for backend, one for frontend.

#### Terminal 1: Backend

```bash
cd gad-server
bun run dev
```

The backend will run on: **http://localhost:3000**

#### Terminal 2: Frontend

```bash
cd gad-management-system
pnpm run dev
```

The frontend will run on: **http://localhost:5173**

### Accessing the Application

1. Open your browser and navigate to: **http://localhost:5173**

2. **Default Login Credentials** (if seeded):
   ```
   Email: admin@gad.gov.ph
   Password: Admin123!
   ```
   *(Check console output from seeding for actual credentials)*

3. You should see the login page. Enter your credentials to access the system.

---

## Environment Variables

### Backend Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment mode | No | development |
| `FRONTEND_URL` | Frontend URL for CORS | Yes | - |
| `JWT_SECRET` | JWT secret key | Yes | - |
| `JWT_REFRESH_SECRET` | Refresh token secret | Yes | - |
| `JWT_EXPIRES_IN` | Access token expiry | No | 15m |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | No | 7d |
| `OPENAI_API_KEY` | OpenAI API key (for AI features) | No | - |
| `SMTP_HOST` | Email server host | No | - |
| `SMTP_PORT` | Email server port | No | 587 |
| `SMTP_USER` | Email username | No | - |
| `SMTP_PASSWORD` | Email password | No | - |

### Frontend Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_API_URL` | Backend API URL | Yes | - |
| `VITE_SOCKET_URL` | WebSocket URL | Yes | - |
| `VITE_APP_NAME` | Application name | No | GAD Management System |
| `VITE_ENABLE_AI_FEATURES` | Enable AI features | No | true |
| `VITE_ENABLE_CHAT` | Enable chat feature | No | true |
| `VITE_MAX_FILE_SIZE` | Max upload size (bytes) | No | 5242880 |

---

## Database Migrations & Seeding

### Running Migrations

```bash
cd gad-server

# Create a new migration
bunx prisma migrate dev --name migration_description

# Apply migrations to production
bunx prisma migrate deploy

# View migration status
bunx prisma migrate status

# Reset database (⚠️ DESTRUCTIVE - Development only)
bunx prisma migrate reset
```

### Seeding the Database

```bash
cd gad-server

# Run seed script
bunx prisma db seed
```

**Seed Files Location**: `gad-server/prisma/seeders/`
- `role.seeder.ts` - Creates default roles
- `user.seeder.ts` - Creates admin user

### Viewing Database

```bash
cd gad-server

# Open Prisma Studio (Database GUI)
bunx prisma studio
```

This opens a browser interface at **http://localhost:5555** to view and edit data.

---

## Development Workflow

### Code Quality

#### Backend (Bun + Biome)

```bash
cd gad-server

# Format code
bun run format

# Lint code
bun run lint

# Type check
bun run type-check
```

#### Frontend (Vite + ESLint)

```bash
cd gad-management-system

# Lint code
pnpm run lint

# Format with Prettier (if configured)
pnpm run format
```

### Building for Production

#### Backend

```bash
cd gad-server

# Build TypeScript
bun run build

# Run production build
bun run start
```

#### Frontend

```bash
cd gad-management-system

# Build for production
pnpm run build

# Preview production build
pnpm run preview
```

Production build will be in: `gad-management-system/dist/`

---

## Production Deployment

### Backend Deployment

#### Option 1: Traditional Server

1. **Prepare Server**:
   - Install Node.js/Bun
   - Install PostgreSQL
   - Configure firewall

2. **Deploy Application**:
   ```bash
   # Copy files to server
   scp -r gad-server/ user@server:/var/www/gad-server/
   
   # On server
   cd /var/www/gad-server
   bun install --production
   bunx prisma generate
   bunx prisma migrate deploy
   bun run start
   ```

3. **Use Process Manager** (PM2):
   ```bash
   npm install -g pm2
   pm2 start bun --name gad-server -- run start
   pm2 save
   pm2 startup
   ```

#### Option 2: Docker

```dockerfile
# gad-server/Dockerfile
FROM oven/bun:latest

WORKDIR /app

COPY package.json bun.lockb ./
RUN bun install --production

COPY . .
RUN bunx prisma generate

EXPOSE 3000

CMD ["bun", "run", "start"]
```

```bash
# Build and run
docker build -t gad-server .
docker run -p 3000:3000 --env-file .env gad-server
```

### Frontend Deployment

#### Option 1: Static Hosting (Vercel, Netlify)

**Vercel** (Recommended):
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd gad-management-system
vercel
```

**Netlify**:
```bash
# Build
pnpm run build

# Deploy dist/ folder via Netlify dashboard
```

#### Option 2: Traditional Server (Nginx)

```bash
# Build
pnpm run build

# Copy to server
scp -r dist/ user@server:/var/www/gad-frontend/

# Nginx configuration
server {
    listen 80;
    server_name yourdomain.com;
    
    root /var/www/gad-frontend;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Environment Variables for Production

**Backend** (`.env.production`):
```env
DATABASE_URL="postgresql://user:pass@production-db:5432/gad_db"
PORT=3000
NODE_ENV=production
FRONTEND_URL="https://yourdomain.com"
JWT_SECRET="very-secure-production-secret"
JWT_REFRESH_SECRET="very-secure-refresh-secret"
```

**Frontend** (`.env.production`):
```env
VITE_API_URL="https://api.yourdomain.com"
VITE_SOCKET_URL="https://api.yourdomain.com"
```

---

## Troubleshooting

### Common Issues

#### Issue 1: Database Connection Failed

**Error**: `Can't reach database server`

**Solutions**:
1. Check if PostgreSQL is running:
   ```bash
   # Windows
   Get-Service -Name postgresql*
   
   # Start service if stopped
   Start-Service postgresql-x64-14
   ```

2. Verify DATABASE_URL in `.env`
3. Check PostgreSQL logs
4. Ensure database exists: `psql -U gad_user -d gad_db`

---

#### Issue 2: Port Already in Use

**Error**: `Port 3000 is already in use`

**Solutions**:
1. Find and kill process using port:
   ```bash
   # Windows PowerShell
   Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
   ```

2. Or change port in `.env`:
   ```env
   PORT=3001
   ```

---

#### Issue 3: Prisma Client Not Generated

**Error**: `Cannot find module '@prisma/client'`

**Solution**:
```bash
cd gad-server
bunx prisma generate
```

---

#### Issue 4: Frontend Not Connecting to Backend

**Error**: CORS errors or network errors

**Solutions**:
1. Check backend is running: `http://localhost:3000`
2. Verify `FRONTEND_URL` in backend `.env`
3. Verify `VITE_API_URL` in frontend `.env`
4. Check browser console for errors

---

#### Issue 5: File Upload Fails

**Error**: Upload errors or file not found

**Solutions**:
1. Create upload directories:
   ```bash
   cd gad-server
   mkdir uploads reports temp
   ```

2. Check file size limits in `.env`
3. Verify write permissions on upload directory

---

#### Issue 6: Socket.IO Not Connecting

**Error**: WebSocket connection errors

**Solutions**:
1. Check `VITE_SOCKET_URL` matches backend URL
2. Ensure no proxy blocking WebSocket
3. Check browser console for connection errors

---

### Logging and Debugging

#### Backend Logs

Development mode logs to console. For production:

```bash
# View logs with PM2
pm2 logs gad-server

# Or redirect to file
bun run start > logs/app.log 2>&1
```

#### Frontend Debugging

Open browser DevTools:
- **Console**: JavaScript errors
- **Network**: API request/response
- **Application**: Local storage, cookies

---

## Additional Configuration

### SSL/HTTPS Setup (Production)

#### Using Let's Encrypt (Certbot)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

#### Update Nginx Configuration

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # ... rest of configuration
}
```

### Email Configuration

For email notifications (password reset, alerts):

**Gmail Example**:
1. Enable 2-Factor Authentication
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Add to `.env`:
   ```env
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT=587
   SMTP_USER="your-email@gmail.com"
   SMTP_PASSWORD="your-app-password"
   ```

### AI Features Configuration

For AI-powered plan generation:

1. Get OpenAI API key: https://platform.openai.com/api-keys
2. Add to `.env`:
   ```env
   OPENAI_API_KEY="sk-..."
   OPENAI_MODEL="gpt-4"
   ```

### Backup Configuration

**Database Backup** (Automated):

```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -U gad_user gad_db > backups/db_backup_$DATE.sql
# Keep only last 30 days
find backups/ -name "*.sql" -mtime +30 -delete
EOF

chmod +x backup.sh

# Add to crontab (daily at 2 AM)
crontab -e
0 2 * * * /path/to/backup.sh
```

### Performance Optimization

#### Backend

1. **Enable Production Mode**:
   ```env
   NODE_ENV=production
   ```

2. **Use Connection Pooling**:
   ```env
   DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=10"
   ```

3. **Enable Compression**:
   ```typescript
   // server.ts
   import compression from 'compression';
   app.use(compression());
   ```

#### Frontend

1. **Code Splitting**: Already configured in Vite

2. **Asset Optimization**: 
   ```bash
   pnpm run build
   # Vite automatically optimizes assets
   ```

3. **CDN for Static Assets**:
   - Upload `dist/assets/` to CDN
   - Update asset URLs in build config

---

## Testing

### Backend Testing

```bash
cd gad-server

# Run tests (if configured)
bun test

# API testing with Postman
# Import collection from docs/api/
```

### Frontend Testing

```bash
cd gad-management-system

# Run tests (if configured)
pnpm test

# E2E tests with Playwright
pnpm test:e2e
```

---

## Support & Maintenance

### Regular Maintenance Tasks

1. **Database Backup**: Daily automated backups
2. **Log Rotation**: Weekly log cleanup
3. **Dependency Updates**: Monthly updates
4. **Security Patches**: Apply immediately
5. **Performance Monitoring**: Weekly reviews

### Getting Help

1. Check documentation files:
   - `FEATURES_DOCUMENTATION.md`
   - `API_REFERENCE.md`
   - `DATABASE_SCHEMA.md`

2. Review existing API documentation in `docs/api/`

3. Check application logs

4. Contact development team

---

## Quick Reference Commands

### Backend

```bash
bun install              # Install dependencies
bunx prisma generate     # Generate Prisma client
bunx prisma migrate dev  # Run migrations
bunx prisma db seed      # Seed database
bunx prisma studio       # Open database GUI
bun run dev             # Start development
bun run build           # Build for production
bun run start           # Start production
```

### Frontend

```bash
pnpm install            # Install dependencies
pnpm run dev            # Start development
pnpm run build          # Build for production
pnpm run preview        # Preview production build
pnpm run lint           # Lint code
```

---

## Next Steps

After successful setup:

1. ✅ Login with admin credentials
2. ✅ Create additional users and roles
3. ✅ Configure agencies and office units
4. ✅ Set up budget sources
5. ✅ Create your first GAD plan
6. ✅ Explore AI-powered features
7. ✅ Set up email notifications (optional)
8. ✅ Configure backups for production

---

**Last Updated**: February 25, 2026
**Setup Version**: 1.0.0

For additional help, refer to the [Features Documentation](FEATURES_DOCUMENTATION.md) and [API Reference](API_REFERENCE.md).
