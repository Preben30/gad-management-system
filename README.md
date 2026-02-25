# 🏛️ GAD Management System

A comprehensive web-based management system for Gender and Development (GAD) planning, implementation, monitoring, and reporting in local government units.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Status](https://img.shields.io/badge/status-active-success.svg)

---

## 📖 Overview

The **GAD Management System** is a full-stack application designed to streamline the management of Gender and Development programs. It provides end-to-end functionality for planning, budgeting, activity tracking, event management, reporting, and analytics.

### ✨ Key Features

- 📋 **GAD Plan Management** - Create, manage, and approve GAD plans with workflow automation
- 🤖 **AI-Powered Generation** - Generate GAD plans and activities using AI
- 💰 **Budget Planning** - Comprehensive budget allocation and tracking
- 📅 **Event Management** - Schedule and manage training events with attendance tracking
- 📊 **Analytics & Reporting** - Generate detailed reports in Excel, PDF, and Word formats
- 📝 **Survey System** - Create and analyze surveys for needs assessment and evaluation
- 👥 **Multi-Agency Collaboration** - Track activities across multiple agencies and office units
- 💬 **Real-time Chat** - Built-in messaging for team collaboration
- 📈 **Dashboard & Insights** - Comprehensive analytics and data visualization

---

## 🏗️ Architecture

```
┌─────────────────────┐
│   React Frontend    │  ← Port 5173 (Vite Dev Server)
│   (TypeScript)      │
└──────────┬──────────┘
           │ REST API + WebSocket
           │
┌──────────▼──────────┐
│   Express Backend   │  ← Port 3000 (Bun Runtime)
│   (TypeScript)      │
└──────────┬──────────┘
           │ Prisma ORM
           │
┌──────────▼──────────┐
│   PostgreSQL DB     │  ← Port 5432
└─────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** v18+
- **Bun** (latest)
- **pnpm** (latest)
- **PostgreSQL** v14+

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/gadims.git
cd gadims

# 2. Setup Backend
cd gad-server
bun install
bunx prisma generate
bunx prisma migrate dev
bunx prisma db seed
bun run dev

# 3. Setup Frontend (in new terminal)
cd ../gad-management-system
pnpm install
pnpm run dev
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Database GUI**: Run `bunx prisma studio` (http://localhost:5555)

### Default Login

```
Email: admin@gad.gov.ph
Password: Admin123!
```
*(Check console output from seeding for actual credentials)*

---

## 📚 Documentation

Comprehensive documentation is available in the following files:

| Document | Description |
|----------|-------------|
| **[SETUP.md](SETUP.md)** | Complete installation and configuration guide |
| **[FEATURES_DOCUMENTATION.md](FEATURES_DOCUMENTATION.md)** | Detailed feature documentation and workflows |
| **[API_REFERENCE.md](API_REFERENCE.md)** | Complete API endpoint reference |
| **[DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)** | Database schema and relationships |

### Additional Resources

- **API Documentation**: `/docs/api/` folder contains detailed API specs
- **Backend README**: `gad-server/README.md`
- **Frontend README**: `gad-management-system/README.md`

---

## 🛠️ Technology Stack

### Frontend

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TanStack Query** - Server state management
- **Tailwind CSS** - Styling
- **Shadcn/ui** - Component library
- **React Router** - Routing
- **Socket.IO Client** - Real-time features

### Backend

- **Bun** - JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Prisma** - ORM
- **PostgreSQL** - Database
- **Socket.IO** - WebSocket server
- **JWT** - Authentication

---

## 📦 Project Structure

```
gadims/
├── gad-server/              # Backend application
│   ├── src/
│   │   ├── [feature]/       # Feature modules
│   │   ├── config/          # Configuration
│   │   ├── middleware/      # Middleware
│   │   └── util/            # Utilities
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seeders/         # Database seeders
│   └── docs/                # API documentation
│
├── gad-management-system/   # Frontend application
│   ├── src/
│   │   ├── app/
│   │   │   ├── _features/   # Feature modules
│   │   │   ├── _lib/        # Libraries
│   │   │   ├── auth/        # Authentication
│   │   │   └── pages/       # Page components
│   │   ├── components/      # Reusable components
│   │   ├── contexts/        # React contexts
│   │   ├── hooks/           # Custom hooks
│   │   └── lib/             # Utilities
│   └── public/              # Static assets
│
├── SETUP.md                 # Setup instructions
├── FEATURES_DOCUMENTATION.md # Feature documentation
├── API_REFERENCE.md         # API reference
└── DATABASE_SCHEMA.md       # Database documentation
```

---

## 🎯 Core Modules

### Backend Features (22 Modules)

1. **Authentication** - JWT-based auth with refresh tokens
2. **User Management** - User CRUD and profile management
3. **Role Management** - Role-based access control
4. **GAD Plans** - Plan lifecycle management
5. **GAD Activities** - Activity tracking and management
6. **Agencies** - Multi-agency collaboration
7. **Office Units** - Organizational unit management
8. **Budget Management** - Budget allocation and tracking
9. **Budget Sources** - Funding source management
10. **Events** - Event scheduling and management
11. **Event Attendance** - Attendance tracking (users & guests)
12. **PS Attribution** - Personnel cost attribution
13. **Documents** - File upload and management
14. **Assessments** - Plan review and assessment
15. **Reports** - Multi-format report generation
16. **Report History** - Report tracking
17. **Analytics** - Data analysis and insights
18. **Surveys** - Survey creation and analysis
19. **Chat** - Real-time messaging
20. **Dashboard** - Overview and metrics
21. **GAD Plan Reviews** - Review workflow
22. **GAD Budget Plans** - Budget planning

### Frontend Features (11 Modules)

1. **Dashboard** - Overview and quick actions
2. **GAD Management** - Complete GAD workflow
3. **Analytics** - Data visualization
4. **Document Management** - File handling
5. **Users** - User administration
6. **Roles** - Role management
7. **Settings** - System configuration
8. **Profile** - User profile
9. **Notifications** - System alerts
10. **Chats** - Messaging interface
11. **AI Inputs** - AI-powered features

---

## 🔐 Security Features

- ✅ JWT-based authentication
- ✅ Password hashing (bcrypt)
- ✅ HTTP-only cookies
- ✅ CORS protection
- ✅ Role-based access control
- ✅ Input validation
- ✅ SQL injection prevention (Prisma)
- ✅ XSS protection

---

## 📊 Database

- **Database**: PostgreSQL 14+
- **ORM**: Prisma
- **Tables**: 24 main entities
- **Enumerations**: 14 custom types
- **Relationships**: Complex many-to-many and one-to-many
- **Features**: Cascading deletes, indexes, constraints

### Core Entities

- Users & Roles
- GAD Plans & Activities
- Agencies & Office Units
- Budget & Budget Sources
- Events & Attendance
- Documents & Assessments
- Surveys & Responses
- Reports & Analytics
- Chat Messages
- PS Attributions

---

## 🔧 Development

### Backend Development

```bash
cd gad-server

# Start development server
bun run dev

# Run migrations
bunx prisma migrate dev

# Open database GUI
bunx prisma studio

# Format code
bun run format

# Build for production
bun run build
```

### Frontend Development

```bash
cd gad-management-system

# Start development server
pnpm run dev

# Build for production
pnpm run build

# Preview production build
pnpm run preview

# Lint code
pnpm run lint
```

---

## 🚢 Deployment

### Backend Deployment

**Option 1: Traditional Server**
```bash
bun install --production
bunx prisma generate
bunx prisma migrate deploy
bun run start
```

**Option 2: Docker**
```bash
docker build -t gad-server .
docker run -p 3000:3000 --env-file .env gad-server
```

### Frontend Deployment

**Vercel** (Recommended):
```bash
vercel
```

**Static Hosting**:
```bash
pnpm run build
# Upload dist/ folder
```

---

## 🧪 Testing

### API Testing

Use Postman or similar tools:
- Import API collection from `/docs/api/`
- Test endpoints with authentication
- Verify responses

### Manual Testing

1. Login with admin account
2. Create GAD plan
3. Add activities
4. Schedule event
5. Generate reports
6. Test all CRUD operations

---

## 📝 Common Tasks

### Create New User

```bash
# Via Prisma Studio
bunx prisma studio
# Navigate to Users table and add record

# Or via API
POST http://localhost:3000/api/users
```

### Reset Database

```bash
cd gad-server
bunx prisma migrate reset
# Warning: This deletes all data!
```

### Backup Database

```bash
pg_dump -U gad_user gad_db > backup.sql
```

### Restore Database

```bash
psql -U gad_user -d gad_db < backup.sql
```

---

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL service
Get-Service -Name postgresql*

# Test connection
psql -U gad_user -d gad_db
```

### Port Already in Use

```bash
# Find process on port 3000
Get-NetTCPConnection -LocalPort 3000

# Kill process
Stop-Process -Id <ProcessId>
```

### Prisma Client Issues

```bash
# Regenerate client
bunx prisma generate

# Clear cache
Remove-Item -Recurse -Force node_modules/.prisma
```

See [SETUP.md](SETUP.md) for more troubleshooting tips.

---

## 🤝 Contributing

### Development Workflow

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Commit with clear messages
5. Create pull request

### Code Style

- Follow TypeScript best practices
- Use ESLint/Biome configurations
- Write meaningful comments
- Follow existing patterns

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Team

- **Backend Development**: Bun + Express + Prisma
- **Frontend Development**: React + TypeScript + Vite
- **Database**: PostgreSQL
- **DevOps**: Docker, Vercel

---

## 📞 Support

For issues, questions, or support:

1. Check [SETUP.md](SETUP.md) for installation issues
2. Review [FEATURES_DOCUMENTATION.md](FEATURES_DOCUMENTATION.md) for feature questions
3. Consult [API_REFERENCE.md](API_REFERENCE.md) for API details
4. Check [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) for database questions
5. Contact the development team

---

## 🗺️ Roadmap

### Current Version (1.0.0)
✅ Core GAD management features  
✅ Event and attendance tracking  
✅ Report generation  
✅ Survey system  
✅ Real-time chat  
✅ AI-powered features  

### Future Enhancements
- [ ] Mobile application
- [ ] Advanced analytics with ML
- [ ] Multi-language support
- [ ] Enhanced AI capabilities
- [ ] Integration with other government systems
- [ ] Advanced workflow automation

---

## 🌟 Key Highlights

- **🎯 Comprehensive**: Complete GAD management solution
- **🤖 AI-Powered**: Smart plan and activity generation
- **📊 Data-Driven**: Advanced analytics and reporting
- **⚡ Real-time**: Live updates and notifications
- **🔒 Secure**: Enterprise-grade security
- **📱 Responsive**: Works on desktop, tablet, and mobile
- **🚀 Modern Stack**: Latest technologies and best practices
- **📚 Well-Documented**: Extensive documentation

---

**Version**: 1.0.0  
**Last Updated**: February 25, 2026  
**Status**: Active Development

---

**Get Started**: See [SETUP.md](SETUP.md) for installation instructions.
