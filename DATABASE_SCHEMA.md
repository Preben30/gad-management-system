# GAD Management System - Database Schema Documentation

Complete database schema documentation for the GAD Management System.

**Database**: PostgreSQL
**ORM**: Prisma

---

## Table of Contents

- [Overview](#overview)
- [Entity Relationship Diagram](#entity-relationship-diagram)
- [Core Entities](#core-entities)
- [Relationship Entities](#relationship-entities)
- [Enumerations](#enumerations)
- [Database Indexes](#database-indexes)
- [Cascading Rules](#cascading-rules)

---

## Overview

The database consists of **24 main tables** and **14 enumerations**. The schema is designed to support:

- User authentication and authorization
- GAD plan lifecycle management
- Multi-agency and multi-office collaboration
- Event and attendance tracking
- Personnel cost attribution
- Survey and analytics
- Document management
- Real-time chat

---

## Entity Relationship Diagram

```
┌─────────────┐
│    User     │──────────────────────┐
└──────┬──────┘                      │
       │ creates                     │ has
       │                             │
       ▼                             ▼
┌─────────────┐              ┌─────────────┐
│  GadPlan    │──── has ───▶ │   Document  │
└──────┬──────┘              └─────────────┘
       │ contains
       │
       ▼                     ┌──────────────┐
┌─────────────┐    linked   │              │
│ GadActivity │◀───────────▶│    Event     │
└──────┬──────┘             └──────┬───────┘
       │                           │
       │ assigned                  │ has
       │                           ▼
       ├──────────────┐    ┌──────────────────┐
       │              │    │ EventAttendance  │
       ▼              ▼    └──────────────────┘
┌───────────┐  ┌─────────────┐
│  Agency   │  │ OfficeUnit  │
└───────────┘  └─────────────┘

       ┌─────────────┐
       │   Survey    │
       └──────┬──────┘
              │ contains
              ▼
       ┌─────────────────┐
       │ SurveyQuestion  │
       └──────┬──────────┘
              │ has
              ▼
       ┌─────────────────┐
       │  SurveyAnswer   │
       └─────────────────┘
```

---

## Core Entities

### 1. **User**

Stores system users including administrators, GAD focal points, and staff.

```prisma
model User {
  id         Int        @id @default(autoincrement())
  email      String     @unique
  password   String     // Hashed password
  firstName  String
  middleName String?
  lastName   String
  suffix     String?
  roleId     Int?
  status     UserStatus @default(Active)
  createdAt  DateTime   @default(now())
  updatedAt  DateTime   @updatedAt
}
```

**Relationships**:
- `role`: Many-to-One with Role
- `createdGadPlans`: One-to-Many with GadPlan (as creator)
- `assignedGadPlans`: One-to-Many with GadPlan (as assignee)
- `approvedGadPlans`: One-to-Many with GadPlan (as approver)
- `sentMessages`: One-to-Many with ChatMessage (as sender)
- `receivedMessages`: One-to-Many with ChatMessage (as receiver)
- `eventAttendances`: One-to-Many with EventAttendance
- `createdEvents`: One-to-Many with Event
- `createdSurveys`: One-to-Many with Survey
- `personnelAttributions`: One-to-Many with PsAttribution

**Indexes**:
- Unique index on `email`

**Status Values**: `Active`, `Inactive`, `Pending`, `Suspended`

---

### 2. **Role**

Defines user roles and permissions.

```prisma
model Role {
  id          Int      @id @default(autoincrement())
  name        String   @unique
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  users       User[]
}
```

**Common Roles**:
- Admin
- GAD Focal Point
- Department Head
- Staff
- Viewer

---

### 3. **GadPlan**

Core entity representing a Gender and Development plan.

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
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
}
```

**Relationships**:
- `creator`: Many-to-One with User
- `assignee`: Many-to-One with User
- `approver`: Many-to-One with User
- `gadActivities`: One-to-Many with GadActivity
- `gadBudgetPlans`: One-to-One with GadBudgetPlan
- `documents`: One-to-Many with Document
- `assessments`: One-to-Many with Assessment

**Status Workflow**:
```
Draft → ForApproval → Approved
                   ↘ ReturnForImprovement → ForApproval
```

**Cascade Delete**: Deleting a GadPlan deletes all related:
- GadActivities
- GadBudgetPlans
- Documents
- Assessments

---

### 4. **GadActivity**

Individual activities within a GAD plan.

```prisma
model GadActivity {
  id                          Int               @id @default(autoincrement())
  gadPlanId                   Int
  activity                    String
  gadIssueOrMandates          String?
  indicatorTarget             String?
  objective                   String?
  timeline                    String?
  budget                      Float
  budgetSourceId              Int?
  aiGenerated                 Boolean           @default(false)
  status                      GadActivityStatus @default(Pending)
  focusType                   FocusType         @default(Client_Focused)
  relevantLguProgramOrProject String?
  createdAt                   DateTime          @default(now())
  updatedAt                   DateTime          @updatedAt
}
```

**Relationships**:
- `gadPlan`: Many-to-One with GadPlan
- `budgetSource`: Many-to-One with BudgetSource
- `relevantAgencies`: Many-to-Many with Agency (via GadActivityAgency)
- `responsibleOfficeUnits`: Many-to-Many with OfficeUnit (via GadActivityOfficeUnit)
- `psAttributions`: One-to-Many with PsAttribution

**Focus Types**:
- `Client_Focused`: Activities targeting external beneficiaries
- `Organization_Focused`: Internal organizational activities

**Status Values**: `Pending`, `Completed`, `Rejected`, `Canceled`

---

### 5. **GadBudgetPlan**

Budget allocation for a GAD plan (1:1 relationship).

```prisma
model GadBudgetPlan {
  id          Int      @id @default(autoincrement())
  gadPlanId   Int      @unique
  totalAmount Float
  remarks     String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

**Constraints**:
- One budget plan per GAD plan (enforced by `@unique` on `gadPlanId`)

---

### 6. **Agency**

Government agencies participating in GAD activities.

```prisma
model Agency {
  id            Int          @id @default(autoincrement())
  name          String       @unique
  description   String?
  status        AgencyStatus @default(Active)
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt
  gadActivities GadActivityAgency[]
}
```

**Status Values**: `Active`, `Inactive`

---

### 7. **OfficeUnit**

Organizational units within the LGU.

```prisma
model OfficeUnit {
  id            Int                     @id @default(autoincrement())
  name          String
  description   String?
  type          OfficeUnitType
  status        OfficeUnitStatus        @default(Active)
  createdAt     DateTime                @default(now())
  updatedAt     DateTime                @updatedAt
  gadActivities GadActivityOfficeUnit[]
}
```

**Types**: 
- `Office`: Larger organizational unit
- `Unit`: Smaller sub-unit

**Status Values**: `Active`, `Inactive`

---

### 8. **BudgetSource**

Funding sources for GAD activities.

```prisma
model BudgetSource {
  id            Int                @id @default(autoincrement())
  name          String
  description   String?
  status        BudgetSourceStatus @default(Active)
  createdAt     DateTime           @default(now())
  updatedAt     DateTime           @updatedAt
  gadActivities GadActivity[]
}
```

**Common Sources**:
- General Fund
- Special Fund
- Foreign Aid
- Grants

---

### 9. **Event**

Training events, seminars, and workshops.

```prisma
model Event {
  id                     Int         @id @default(autoincrement())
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
  status                 EventStatus @default(Scheduled)
  remarks                String?
  allowGuestRegistration Boolean     @default(false)
  registrationLink       String?     @unique
  createdAt              DateTime    @default(now())
  updatedAt              DateTime    @updatedAt
}
```

**Relationships**:
- `creator`: Many-to-One with User
- `attendances`: One-to-Many with EventAttendance

**Indexes**:
- Composite index on `(status, startDateTime)`
- Index on `gadPlanId`
- Index on `gadActivityId`
- Unique index on `registrationLink`

**Status Workflow**:
```
Scheduled → Ongoing → Completed
                   ↘ Cancelled
```

---

### 10. **EventAttendance**

Tracks user and guest attendance at events.

```prisma
model EventAttendance {
  id                Int              @id @default(autoincrement())
  eventId           Int
  userId            Int?              // Null for guests
  isGuest           Boolean          @default(false)
  guestName         String?
  guestEmail        String?
  guestPhone        String?
  guestOrganization String?
  status            AttendanceStatus @default(Registered)
  hoursAttended     Float?
  hourlyRate        Float?
  role              String?
  remarks           String?
  markedAt          DateTime?
  markedBy          Int?
  createdAt         DateTime         @default(now())
  updatedAt         DateTime         @updatedAt
}
```

**Relationships**:
- `event`: Many-to-One with Event
- `user`: Many-to-One with User (nullable)
- `marker`: Many-to-One with User (who marked attendance)
- `psAttribution`: One-to-One with PsAttribution

**Constraints**:
- Unique constraint on `(eventId, userId)` - User can't register twice
- Unique constraint on `(eventId, guestEmail)` - Guest email can't register twice

**Indexes**:
- Index on `(userId, status)`
- Index on `(eventId, status)`
- Index on `isGuest`

**Status Values**: `Registered`, `Attended`, `Absent`, `Cancelled`

---

### 11. **PsAttribution**

Personnel Services attribution for cost tracking.

```prisma
model PsAttribution {
  id                Int                 @id @default(autoincrement())
  personnelId       Int
  gadActivityId     Int?
  eventAttendanceId Int?                @unique
  periodStart       DateTime
  periodEnd         DateTime
  role              String
  allocationRate    Float               // 0.0 to 1.0 (percentage)
  monthlyCost       Float
  hourlyRate        Float?
  hoursWorked       Float?
  isEventBased      Boolean             @default(false)
  totalCompensation Float?
  status            PsAttributionStatus @default(Active)
  remarks           String?
  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt
}
```

**Relationships**:
- `personnel`: Many-to-One with User
- `gadActivity`: Many-to-One with GadActivity
- `eventAttendance`: One-to-One with EventAttendance

**Attribution Types**:
- **Activity-based**: Personnel allocated to GAD activity for a period
- **Event-based**: Personnel compensation based on event attendance

**Status Values**: `Active`, `Inactive`, `Completed`

---

### 12. **Document**

File attachments for GAD plans.

```prisma
model Document {
  id         Int      @id @default(autoincrement())
  gadPlanId  Int
  name       String
  filePath   String
  fileType   String
  uploadedBy Int
  uploadedAt DateTime @default(now())
}
```

**Relationships**:
- `gadPlan`: Many-to-One with GadPlan
- `uploader`: Many-to-One with User

**Cascade Delete**: Deletes when GAD plan is deleted

---

### 13. **Assessment**

Reviews and assessments of GAD plans.

```prisma
model Assessment {
  id         Int      @id @default(autoincrement())
  gadPlanId  Int
  reviewerId Int
  remarks    String?
  rating     Int?     // 1-5 scale
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

**Relationships**:
- `gadPlan`: Many-to-One with GadPlan
- `reviewer`: Many-to-One with User

**Rating Scale**: 1 (Poor) to 5 (Excellent)

---

### 14. **Budget**

Overall organizational budget (singleton pattern).

```prisma
model Budget {
  id          Int      @id @default(1)
  totalAmount Float
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

**Note**: Only one budget record exists (id = 1)

---

### 15. **ReportHistory**

Tracks generated reports.

```prisma
model ReportHistory {
  id           Int          @id @default(autoincrement())
  reportName   String
  reportType   ReportType
  format       ReportFormat
  status       ReportStatus @default(Generating)
  filePath     String?
  fileSize     Int?         // in bytes
  filters      String?      // JSON string
  generatedBy  Int
  errorMessage String?
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt
  downloadAt   DateTime?
}
```

**Report Types**:
- `annual_plan`
- `accomplishment`
- `budget_utilization`
- `quarterly_progress`
- `activity_implementation`

**Formats**: `excel`, `pdf`, `word`

**Status**: `Generating`, `Completed`, `Failed`

---

### 16. **Survey**

Survey management for assessments and evaluations.

```prisma
model Survey {
  id          Int          @id @default(autoincrement())
  title       String
  description String
  surveyType  SurveyType
  status      SurveyStatus @default(Draft)
  startDate   DateTime?
  endDate     DateTime?
  createdBy   Int
  shareLink   String?      @unique
  settings    String?      // JSON settings
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
}
```

**Relationships**:
- `creator`: Many-to-One with User
- `questions`: One-to-Many with SurveyQuestion
- `responses`: One-to-Many with SurveyResponse

**Survey Types**:
- `TrainingNeedsAssessment`
- `ProgramEvaluation`
- `FocalPointAssessment`
- `GenderAudit`
- `CustomSurvey`

**Status Values**: `Draft`, `Active`, `Closed`, `Archived`

**Indexes**:
- Index on `(status, surveyType)`
- Index on `createdBy`
- Unique index on `shareLink`

---

### 17. **SurveyQuestion**

Questions within a survey.

```prisma
model SurveyQuestion {
  id             Int              @id @default(autoincrement())
  surveyId       Int
  questionBankId Int?
  questionText   String
  questionType   QuestionType
  category       QuestionCategory
  options        String?          // JSON for multiple choice options
  isRequired     Boolean          @default(false)
  orderIndex     Int
  settings       String?          // JSON for question-specific settings
  createdAt      DateTime         @default(now())
  updatedAt      DateTime         @updatedAt
}
```

**Relationships**:
- `survey`: Many-to-One with Survey
- `questionBank`: Many-to-One with QuestionBank
- `answers`: One-to-Many with SurveyAnswer

**Question Types**:
- `MultipleChoice`, `Checkbox`, `ShortText`, `LongText`
- `Rating`, `Scale`, `YesNo`, `Dropdown`, `RankingOrder`

**Categories**:
- `Demographics`, `Training`, `WorkEnvironment`
- `GenderSensitivity`, `PolicyAwareness`, `ResourceAllocation`
- `Impact`, `Satisfaction`, `Custom`

**Indexes**:
- Index on `(surveyId, orderIndex)`
- Index on `category`

---

### 18. **SurveyResponse**

Individual survey responses.

```prisma
model SurveyResponse {
  id           Int       @id @default(autoincrement())
  surveyId     Int
  respondentId Int?      // Null for anonymous responses
  isAnonymous  Boolean   @default(false)
  isComplete   Boolean   @default(false)
  ipAddress    String?
  userAgent    String?
  startedAt    DateTime  @default(now())
  completedAt  DateTime?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}
```

**Relationships**:
- `survey`: Many-to-One with Survey
- `answers`: One-to-Many with SurveyAnswer

**Indexes**:
- Index on `(surveyId, isComplete)`
- Index on `respondentId`

---

### 19. **SurveyAnswer**

Individual answers to survey questions.

```prisma
model SurveyAnswer {
  id         Int      @id @default(autoincrement())
  responseId Int
  questionId Int
  answerText String
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

**Relationships**:
- `response`: Many-to-One with SurveyResponse
- `question`: Many-to-One with SurveyQuestion

**Indexes**:
- Index on `responseId`
- Index on `questionId`

---

### 20. **QuestionBank**

Template questions for reuse across surveys.

```prisma
model QuestionBank {
  id           Int              @id @default(autoincrement())
  question     String
  questionType QuestionType
  category     QuestionCategory
  options      String?
  isTemplate   Boolean          @default(true)
  createdBy    Int?
  createdAt    DateTime         @default(now())
  updatedAt    DateTime         @updatedAt
}
```

**Relationships**:
- `usedInQuestions`: One-to-Many with SurveyQuestion

**Indexes**:
- Index on `(category, questionType)`

---

### 21. **ChatMessage**

Real-time messaging between users.

```prisma
model ChatMessage {
  id         Int      @id @default(autoincrement())
  senderId   Int
  receiverId Int
  content    String
  read       Boolean  @default(false)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}
```

**Relationships**:
- `sender`: Many-to-One with User
- `receiver`: Many-to-One with User

**Indexes**:
- Index on `(senderId, receiverId)`
- Index on `(receiverId, read)`

---

## Relationship Entities

### 1. **GadActivityAgency**

Many-to-many relationship between GAD activities and agencies.

```prisma
model GadActivityAgency {
  id            Int         @id @default(autoincrement())
  gadActivityId Int
  agencyId      Int
  createdAt     DateTime    @default(now())
}
```

**Unique Constraint**: `(gadActivityId, agencyId)`

---

### 2. **GadActivityOfficeUnit**

Many-to-many relationship between GAD activities and office units.

```prisma
model GadActivityOfficeUnit {
  id            Int         @id @default(autoincrement())
  gadActivityId Int
  officeUnitId  Int
  createdAt     DateTime    @default(now())
}
```

**Unique Constraint**: `(gadActivityId, officeUnitId)`

---

## Enumerations

### UserStatus
```prisma
enum UserStatus {
  Active
  Inactive
  Pending
  Suspended
}
```

### GadPlanStatus
```prisma
enum GadPlanStatus {
  Draft
  ForApproval
  Approved
  ReturnForImprovement
}
```

### GadActivityStatus
```prisma
enum GadActivityStatus {
  Pending
  Completed
  Rejected
  Canceled
}
```

### FocusType
```prisma
enum FocusType {
  Client_Focused
  Organization_Focused
}
```

### AgencyStatus
```prisma
enum AgencyStatus {
  Active
  Inactive
}
```

### OfficeUnitStatus
```prisma
enum OfficeUnitStatus {
  Active
  Inactive
}
```

### OfficeUnitType
```prisma
enum OfficeUnitType {
  Office
  Unit
}
```

### BudgetSourceStatus
```prisma
enum BudgetSourceStatus {
  Active
  Inactive
}
```

### EventStatus
```prisma
enum EventStatus {
  Scheduled
  Ongoing
  Completed
  Cancelled
}
```

### AttendanceStatus
```prisma
enum AttendanceStatus {
  Registered
  Attended
  Absent
  Cancelled
}
```

### PsAttributionStatus
```prisma
enum PsAttributionStatus {
  Active
  Inactive
  Completed
}
```

### ReportStatus
```prisma
enum ReportStatus {
  Generating
  Completed
  Failed
}
```

### ReportType
```prisma
enum ReportType {
  annual_plan
  accomplishment
  budget_utilization
  quarterly_progress
  activity_implementation
}
```

### ReportFormat
```prisma
enum ReportFormat {
  excel
  pdf
  word
}
```

### SurveyType
```prisma
enum SurveyType {
  TrainingNeedsAssessment
  ProgramEvaluation
  FocalPointAssessment
  GenderAudit
  CustomSurvey
}
```

### SurveyStatus
```prisma
enum SurveyStatus {
  Draft
  Active
  Closed
  Archived
}
```

### QuestionType
```prisma
enum QuestionType {
  MultipleChoice
  Checkbox
  ShortText
  LongText
  Rating
  Scale
  YesNo
  Dropdown
  RankingOrder
}
```

### QuestionCategory
```prisma
enum QuestionCategory {
  Demographics
  Training
  WorkEnvironment
  GenderSensitivity
  PolicyAwareness
  ResourceAllocation
  Impact
  Satisfaction
  Custom
}
```

---

## Database Indexes

### Performance Indexes

**Event**:
- `(status, startDateTime)` - Optimizes event listing by status and date
- `gadPlanId` - Fast lookup of events by GAD plan
- `gadActivityId` - Fast lookup of events by activity

**EventAttendance**:
- `(userId, status)` - User's attendance history
- `(eventId, status)` - Event's attendance roster
- `isGuest` - Quick filtering of guest attendances

**ChatMessage**:
- `(senderId, receiverId)` - Conversation lookup
- `(receiverId, read)` - Unread message queries

**Survey**:
- `(status, surveyType)` - Survey filtering
- `createdBy` - User's created surveys

**SurveyQuestion**:
- `(surveyId, orderIndex)` - Ordered question retrieval
- `category` - Question filtering by category

**SurveyResponse**:
- `(surveyId, isComplete)` - Response statistics
- `respondentId` - User's response history

**SurveyAnswer**:
- `responseId` - Quick answer lookup
- `questionId` - Question analytics

**QuestionBank**:
- `(category, questionType)` - Template search

---

## Cascading Rules

### ON DELETE CASCADE

When a parent record is deleted, related child records are automatically deleted:

**User** ➜ Deletes:
- Created GAD plans
- Created events
- Created surveys
- Sent/received messages
- Event attendances
- Assessments
- Personnel attributions

**GadPlan** ➜ Deletes:
- GAD activities
- GAD budget plan
- Documents
- Assessments

**GadActivity** ➜ Deletes:
- Agency associations (GadActivityAgency)
- Office unit associations (GadActivityOfficeUnit)
- Personnel attributions

**Event** ➜ Deletes:
- Event attendances

**EventAttendance** ➜ Deletes:
- PS attribution (if event-based)

**Survey** ➜ Deletes:
- Survey questions
- Survey responses

**SurveyResponse** ➜ Deletes:
- Survey answers

**SurveyQuestion** ➜ Deletes:
- Survey answers

---

## Database Migrations

### Running Migrations

```bash
# Generate Prisma client
bunx prisma generate

# Create a new migration
bunx prisma migrate dev --name migration_name

# Apply migrations to production
bunx prisma migrate deploy

# Reset database (development only)
bunx prisma migrate reset

# View migration status
bunx prisma migrate status
```

### Seeding

Run database seeding:
```bash
bunx prisma db seed
```

**Seeders** (located in `prisma/seeders/`):
- `role.seeder.ts` - Default roles
- `user.seeder.ts` - Admin user

---

## Best Practices

### 1. **Always Use Transactions**

For operations involving multiple tables:
```typescript
await prisma.$transaction([
  prisma.gadPlan.create({ ... }),
  prisma.gadBudgetPlan.create({ ... }),
  prisma.gadActivity.createMany({ ... })
]);
```

### 2. **Use Select and Include Wisely**

Only fetch what you need:
```typescript
// Good: Select specific fields
const user = await prisma.user.findUnique({
  where: { id: 1 },
  select: { id: true, email: true, firstName: true }
});

// Good: Include only needed relations
const gadPlan = await prisma.gadPlan.findUnique({
  where: { id: 1 },
  include: { gadActivities: true, creator: true }
});
```

### 3. **Utilize Indexes**

Indexes are created for common query patterns. Use them:
```typescript
// Optimized query uses index
const events = await prisma.event.findMany({
  where: { status: 'Scheduled' },
  orderBy: { startDateTime: 'asc' }
});
```

### 4. **Handle Cascading Deletes**

Be aware of cascade rules:
```typescript
// This will delete all related activities, documents, etc.
await prisma.gadPlan.delete({ where: { id: 1 } });
```

### 5. **Use Soft Deletes When Appropriate**

For audit trails, use status instead of delete:
```typescript
// Instead of deleting
await prisma.user.update({
  where: { id: 1 },
  data: { status: 'Inactive' }
});
```

---

## Backup and Recovery

### Backup Database

```bash
pg_dump -U username -d gad_db > backup.sql
```

### Restore Database

```bash
psql -U username -d gad_db < backup.sql
```

---

## Security Considerations

### 1. **Password Hashing**
- User passwords are hashed using bcrypt
- Never store plain text passwords

### 2. **Sensitive Data**
- Email addresses are unique and indexed
- Personal information (names, contact) properly protected

### 3. **Access Control**
- Role-based access via `roleId`
- Status-based filtering for active/inactive records

### 4. **Audit Trail**
- `createdAt` and `updatedAt` timestamps on all entities
- `createdBy`, `uploadedBy`, `generatedBy` fields track responsible users

---

**Last Updated**: February 25, 2026
**Schema Version**: 1.0.0
