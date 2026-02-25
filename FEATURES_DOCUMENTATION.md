# GAD Management System - Features Documentation

## 📋 Table of Contents
- [Project Overview](#project-overview)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Backend Features](#backend-features)
- [Frontend Features](#frontend-features)
- [Database Schema Overview](#database-schema-overview)
- [API Endpoints Reference](#api-endpoints-reference)
- [Authentication & Authorization](#authentication--authorization)
- [Real-time Features](#real-time-features)

---

## 🎯 Project Overview

The **GAD Management System** is a comprehensive web application designed to manage Gender and Development (GAD) plans, activities, budgets, events, and reporting for government agencies. The system provides end-to-end management capabilities including:

- **Planning & Budgeting**: Create and manage GAD plans with AI-assisted generation
- **Activity Management**: Track GAD activities across agencies and office units
- **Event Management**: Schedule and manage training events with attendance tracking
- **Reporting & Analytics**: Generate comprehensive reports and analytics on GAD implementation
- **Survey Management**: Create and analyze surveys for training needs assessment and program evaluation
- **Personnel Attribution**: Track personnel allocation and costs for GAD activities
- **Real-time Communication**: Built-in chat functionality for collaboration

---

## 🏗️ System Architecture

The system follows a **client-server architecture** with clear separation of concerns:

```
┌─────────────────────────────────────┐
│      Frontend (React + Vite)        │
│  - React Components                 │
│  - TanStack Query for state mgmt    │
│  - Tailwind CSS for styling         │
│  - Context API for global state     │
└──────────────┬──────────────────────┘
               │ HTTP/REST API
               │ WebSocket (Socket.IO)
┌──────────────▼──────────────────────┐
│      Backend (Express + Bun)        │
│  - Express.js REST API              │
│  - Socket.IO for real-time features │
│  - Prisma ORM                       │
│  - TypeScript                       │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Database (PostgreSQL)          │
│  - Relational data storage          │
│  - Complex relationships            │
│  - Transaction support              │
└─────────────────────────────────────┘
```

### Design Patterns Used:
- **MVC Pattern**: Model-View-Controller separation
- **Repository Pattern**: Data access abstraction via Prisma
- **Service Layer Pattern**: Business logic encapsulation
- **Route-Controller-Service Pattern**: Clear API structure

---

## 💻 Technology Stack

### Frontend (gad-management-system)
| Technology | Purpose |
|------------|---------|
| **React 18** | UI library |
| **TypeScript** | Type safety |
| **Vite** | Build tool and dev server |
| **TanStack Query** | Server state management |
| **Tailwind CSS** | Utility-first CSS framework |
| **Shadcn/ui** | Component library |
| **React Router** | Client-side routing |
| **Axios** | HTTP client |
| **Socket.IO Client** | Real-time communication |
| **Recharts** | Data visualization |
| **React Hook Form** | Form management |
| **Zod** | Schema validation |

### Backend (gad-server)
| Technology | Purpose |
|------------|---------|
| **Bun** | JavaScript runtime |
| **Express.js** | Web framework |
| **TypeScript** | Type safety |
| **Prisma** | ORM and database toolkit |
| **PostgreSQL** | Primary database |
| **Socket.IO** | Real-time WebSocket server |
| **JWT** | Authentication tokens |
| **Nodemon** | Development auto-reload |
| **ExcelJS** | Excel report generation |
| **PDFKit** | PDF document generation |

---

## 🔧 Backend Features

The backend is organized into feature-based modules located in `gad-server/src/[feature]/`. Each module follows a consistent structure:

```
[feature]/
  ├── [feature].controller.ts  # Request handlers
  ├── [feature].service.ts     # Business logic
  ├── [feature].route.ts       # Route definitions
  └── [feature].schema.ts      # Validation schemas
```

### Core Modules

#### 1. **Authentication (`auth`)**
**Purpose**: User authentication and session management

**Key Features**:
- JWT-based authentication
- Refresh token mechanism
- Login/logout functionality
- Session management

**Endpoints**:
```
POST   /api/auth/login          # User login
POST   /api/auth/refresh-token  # Refresh access token
DELETE /api/auth/logout         # User logout
GET    /api/auth/info           # Get authenticated user info
```

---

#### 2. **User Management (`user`)**
**Purpose**: Manage system users and their profiles

**Key Features**:
- User CRUD operations
- User profile management
- Role assignment
- Status management (Active, Inactive, Pending, Suspended)

**Database Model**:
```prisma
model User {
  id         Int        @id @default(autoincrement())
  email      String     @unique
  password   String
  firstName  String
  middleName String?
  lastName   String
  suffix     String?
  roleId     Int?
  status     UserStatus @default(Active)
}
```

---

#### 3. **Role Management (`role`)**
**Purpose**: Define and manage user roles and permissions

**Key Features**:
- Role CRUD operations
- Permission management
- Role-based access control

---

#### 4. **GAD Plan Management (`gadPlan`)**
**Purpose**: Core feature for managing Gender and Development plans

**Key Features**:
- GAD plan CRUD operations
- Plan status workflow (Draft → ForApproval → Approved/ReturnForImprovement)
- AI-powered plan generation (v1 and v2)
- Plan assignment and approval
- Document attachment support

**Endpoints**:
```
GET    /api/gad-plans              # Get all plans
GET    /api/gad-plans/:id          # Get plan by ID
POST   /api/gad-plans              # Create new plan
PUT    /api/gad-plans/:id          # Update plan
DELETE /api/gad-plans/:id          # Delete plan
GET    /api/gad-plans/status/:status  # Filter by status
POST   /api/gad-plans/ai/generate-one     # AI generate plan v1
POST   /api/gad-plans/ai/generate-one-v2  # AI generate plan v2
```

**Database Model**:
```prisma
model GadPlan {
  id            Int           @id @default(autoincrement())
  title         String
  description   String?
  year          Int
  status        GadPlanStatus @default(Draft)
  createdBy     Int
  assignedTo    Int?
  approvedBy    Int?
  approvalDate  DateTime?
  isAiGenerated Boolean       @default(false)
  feedback      String?
}
```

---

#### 5. **GAD Activity Management (`gadActivity`)**
**Purpose**: Manage individual activities within GAD plans

**Key Features**:
- Activity CRUD operations
- Multi-agency collaboration
- Multi-office unit assignment
- Budget allocation per activity
- Timeline management
- AI-generated activities support

**Database Model**:
```prisma
model GadActivity {
  id                          Int
  gadPlanId                   Int
  activity                    String
  gadIssueOrMandates          String?
  indicatorTarget             String?
  objective                   String?
  timeline                    String?
  budget                      Float
  budgetSourceId              Int?
  aiGenerated                 Boolean
  status                      GadActivityStatus
  focusType                   FocusType  # Client-Focused or Organization-Focused
  relevantLguProgramOrProject String?
}
```

---

#### 6. **GAD Budget Plan (`gadBudgetPlan`)**
**Purpose**: Manage budget allocations for GAD plans

**Key Features**:
- Budget plan linked to GAD plans (1:1)
- Total amount tracking
- Budget remarks and notes

---

#### 7. **Budget Management (`budget`)**
**Purpose**: Manage overall organizational budget

**Key Features**:
- Total budget tracking
- Budget allocation monitoring

---

#### 8. **Budget Source Management (`budgetSource`)**
**Purpose**: Track different sources of funding

**Key Features**:
- Budget source CRUD operations
- Source status management
- Linking sources to activities

---

#### 9. **Agency Management (`agency`)**
**Purpose**: Manage government agencies involved in GAD activities

**Key Features**:
- Agency CRUD operations
- Agency status management
- Multi-agency activity tracking

**Endpoints**:
```
GET    /api/agencies     # Get all agencies
GET    /api/agencies/:id # Get agency by ID
POST   /api/agencies     # Create agency
PUT    /api/agencies/:id # Update agency
DELETE /api/agencies/:id # Delete agency
```

---

#### 10. **Office Unit Management (`officeUnit`)**
**Purpose**: Manage organizational units responsible for GAD implementation

**Key Features**:
- Office unit CRUD operations
- Unit type classification (Office/Unit)
- Status management
- Responsibility assignment

**Database Model**:
```prisma
model OfficeUnit {
  id          Int
  name        String
  description String?
  type        OfficeUnitType    # Office or Unit
  status      OfficeUnitStatus
}
```

---

#### 11. **Event Management (`event`)**
**Purpose**: Manage training events, seminars, and workshops

**Key Features**:
- Event CRUD operations
- Event scheduling with start/end date-time
- Guest registration support
- Event status workflow (Scheduled → Ongoing → Completed/Cancelled)
- Attendance tracking integration
- Unique registration links for guests
- Max attendee limits

**Endpoints**:
```
GET    /api/events             # Get all events
GET    /api/events/:id         # Get event by ID
POST   /api/events             # Create event
PUT    /api/events/:id         # Update event
PATCH  /api/events/:id/status  # Update event status
DELETE /api/events/:id         # Delete event
GET    /api/events/statistics  # Get event statistics
```

**Database Model**:
```prisma
model Event {
  id                     Int
  title                  String
  description            String?
  gadPlanId              Int?
  gadActivityId          Int?
  location               String?
  startDateTime          DateTime
  endDateTime            DateTime
  durationHours          Float
  createdBy              Int
  maxAttendees           Int?
  status                 EventStatus
  allowGuestRegistration Boolean
  registrationLink       String?  @unique
}
```

---

#### 12. **Event Attendance (`eventAttendance`)**
**Purpose**: Track event participation and attendance

**Key Features**:
- Attendance registration (users and guests)
- Guest information capture
- Attendance status tracking (Registered → Attended/Absent/Cancelled)
- Hours attended tracking
- Hourly rate calculation for personnel
- Role-based attendance
- Attendance marking by authorized users

**Database Model**:
```prisma
model EventAttendance {
  id                Int
  eventId           Int
  userId            Int?              # Null for guests
  isGuest           Boolean
  guestName         String?
  guestEmail        String?
  guestPhone        String?
  guestOrganization String?
  status            AttendanceStatus
  hoursAttended     Float?
  hourlyRate        Float?
  role              String?
  markedAt          DateTime?
  markedBy          Int?
}
```

---

#### 13. **Personnel/PS Attribution (`psAttribution`)**
**Purpose**: Track personnel allocation and costs for GAD activities

**Key Features**:
- Personnel assignment to activities
- Time period allocation
- Cost calculation
- Event-based or activity-based attribution
- Hourly rate tracking
- Total compensation calculation

**Database Model**:
```prisma
model PsAttribution {
  id                Int
  personnelId       Int
  gadActivityId     Int?
  periodStart       DateTime
  periodEnd         DateTime
  role              String
  allocationRate    Float         # Percentage allocation
  monthlyCost       Float
  status            PsAttributionStatus
  eventAttendanceId Int?          # For event-based attribution
  hourlyRate        Float?
  hoursWorked       Float?
  isEventBased      Boolean
  totalCompensation Float?
}
```

---

#### 14. **Document Management (`document`)**
**Purpose**: Handle file uploads and document storage for GAD plans

**Key Features**:
- Document upload
- File type validation
- Document retrieval
- Upload tracking

---

#### 15. **Assessment/Review (`assessment`)**
**Purpose**: Facilitate GAD plan reviews and assessments

**Key Features**:
- Plan assessment CRUD
- Rating system
- Review remarks
- Reviewer tracking

---

#### 16. **Reports (`reports`)**
**Purpose**: Generate comprehensive GAD reports in various formats

**Key Features**:
- **Report Types**:
  - Annual Plan Reports
  - Accomplishment Reports
  - Budget Utilization Reports
  - Quarterly Progress Reports
  - Activity Implementation Reports

- **Export Formats**:
  - Excel (.xlsx)
  - PDF (.pdf)
  - Word (.docx)

- **Features**:
  - Filtered report generation
  - JSON data preview
  - Binary file downloads
  - Custom report parameters

**Endpoints**:
```
POST /api/reports/generate                           # Generic report
POST /api/reports/annual-plan                        # Annual plan data
POST /api/reports/annual-plan/download               # Download file
POST /api/reports/accomplishment                     # Accomplishment data
POST /api/reports/accomplishment/download            # Download file
POST /api/reports/budget-utilization                 # Budget data
POST /api/reports/budget-utilization/download        # Download file
POST /api/reports/quarterly-progress                 # Quarterly data
POST /api/reports/quarterly-progress/download        # Download file
POST /api/reports/activity-implementation            # Activity data
POST /api/reports/activity-implementation/download   # Download file
```

---

#### 17. **Report History (`reportHistory`)**
**Purpose**: Track generated reports and their status

**Key Features**:
- Report generation logging
- Download tracking
- Error recording
- File size tracking
- Status monitoring (Generating → Completed/Failed)

**Database Model**:
```prisma
model ReportHistory {
  id           Int
  reportName   String
  reportType   ReportType      # annual_plan, accomplishment, etc.
  format       ReportFormat    # excel, pdf, word
  status       ReportStatus
  filePath     String?
  fileSize     Int?
  filters      String?
  generatedBy  Int
  errorMessage String?
  downloadAt   DateTime?
}
```

---

#### 18. **Analytics (`analytics`)**
**Purpose**: Provide data-driven insights and analysis

**Key Features**:
- **Dashboard Overview**: Key metrics and KPIs
- **Training Needs Analysis**: Identify training gaps
- **Program Evaluation**: Assess program effectiveness
- **Resource Allocation Analysis**: Budget and resource insights
- **AI-Powered Recommendations**: Smart suggestions
- **Comprehensive Reports**: Multi-dimensional analysis

**Endpoints**:
```
GET /api/analytics/dashboard              # Dashboard overview
GET /api/analytics/training-needs         # Training analysis
GET /api/analytics/program-evaluation     # Program evaluation
GET /api/analytics/resource-allocation    # Resource analysis
GET /api/analytics/recommendations        # AI recommendations
GET /api/analytics/report                 # Comprehensive report
```

---

#### 19. **Survey Management (`survey`)**
**Purpose**: Create and manage surveys for GAD assessment

**Key Features**:
- **Survey Types**:
  - Training Needs Assessment
  - Program Evaluation
  - Focal Point Assessment
  - Gender Audit
  - Custom Surveys

- **Question Types**:
  - Multiple Choice
  - Checkbox
  - Short Text / Long Text
  - Rating / Scale
  - Yes/No
  - Dropdown
  - Ranking Order

- **Question Categories**:
  - Demographics
  - Training
  - Work Environment
  - Gender Sensitivity
  - Policy Awareness
  - Resource Allocation
  - Impact
  - Satisfaction
  - Custom

- **Features**:
  - Survey CRUD operations
  - Question bank management
  - Public survey sharing (via share link)
  - Anonymous responses support
  - Survey status workflow (Draft → Active → Closed → Archived)
  - Response tracking
  - Analytics and statistics

**Endpoints**:
```
# Survey Management
GET    /api/surveys                    # Get all surveys
GET    /api/surveys/:id                # Get survey by ID
GET    /api/surveys/share/:shareLink   # Public access (no auth)
POST   /api/surveys                    # Create survey
PUT    /api/surveys/:id                # Update survey
PATCH  /api/surveys/:id/status         # Update status
DELETE /api/surveys/:id                # Delete survey

# Statistics & Analytics
GET    /api/surveys/stats/overview          # Survey statistics
GET    /api/surveys/:surveyId/analytics     # Survey-specific analytics

# Question Bank
POST   /api/surveys/question-bank           # Create question template
GET    /api/surveys/question-bank/all       # Get all templates
GET    /api/surveys/question-bank/:id       # Get template by ID
PUT    /api/surveys/question-bank/:id       # Update template
DELETE /api/surveys/question-bank/:id       # Delete template

# Response Management
POST   /api/surveys/:surveyId/responses     # Submit response
GET    /api/surveys/:surveyId/responses     # Get all responses
```

**Database Models**:
```prisma
model Survey {
  id          Int
  title       String
  description String
  surveyType  SurveyType
  status      SurveyStatus
  startDate   DateTime?
  endDate     DateTime?
  createdBy   Int
  shareLink   String?  @unique
  settings    String?  # JSON settings
}

model SurveyQuestion {
  id           Int
  surveyId     Int
  questionText String
  questionType QuestionType
  category     QuestionCategory
  options      String?
  isRequired   Boolean
  orderIndex   Int
}

model SurveyResponse {
  id           Int
  surveyId     Int
  respondentId Int?
  isAnonymous  Boolean
  isComplete   Boolean
  ipAddress    String?
  startedAt    DateTime
  completedAt  DateTime?
}
```

---

#### 20. **Chat/Messaging (`chat`)**
**Purpose**: Enable internal communication between users

**Key Features**:
- Real-time messaging
- Message read status
- User-to-user communication
- Message history

**Database Model**:
```prisma
model ChatMessage {
  id         Int
  senderId   Int
  receiverId Int
  content    String
  read       Boolean
  createdAt  DateTime
}
```

---

#### 21. **Dashboard (`dashboard`)**
**Purpose**: Provide overview metrics and KPIs

**Key Features**:
- Summary statistics
- Quick metrics
- Status overviews
- Recent activity tracking

---

#### 22. **GAD Plan Review (`gadPlanReview`)**
**Purpose**: Structured review process for GAD plans

**Key Features**:
- Review workflow management
- Reviewer assignment
- Feedback collection
- Approval tracking

---

## 🎨 Frontend Features

The frontend is organized into feature-based modules located in `gad-management-system/src/app/_features/`.

### Frontend Modules

#### 1. **AI Inputs (`ai-inputs`)**
**Purpose**: AI-powered input suggestions and generation

**Key Features**:
- Smart form field suggestions
- AI-assisted content generation
- Context-aware recommendations

---

#### 2. **Analytics (`analytics`)**
**Purpose**: Data visualization and insights

**Key Features**:
- Interactive dashboards
- Chart visualizations (using Recharts)
- Trend analysis
- Custom report builders

---

#### 3. **Chats (`chats`)**
**Purpose**: Real-time messaging interface

**Key Features**:
- Chat conversations
- Real-time message updates
- Read receipts
- User presence indicators

---

#### 4. **Dashboard (`dashboard`)**
**Purpose**: Main dashboard interface

**Key Features**:
- Overview cards
- Quick actions
- Recent activities
- Status summaries

---

#### 5. **Document (`document`)**
**Purpose**: Document management interface

**Key Features**:
- File upload
- Document preview
- Download management
- File type handling

---

#### 6. **GAD (`gad`)**
**Purpose**: Comprehensive GAD management module

**Sub-modules**:
- **Activities**: Manage GAD activities
- **Agencies**: Agency management
- **Budget**: Budget planning and tracking
- **Evaluation**: Plan assessment
- **Event Attendance**: Attendance tracking
- **Events**: Event management
- **Offices**: Office unit management
- **Personnel**: Personnel attribution
- **Plan**: GAD plan creation and editing
- **Plans**: GAD plans listing
- **Proposals**: Plan proposals
- **PS Attribution**: Personnel services attribution
- **Report Automation**: Automated reporting
- **Review**: Plan review interface
- **Sources**: Budget source management

---

#### 7. **Notification (`notification`)**
**Purpose**: System notifications

**Key Features**:
- Notification center
- Real-time alerts
- Notification preferences
- Read/unread tracking

---

#### 8. **Profile (`profile`)**
**Purpose**: User profile management

**Key Features**:
- Profile editing
- Password change
- User preferences
- Account settings

---

#### 9. **Role (`role`)**
**Purpose**: Role management interface

**Key Features**:
- Role creation and editing
- Permission assignment
- Role listing

---

#### 10. **Settings (`settings`)**
**Purpose**: Application settings

**Key Features**:
- System configuration
- User preferences
- Appearance settings
- Module toggles

---

#### 11. **Users (`users`)**
**Purpose**: User management interface

**Key Features**:
- User listing
- User creation and editing
- Role assignment
- Status management

---

## 🗄️ Database Schema Overview

### Core Entities and Relationships

```
User ──────────┬─── creates ─── GadPlan
               ├─── reviews ─── Assessment
               ├─── creates ─── Event
               ├─── attends ─── EventAttendance
               ├─── sends ───── ChatMessage
               └─── creates ─── Survey

GadPlan ───────┬─── contains ─── GadActivity
               ├─── has ────── GadBudgetPlan
               ├─── has ────── Document
               └─── reviewed ─── Assessment

GadActivity ───┬─── assigned ─── Agency (many-to-many)
               ├─── assigned ─── OfficeUnit (many-to-many)
               ├─── uses ────── BudgetSource
               └─── has ────── PsAttribution

Event ─────────┬─── has ────── EventAttendance
               ├─── linked ─── GadPlan
               └─── linked ─── GadActivity

Survey ────────┬─── contains ─── SurveyQuestion
               └─── has ────── SurveyResponse

SurveyResponse ── contains ─── SurveyAnswer
```

### Key Enums

#### User Status
```
- Active
- Inactive
- Pending
- Suspended
```

#### GAD Plan Status
```
- Draft
- ForApproval
- Approved
- ReturnForImprovement
```

#### GAD Activity Status
```
- Pending
- Completed
- Rejected
- Canceled
```

#### Event Status
```
- Scheduled
- Ongoing
- Completed
- Cancelled
```

#### Attendance Status
```
- Registered
- Attended
- Absent
- Cancelled
```

#### Survey Status
```
- Draft
- Active
- Closed
- Archived
```

#### Report Type
```
- annual_plan
- accomplishment
- budget_utilization
- quarterly_progress
- activity_implementation
```

---

## 🔐 Authentication & Authorization

### Authentication Flow

1. **Login**: User provides email and password
2. **Token Generation**: Server generates JWT access token and refresh token
3. **Token Storage**: Tokens stored in HTTP-only cookies
4. **Request Authentication**: Access token sent with each request
5. **Token Refresh**: Refresh token used to obtain new access token when expired
6. **Logout**: Tokens invalidated on server

### Middleware

**`authenticate`**: Protects routes requiring authentication
- Validates JWT token
- Extracts user information
- Attaches user to request object

### Protected Routes

All routes except the following require authentication:
```
POST   /api/auth/login
POST   /api/auth/refresh-token
GET    /api/surveys/share/:shareLink  # Public survey access
```

---

## 🔄 Real-time Features

### Socket.IO Implementation

**Server**: `gad-server/src/config/socket.ts`
**Port**: Same as HTTP server (default: 3000)

### Real-time Events

#### Chat Messages
- **Event**: `chat:message`
- **Payload**: Message object with sender, receiver, content
- **Direction**: Bidirectional

#### Notifications
- **Event**: `notification:new`
- **Payload**: Notification object
- **Direction**: Server to Client

#### Online Status
- **Event**: `user:online`/`user:offline`
- **Payload**: User ID
- **Direction**: Server to All Clients

---

## 📊 Key Workflows

### 1. GAD Plan Creation Workflow

```
1. User creates GAD Plan (Draft status)
2. Add GAD Activities to plan
3. Assign agencies and office units to activities
4. Create budget plan for GAD plan
5. Upload supporting documents
6. Submit for approval (ForApproval status)
7. Reviewer assesses plan
8. Plan approved (Approved) or returned (ReturnForImprovement)
```

### 2. Event Management Workflow

```
1. Create event with details
2. Enable guest registration (optional)
3. Share registration link
4. Users/guests register for event
5. Event goes live (Ongoing status)
6. Mark attendance during/after event
7. Record hours attended
8. Complete event (Completed status)
9. Generate attendance reports
```

### 3. Survey Workflow

```
1. Create survey (Draft status)
2. Add questions from bank or create custom
3. Configure settings (anonymous, dates, etc.)
4. Activate survey (Active status)
5. Share survey link
6. Collect responses
7. Close survey (Closed status)
8. Analyze results
9. Generate analytics reports
```

### 4. Report Generation Workflow

```
1. Select report type
2. Apply filters (date range, agencies, etc.)
3. Preview data (JSON format)
4. Select export format (Excel/PDF/Word)
5. Generate report
6. Download file
7. Track in report history
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or higher
- **Bun**: Latest version
- **PostgreSQL**: v14 or higher
- **pnpm**: Latest version (frontend)

### Environment Variables

**Backend (.env)**:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/gad_db"
PORT=3000
FRONTEND_URL="http://localhost:5173"
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
```

**Frontend (.env)**:
```env
VITE_API_URL="http://localhost:3000"
```

### Installation & Setup

#### Backend
```bash
cd gad-server
bun install
bunx prisma generate
bunx prisma migrate dev
bun run dev
```

#### Frontend
```bash
cd gad-management-system
pnpm install
pnpm run dev
```

---

## 📝 API Convention

All API endpoints follow RESTful conventions:

### Standard CRUD Endpoints
```
GET    /api/[resource]           # Get all
GET    /api/[resource]/:id       # Get by ID
POST   /api/[resource]           # Create
PUT    /api/[resource]/:id       # Full update
PATCH  /api/[resource]/:id       # Partial update
DELETE /api/[resource]/:id       # Delete
```

### Response Format

**Success Response**:
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful"
}
```

**Error Response**:
```json
{
  "success": false,
  "error": "Error message",
  "details": { /* error details */ }
}
```

---

## 🔍 Additional Resources

- **API Documentation**: See `/docs/api/` folder for detailed API specs
- **Database Schema**: See `gad-server/prisma/schema.prisma`
- **Frontend Components**: See `gad-management-system/src/components/`
- **Backend Utilities**: See `gad-server/src/util/`

---

## 📞 Support & Maintenance

For issues, bugs, or feature requests:
1. Check existing documentation
2. Review code comments
3. Consult the development team

---

**Last Updated**: February 25, 2026
**Version**: 1.0.0
