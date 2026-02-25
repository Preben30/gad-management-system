# Event Guest Registration API

Allow non-registered users (guests/external participants) to register for events and track their attendance without being added to the user system or PS Attribution.

**Base URL:** `/api/event`

---

## Database Schema Changes Required

### 1. Update Event Model

Add field to enable/disable guest registration:

```prisma
model Event {
  id                  Int               @id @default(autoincrement())
  title               String
  description         String?
  gadPlanId           Int?              @map("gad_plan_id")
  gadActivityId       Int?              @map("gad_activity_id")
  location            String?
  startDateTime       DateTime          @map("start_date_time")
  endDateTime         DateTime          @map("end_date_time")
  durationHours       Float             @map("duration_hours")
  createdBy           Int               @map("created_by")
  maxAttendees        Int?              @map("max_attendees")
  status              EventStatus       @default(Scheduled)
  remarks             String?
  allowGuestRegistration Boolean        @default(false) @map("allow_guest_registration")  // NEW
  registrationLink    String?           @unique @map("registration_link")                  // NEW
  createdAt           DateTime          @default(now()) @map("created_at")
  updatedAt           DateTime          @updatedAt @map("updated_at")
  attendances         EventAttendance[]
  creator             User              @relation("EventCreator", fields: [createdBy], references: [id], onDelete: Cascade)

  @@index([status, startDateTime])
  @@index([gadPlanId])
  @@index([gadActivityId])
  @@map("events")
}
```

### 2. Update EventAttendance Model

Make userId optional and add guest information fields:

```prisma
model EventAttendance {
  id            Int              @id @default(autoincrement())
  eventId       Int              @map("event_id")
  userId        Int?             @map("user_id")                    // NOW OPTIONAL
  
  // Guest information (for non-registered users)
  isGuest       Boolean          @default(false) @map("is_guest")  // NEW
  guestName     String?          @map("guest_name")                // NEW
  guestEmail    String?          @map("guest_email")               // NEW
  guestPhone    String?          @map("guest_phone")               // NEW
  guestOrganization String?      @map("guest_organization")        // NEW
  
  status        AttendanceStatus @default(Registered)
  hoursAttended Float?           @map("hours_attended")
  hourlyRate    Float?           @map("hourly_rate")
  role          String?
  remarks       String?
  markedAt      DateTime?        @map("marked_at")
  markedBy      Int?             @map("marked_by")
  createdAt     DateTime         @default(now()) @map("created_at")
  updatedAt     DateTime         @updatedAt @map("updated_at")
  event         Event            @relation(fields: [eventId], references: [id], onDelete: Cascade)
  marker        User?            @relation("AttendanceMarker", fields: [markedBy], references: [id])
  user          User?            @relation("UserAttendances", fields: [userId], references: [id], onDelete: Cascade) // NOW OPTIONAL
  psAttribution PsAttribution?   @relation("AttendanceAttribution")

  @@unique([eventId, userId])
  @@unique([eventId, guestEmail])  // NEW - Prevent duplicate guest registrations
  @@index([userId, status])
  @@index([eventId, status])
  @@index([isGuest])                // NEW
  @@map("event_attendances")
}
```

### 3. Migration SQL

```sql
-- Step 1: Add new columns to events table
ALTER TABLE events 
ADD COLUMN allow_guest_registration BOOLEAN DEFAULT FALSE,
ADD COLUMN registration_link VARCHAR(255) UNIQUE;

-- Step 2: Make user_id nullable in event_attendances
ALTER TABLE event_attendances 
ALTER COLUMN user_id DROP NOT NULL;

-- Step 3: Add guest information columns to event_attendances
ALTER TABLE event_attendances
ADD COLUMN is_guest BOOLEAN DEFAULT FALSE,
ADD COLUMN guest_name VARCHAR(255),
ADD COLUMN guest_email VARCHAR(255),
ADD COLUMN guest_phone VARCHAR(50),
ADD COLUMN guest_organization VARCHAR(255);

-- Step 4: Create unique constraint for guest email per event
CREATE UNIQUE INDEX idx_event_guest_email 
ON event_attendances(event_id, guest_email) 
WHERE guest_email IS NOT NULL;

-- Step 5: Add index for guest lookups
CREATE INDEX idx_event_attendances_is_guest ON event_attendances(is_guest);
```

---

## API Endpoints

### 1. Get Event by Registration Link (Public)

**GET** `/api/event/register/:registrationLink`

Get event details for guest registration (no authentication required).

#### Request

```bash
GET /api/event/register/abc123xyz
```

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Event details fetched successfully",
  "data": {
    "id": 5,
    "title": "Gender Sensitivity Training Workshop",
    "description": "2-day training on gender mainstreaming",
    "location": "City Hall Conference Room",
    "startDateTime": "2025-12-20T09:00:00.000Z",
    "endDateTime": "2025-12-20T17:00:00.000Z",
    "durationHours": 8,
    "maxAttendees": 50,
    "currentAttendees": 32,
    "availableSlots": 18,
    "status": "Scheduled",
    "allowGuestRegistration": true
  }
}
```

#### Error Responses

```json
// 404 - Event not found or not open for registration
{
  "success": false,
  "message": "Event not found or registration is closed",
  "error": "Invalid registration link"
}
```

---

### 2. Register as Guest (Public)

**POST** `/api/event/register/:registrationLink`

Register for an event as a guest/external participant (no authentication required).

#### Request Headers
```
Content-Type: application/json
```

#### Request Body

```json
{
  "guestName": "Juan Dela Cruz",
  "guestEmail": "juan.delacruz@external.org",
  "guestPhone": "+63 912 345 6789",
  "guestOrganization": "External Partner NGO",
  "role": "Participant",
  "remarks": "Interested in gender mainstreaming"
}
```

#### Field Validations

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `guestName` | string | Yes | 1-255 characters |
| `guestEmail` | string | Yes | Valid email format |
| `guestPhone` | string | No | Max 50 characters |
| `guestOrganization` | string | No | Max 255 characters |
| `role` | string | No | Max 100 characters |
| `remarks` | string | No | Any length |

#### Success Response - 201 Created

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "id": 125,
    "eventId": 5,
    "isGuest": true,
    "guestName": "Juan Dela Cruz",
    "guestEmail": "juan.delacruz@external.org",
    "guestPhone": "+63 912 345 6789",
    "guestOrganization": "External Partner NGO",
    "status": "Registered",
    "role": "Participant",
    "remarks": "Interested in gender mainstreaming",
    "createdAt": "2025-12-15T10:30:00.000Z",
    "event": {
      "title": "Gender Sensitivity Training Workshop",
      "startDateTime": "2025-12-20T09:00:00.000Z",
      "location": "City Hall Conference Room"
    }
  }
}
```

#### Error Responses

**400 - Validation Error**
```json
{
  "success": false,
  "message": "Invalid input data",
  "error": [
    {
      "field": "guestEmail",
      "message": "Valid email is required"
    }
  ]
}
```

**400 - Already Registered**
```json
{
  "success": false,
  "message": "Registration failed",
  "error": "You have already registered for this event"
}
```

**400 - Event Full**
```json
{
  "success": false,
  "message": "Registration failed",
  "error": "Event has reached maximum capacity"
}
```

**400 - Registration Closed**
```json
{
  "success": false,
  "message": "Registration failed",
  "error": "Event registration is closed or event has already ended"
}
```

---

### 3. Update Event - Enable Guest Registration (Authenticated)

**PUT** `/api/event/:id`

Update event to enable guest registration and generate registration link.

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

#### Request Body

```json
{
  "allowGuestRegistration": true,
  "maxAttendees": 100
}
```

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 5,
    "title": "Gender Sensitivity Training Workshop",
    "allowGuestRegistration": true,
    "registrationLink": "abc123xyz",
    "fullRegistrationUrl": "https://api.gadims.cloud/event/register/abc123xyz",
    "maxAttendees": 100,
    "currentAttendees": 32
  }
}
```

---

### 4. Get Event Attendees with Guests (Authenticated)

**GET** `/api/event/:id/attendances`

Get all attendees including registered users and guests.

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Attendances fetched successfully",
  "data": {
    "total": 35,
    "registered": 32,
    "guests": 3,
    "personnel": [
      {
        "id": 101,
        "isGuest": false,
        "userId": 15,
        "userName": "Maria Santos",
        "userEmail": "maria.santos@lgu.gov.ph",
        "status": "Attended",
        "hoursAttended": 8,
        "role": "Facilitator",
        "markedAt": "2025-12-20T17:00:00.000Z"
      }
    ],
    "guestAttendees": [
      {
        "id": 125,
        "isGuest": true,
        "guestName": "Juan Dela Cruz",
        "guestEmail": "juan.delacruz@external.org",
        "guestPhone": "+63 912 345 6789",
        "guestOrganization": "External Partner NGO",
        "status": "Registered",
        "role": "Participant",
        "createdAt": "2025-12-15T10:30:00.000Z"
      }
    ]
  }
}
```

---

## Implementation Files

### 1. Schema File: `eventAttendance.schema.ts`

```typescript
import { z } from "zod";

// Guest Registration Schema
export const guestRegisterSchema = z.object({
  guestName: z
    .string()
    .min(1, "Guest name is required")
    .max(255, "Name must be 255 characters or less"),
  guestEmail: z
    .string()
    .email("Valid email is required"),
  guestPhone: z
    .string()
    .max(50, "Phone must be 50 characters or less")
    .optional(),
  guestOrganization: z
    .string()
    .max(255, "Organization must be 255 characters or less")
    .optional(),
  role: z
    .string()
    .max(100, "Role must be 100 characters or less")
    .optional(),
  remarks: z.string().optional(),
});

export type GuestRegisterInput = z.infer<typeof guestRegisterSchema>;
```

### 2. Service File: `eventAttendance.service.ts`

```typescript
// Register guest for event
async registerGuest(registrationLink: string, data: GuestRegisterInput) {
  // 1. Find event by registration link
  const event = await prisma.event.findUnique({
    where: { registrationLink },
    include: {
      _count: {
        select: { attendances: true }
      }
    }
  });

  if (!event) {
    throw new Error("Event not found or registration is closed");
  }

  if (!event.allowGuestRegistration) {
    throw new Error("Guest registration is not allowed for this event");
  }

  if (event.status !== "Scheduled") {
    throw new Error("Event registration is closed");
  }

  // Check if event is full
  if (event.maxAttendees && event._count.attendances >= event.maxAttendees) {
    throw new Error("Event has reached maximum capacity");
  }

  // Check if guest already registered (by email)
  const existingRegistration = await prisma.eventAttendance.findFirst({
    where: {
      eventId: event.id,
      guestEmail: data.guestEmail,
      isGuest: true
    }
  });

  if (existingRegistration) {
    throw new Error("You have already registered for this event");
  }

  // Create guest attendance record
  const attendance = await prisma.eventAttendance.create({
    data: {
      eventId: event.id,
      isGuest: true,
      guestName: data.guestName,
      guestEmail: data.guestEmail,
      guestPhone: data.guestPhone,
      guestOrganization: data.guestOrganization,
      role: data.role,
      remarks: data.remarks,
      status: "Registered"
    },
    include: {
      event: {
        select: {
          title: true,
          startDateTime: true,
          location: true
        }
      }
    }
  });

  return attendance;
}

// Get event by registration link
async getEventByRegistrationLink(registrationLink: string) {
  const event = await prisma.event.findUnique({
    where: { registrationLink },
    select: {
      id: true,
      title: true,
      description: true,
      location: true,
      startDateTime: true,
      endDateTime: true,
      durationHours: true,
      maxAttendees: true,
      status: true,
      allowGuestRegistration: true,
      _count: {
        select: { attendances: true }
      }
    }
  });

  if (!event || !event.allowGuestRegistration) {
    return null;
  }

  return {
    ...event,
    currentAttendees: event._count.attendances,
    availableSlots: event.maxAttendees 
      ? event.maxAttendees - event._count.attendances 
      : null
  };
}
```

### 3. Controller File: `eventAttendance.controller.ts`

```typescript
// Get event by registration link (public)
getEventByLink: async (req: Request, res: Response) => {
  try {
    const { registrationLink } = req.params;
    const event = await eventAttendanceService.getEventByRegistrationLink(registrationLink);
    
    if (!event) {
      return res.status(404).json(
        errorResponse("Event not found or registration is closed", "Invalid registration link")
      );
    }
    
    res.json(successResponse("Event details fetched successfully", event));
  } catch (error) {
    res.status(500).json(errorResponse("Failed to fetch event", error));
  }
},

// Register as guest (public)
registerAsGuest: async (req: Request, res: Response) => {
  try {
    const { registrationLink } = req.params;
    const parsed = await guestRegisterSchema.safeParseAsync(req.body);
    
    if (!parsed.success) {
      return res.status(400).json(errorResponse("Invalid input data", parsed.error));
    }
    
    const attendance = await eventAttendanceService.registerGuest(
      registrationLink,
      parsed.data
    );
    
    res.status(201).json(successResponse("Registration successful", attendance));
  } catch (error) {
    res.status(400).json(errorResponse("Registration failed", error));
  }
}
```

### 4. Route File: `eventAttendance.route.ts`

```typescript
// Public routes (no authentication)
router.get("/register/:registrationLink", eventAttendanceController.getEventByLink);
router.post("/register/:registrationLink", eventAttendanceController.registerAsGuest);
```

---

## Important Notes

### ✅ Guest Attendees Benefits

1. **No User Account Required**: External participants don't need to create accounts
2. **Simple Registration**: Just name, email, and organization
3. **Attendance Tracking**: Guests can be marked as attended/absent
4. **No PS Attribution**: Guests are automatically excluded from personnel attribution reports
5. **Email-based Uniqueness**: Same email cannot register twice for the same event

### ⚠️ Limitations for Guest Attendees

1. **Cannot self-mark attendance**: Admin must mark them as attended
2. **No PS Attribution**: Won't appear in personnel cost reports (by design)
3. **No login access**: Cannot view their registration history
4. **Limited to single event**: Each registration is event-specific

### 🔒 Security Considerations

1. **Rate Limiting**: Add rate limiting to prevent spam registrations
2. **Email Verification**: Consider adding email verification for guests
3. **CAPTCHA**: Add CAPTCHA to prevent bot registrations
4. **Link Expiry**: Consider adding expiry to registration links

---

## Testing Examples

### cURL - Get Event Info (Public)

```bash
curl -X GET http://localhost:3000/api/event/register/abc123xyz
```

### cURL - Register as Guest (Public)

```bash
curl -X POST http://localhost:3000/api/event/register/abc123xyz \
  -H "Content-Type: application/json" \
  -d '{
    "guestName": "Juan Dela Cruz",
    "guestEmail": "juan.delacruz@external.org",
    "guestPhone": "+63 912 345 6789",
    "guestOrganization": "External Partner NGO",
    "role": "Participant"
  }'
```

### JavaScript - Guest Registration Form

```javascript
const registerAsGuest = async (registrationLink, formData) => {
  try {
    const response = await fetch(
      `http://localhost:3000/api/event/register/${registrationLink}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          guestName: formData.name,
          guestEmail: formData.email,
          guestPhone: formData.phone,
          guestOrganization: formData.organization,
          role: formData.role
        })
      }
    );
    
    const data = await response.json();
    
    if (data.success) {
      alert('Registration successful! Check your email for details.');
    } else {
      alert('Registration failed: ' + data.error);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

---

**Last Updated:** December 15, 2025  
**Feature Status:** 🟡 Requires Database Migration  
**Priority:** High - Enables external participant tracking
