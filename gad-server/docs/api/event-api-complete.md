# Event API Documentation with Guest Registration

Complete API documentation for Event management including guest registration feature.

**Base URL:** `/api/event`  
**Authentication:** JWT Bearer token (except guest registration endpoints)

---

## Table of Contents

1. [Event Management APIs (Authenticated)](#event-management-authenticated)
   - [Create Event](#1-create-event)
   - [Get All Events](#2-get-all-events)
   - [Get Event by ID](#3-get-event-by-id)
   - [Update Event](#4-update-event)
   - [Delete Event](#5-delete-event)
   - [Get Event Statistics](#6-get-event-statistics)

2. [Guest Registration APIs (Public)](#guest-registration-public)
   - [Get Event by Registration Link](#7-get-event-by-registration-link-public)
   - [Register as Guest](#8-register-as-guest-public)

3. [Attendance Management](#attendance-management)
   - [Register for Event (User)](#9-register-for-event-authenticated)
   - [Mark Attendance (User)](#10-mark-attendance-authenticated)
   - [Get Event Attendances](#11-get-event-attendances)

---

## Event Management (Authenticated)

All event management endpoints require JWT authentication.

### 1. Create Event

**POST** `/api/event`

Create a new event with optional guest registration capability.

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

#### Request Body

```json
{
  "title": "Gender Sensitivity Training Workshop",
  "description": "2-day training on gender mainstreaming in local governance",
  "gadPlanId": 5,
  "gadActivityId": 12,
  "location": "City Hall Conference Room A",
  "startDateTime": "2025-12-20T09:00:00.000Z",
  "endDateTime": "2025-12-20T17:00:00.000Z",
  "maxAttendees": 50,
  "status": "Scheduled",
  "remarks": "Please bring your ID",
  "allowGuestRegistration": true,
  "registrationLink": "training2025"
}
```

#### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | **Yes** | Event title (1-200 characters) |
| `description` | string | No | Detailed event description |
| `gadPlanId` | number | No | Related GAD Plan ID (must exist) |
| `gadActivityId` | number | No | Related GAD Activity ID (must exist) |
| `location` | string | No | Event venue/location (max 255 chars) |
| `startDateTime` | string | **Yes** | ISO 8601 datetime when event starts |
| `endDateTime` | string | **Yes** | ISO 8601 datetime when event ends (must be after start) |
| `maxAttendees` | number | No | Maximum number of attendees (positive integer) |
| `status` | enum | No | `Scheduled` (default), `Ongoing`, `Completed`, `Cancelled` |
| `remarks` | string | No | Additional notes/instructions |
| `allowGuestRegistration` | boolean | No | Enable public guest registration (default: false) |
| `registrationLink` | string | No | Custom registration link slug (auto-generated if not provided, max 255 chars) |

#### Success Response - 201 Created

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 15,
    "title": "Gender Sensitivity Training Workshop",
    "description": "2-day training on gender mainstreaming in local governance",
    "gadPlanId": 5,
    "gadActivityId": 12,
    "location": "City Hall Conference Room A",
    "startDateTime": "2025-12-20T09:00:00.000Z",
    "endDateTime": "2025-12-20T17:00:00.000Z",
    "durationHours": 8,
    "createdBy": 3,
    "maxAttendees": 50,
    "status": "Scheduled",
    "remarks": "Please bring your ID",
    "allowGuestRegistration": true,
    "registrationLink": "training2025",
    "createdAt": "2025-12-15T10:30:00.000Z",
    "updatedAt": "2025-12-15T10:30:00.000Z",
    "creator": {
      "id": 3,
      "firstName": "Maria",
      "middleName": "Santos",
      "lastName": "Cruz",
      "email": "maria.cruz@lgu.gov.ph",
      "roleName": "GAD Focal Person"
    },
    "attendanceCount": 0,
    "attendedCount": 0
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
      "field": "endDateTime",
      "message": "End date time must be after start date time"
    }
  ]
}
```

**404 - Related Entity Not Found**
```json
{
  "success": false,
  "message": "GAD Plan not found",
  "error": [
    {
      "field": "gadPlanId",
      "message": "GAD Plan with ID 5 does not exist"
    }
  ]
}
```

**401 - Unauthorized**
```json
{
  "success": false,
  "message": "Unauthorized",
  "error": "No authentication token provided"
}
```

---

### 2. Get All Events

**GET** `/api/event`

Retrieve all events with optional filtering.

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
```

#### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | enum | Filter by status: `Scheduled`, `Ongoing`, `Completed`, `Cancelled` |
| `gadPlanId` | number | Filter by GAD Plan ID |
| `gadActivityId` | number | Filter by GAD Activity ID |
| `startDateFrom` | string | Filter events starting from this date (ISO 8601) |
| `startDateTo` | string | Filter events starting before this date (ISO 8601) |
| `createdBy` | number | Filter by creator user ID |

#### Example Request

```bash
GET /api/event?status=Scheduled&gadPlanId=5&startDateFrom=2025-12-01T00:00:00.000Z
```

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 15,
      "title": "Gender Sensitivity Training Workshop",
      "description": "2-day training on gender mainstreaming",
      "gadPlanId": 5,
      "gadActivityId": 12,
      "location": "City Hall Conference Room A",
      "startDateTime": "2025-12-20T09:00:00.000Z",
      "endDateTime": "2025-12-20T17:00:00.000Z",
      "durationHours": 8,
      "createdBy": 3,
      "maxAttendees": 50,
      "status": "Scheduled",
      "remarks": "Please bring your ID",
      "allowGuestRegistration": true,
      "registrationLink": "training2025",
      "createdAt": "2025-12-15T10:30:00.000Z",
      "updatedAt": "2025-12-15T10:30:00.000Z",
      "creator": {
        "id": 3,
        "firstName": "Maria",
        "middleName": "Santos",
        "lastName": "Cruz",
        "email": "maria.cruz@lgu.gov.ph",
        "roleName": "GAD Focal Person"
      },
      "attendanceCount": 32,
      "attendedCount": 28
    }
  ]
}
```

---

### 3. Get Event by ID

**GET** `/api/event/:id`

Retrieve a specific event by ID.

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
```

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | number | Event ID |

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 15,
    "title": "Gender Sensitivity Training Workshop",
    "description": "2-day training on gender mainstreaming",
    "gadPlanId": 5,
    "gadActivityId": 12,
    "location": "City Hall Conference Room A",
    "startDateTime": "2025-12-20T09:00:00.000Z",
    "endDateTime": "2025-12-20T17:00:00.000Z",
    "durationHours": 8,
    "createdBy": 3,
    "maxAttendees": 50,
    "status": "Scheduled",
    "remarks": "Please bring your ID",
    "allowGuestRegistration": true,
    "registrationLink": "training2025",
    "createdAt": "2025-12-15T10:30:00.000Z",
    "updatedAt": "2025-12-15T10:30:00.000Z",
    "creator": {
      "id": 3,
      "firstName": "Maria",
      "middleName": "Santos",
      "lastName": "Cruz",
      "email": "maria.cruz@lgu.gov.ph",
      "roleName": "GAD Focal Person"
    },
    "attendanceCount": 32,
    "attendedCount": 28
  }
}
```

#### Error Responses

**404 - Not Found**
```json
{
  "success": false,
  "message": "Event not found",
  "error": null
}
```

---

### 4. Update Event

**PUT** `/api/event/:id`

Update an existing event. Can enable/disable guest registration.

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | number | Event ID |

#### Request Body

All fields are optional. Only include fields you want to update.

```json
{
  "title": "Updated Gender Sensitivity Training",
  "maxAttendees": 100,
  "allowGuestRegistration": true,
  "registrationLink": "gender-training-2025"
}
```

#### Special Behavior - Registration Link Generation

- If `allowGuestRegistration` is set to `true` and no `registrationLink` is provided:
  - System automatically generates a unique 8-character random link
  - Example: `"a3f8k2m9"`
  
- If event already has a `registrationLink`, it won't be overwritten unless explicitly provided

- If `allowGuestRegistration` is set to `false`, existing `registrationLink` is retained but registration becomes inactive

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 15,
    "title": "Updated Gender Sensitivity Training",
    "description": "2-day training on gender mainstreaming",
    "gadPlanId": 5,
    "gadActivityId": 12,
    "location": "City Hall Conference Room A",
    "startDateTime": "2025-12-20T09:00:00.000Z",
    "endDateTime": "2025-12-20T17:00:00.000Z",
    "durationHours": 8,
    "createdBy": 3,
    "maxAttendees": 100,
    "status": "Scheduled",
    "remarks": "Please bring your ID",
    "allowGuestRegistration": true,
    "registrationLink": "gender-training-2025",
    "createdAt": "2025-12-15T10:30:00.000Z",
    "updatedAt": "2025-12-15T11:45:00.000Z",
    "creator": {
      "id": 3,
      "firstName": "Maria",
      "middleName": "Santos",
      "lastName": "Cruz",
      "email": "maria.cruz@lgu.gov.ph",
      "roleName": "GAD Focal Person"
    },
    "attendanceCount": 32,
    "attendedCount": 28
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
      "field": "maxAttendees",
      "message": "Max attendees must be positive"
    }
  ]
}
```

**404 - Not Found**
```json
{
  "success": false,
  "message": "Event not found",
  "error": null
}
```

---

### 5. Delete Event

**DELETE** `/api/event/:id`

Delete an event and all its attendances (cascade).

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
```

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | number | Event ID |

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

#### Error Responses

**404 - Not Found**
```json
{
  "success": false,
  "message": "Event not found",
  "error": null
}
```

---

### 6. Get Event Statistics

**GET** `/api/event/statistics`

Retrieve overall event statistics.

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
```

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Event statistics retrieved successfully",
  "data": {
    "totalEvents": 45,
    "scheduledEvents": 12,
    "ongoingEvents": 3,
    "completedEvents": 28,
    "cancelledEvents": 2,
    "totalAttendances": 1250,
    "averageAttendanceRate": 85.5
  }
}
```

---

## Guest Registration (Public)

These endpoints are **publicly accessible** (no authentication required).

### 7. Get Event by Registration Link (PUBLIC)

**GET** `/api/event-attendance/register/:registrationLink`

Retrieve event details using a public registration link. No authentication required.

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `registrationLink` | string | The unique registration link (e.g., "training2025") |

#### Example Request

```bash
GET /api/event-attendance/register/training2025
```

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Event details fetched successfully",
  "data": {
    "id": 15,
    "title": "Gender Sensitivity Training Workshop",
    "description": "2-day training on gender mainstreaming in local governance",
    "location": "City Hall Conference Room A",
    "startDateTime": "2025-12-20T09:00:00.000Z",
    "endDateTime": "2025-12-20T17:00:00.000Z",
    "durationHours": 8,
    "maxAttendees": 50,
    "status": "Scheduled",
    "allowGuestRegistration": true,
    "currentAttendees": 32,
    "availableSlots": 18
  }
}
```

#### Field Descriptions (Response)

| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Event ID |
| `title` | string | Event title |
| `description` | string | Event description |
| `location` | string | Event venue |
| `startDateTime` | string | When event starts (ISO 8601) |
| `endDateTime` | string | When event ends (ISO 8601) |
| `durationHours` | number | Event duration in hours |
| `maxAttendees` | number | Maximum capacity (null = unlimited) |
| `status` | string | Current event status |
| `allowGuestRegistration` | boolean | Whether guest registration is enabled |
| `currentAttendees` | number | Total registrations (users + guests) |
| `availableSlots` | number | Remaining slots (null if unlimited) |

#### Error Responses

**404 - Event Not Found or Closed**
```json
{
  "success": false,
  "message": "Event not found or registration is closed",
  "error": "Invalid registration link"
}
```

This error occurs when:
- Registration link doesn't exist
- `allowGuestRegistration` is `false`
- Event has been deleted

---

### 8. Register as Guest (PUBLIC)

**POST** `/api/event-attendance/register/:registrationLink`

Register for an event as a guest/external participant. No authentication required.

#### URL Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `registrationLink` | string | The unique registration link (e.g., "training2025") |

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
  "remarks": "Interested in gender mainstreaming best practices"
}
```

#### Field Descriptions

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `guestName` | string | **Yes** | 1-255 characters |
| `guestEmail` | string | **Yes** | Valid email format |
| `guestPhone` | string | No | Max 50 characters |
| `guestOrganization` | string | No | Max 255 characters |
| `role` | string | No | Max 100 characters (e.g., "Participant", "Observer") |
| `remarks` | string | No | Any length |

#### Success Response - 201 Created

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "id": 125,
    "eventId": 15,
    "userId": null,
    "isGuest": true,
    "guestName": "Juan Dela Cruz",
    "guestEmail": "juan.delacruz@external.org",
    "guestPhone": "+63 912 345 6789",
    "guestOrganization": "External Partner NGO",
    "status": "Registered",
    "hoursAttended": null,
    "hourlyRate": null,
    "role": "Participant",
    "remarks": "Interested in gender mainstreaming best practices",
    "markedAt": null,
    "markedBy": null,
    "createdAt": "2025-12-15T12:30:00.000Z",
    "updatedAt": "2025-12-15T12:30:00.000Z",
    "event": {
      "title": "Gender Sensitivity Training Workshop",
      "startDateTime": "2025-12-20T09:00:00.000Z",
      "location": "City Hall Conference Room A"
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

This occurs when:
- Event status is not `Scheduled`
- `allowGuestRegistration` is `false`
- Event doesn't exist

**404 - Event Not Found**
```json
{
  "success": false,
  "message": "Registration failed",
  "error": "Event not found or registration is closed"
}
```

---

## Attendance Management

### 9. Register for Event (Authenticated)

**POST** `/api/event-attendance/register`

Register for an event as a logged-in user (personnel).

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

#### Request Body

```json
{
  "eventId": 15,
  "role": "Facilitator",
  "remarks": "Will prepare training materials"
}
```

#### Success Response - 201 Created

```json
{
  "success": true,
  "message": "Successfully registered for event",
  "data": {
    "id": 126,
    "eventId": 15,
    "userId": 3,
    "isGuest": false,
    "guestName": null,
    "guestEmail": null,
    "guestPhone": null,
    "guestOrganization": null,
    "status": "Registered",
    "role": "Facilitator",
    "remarks": "Will prepare training materials",
    "createdAt": "2025-12-15T13:00:00.000Z",
    "event": {
      "id": 15,
      "title": "Gender Sensitivity Training Workshop",
      "startDateTime": "2025-12-20T09:00:00.000Z"
    },
    "user": {
      "id": 3,
      "firstName": "Maria",
      "lastName": "Cruz",
      "email": "maria.cruz@lgu.gov.ph"
    }
  }
}
```

---

### 10. Mark Attendance (Authenticated)

**POST** `/api/event-attendance/mark`

Mark attendance for an event (creates PS Attribution for personnel, but NOT for guests).

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

#### Request Body

```json
{
  "eventId": 15,
  "hoursAttended": 8,
  "hourlyRate": 150.50,
  "role": "Facilitator",
  "remarks": "Facilitated all sessions"
}
```

#### Success Response - 201 Created

```json
{
  "success": true,
  "message": "Attendance marked successfully. PS Attribution created.",
  "data": {
    "id": 126,
    "eventId": 15,
    "userId": 3,
    "status": "Attended",
    "hoursAttended": 8,
    "hourlyRate": 150.50,
    "role": "Facilitator",
    "markedAt": "2025-12-20T17:30:00.000Z",
    "markedBy": 3,
    "psAttributionCreated": true,
    "totalCompensation": 1204.00
  }
}
```

#### Important Notes

- **Personnel (isGuest = false)**: PS Attribution record is created automatically
- **Guests (isGuest = true)**: PS Attribution is **NOT** created (skipped by design)
- If user hasn't registered, this endpoint registers AND marks attendance
- If already registered, updates status to "Attended"

---

### 11. Get Event Attendances

**GET** `/api/event-attendance/event/:eventId`

Get all attendances for an event (includes both personnel and guests).

#### Request Headers
```
Authorization: Bearer <JWT_TOKEN>
```

#### Success Response - 200 OK

```json
{
  "success": true,
  "message": "Attendances retrieved successfully",
  "data": [
    {
      "id": 126,
      "eventId": 15,
      "userId": 3,
      "isGuest": false,
      "status": "Attended",
      "hoursAttended": 8,
      "hourlyRate": 150.50,
      "role": "Facilitator",
      "user": {
        "id": 3,
        "firstName": "Maria",
        "lastName": "Cruz",
        "email": "maria.cruz@lgu.gov.ph",
        "roleName": "GAD Focal Person"
      },
      "psAttributionCreated": true,
      "totalCompensation": 1204.00
    },
    {
      "id": 125,
      "eventId": 15,
      "userId": null,
      "isGuest": true,
      "guestName": "Juan Dela Cruz",
      "guestEmail": "juan.delacruz@external.org",
      "guestPhone": "+63 912 345 6789",
      "guestOrganization": "External Partner NGO",
      "status": "Registered",
      "hoursAttended": null,
      "role": "Participant",
      "psAttributionCreated": false,
      "totalCompensation": null
    }
  ]
}
```

---

## Key Design Decisions

### 🎯 Guest vs. Personnel Distinction

| Feature | Personnel (Registered Users) | Guest (External Participants) |
|---------|----------------------------|-------------------------------|
| **Authentication** | Required (JWT) | Not required |
| **Registration** | Via authenticated endpoint | Via public link |
| **Unique Identifier** | `userId` | `guestEmail` |
| **Self-mark Attendance** | ✅ Yes | ❌ No (admin must mark) |
| **PS Attribution** | ✅ Created automatically | ❌ Never created |
| **Cost Tracking** | ✅ Yes (hourly rate × hours) | ❌ No |
| **Profile Access** | ✅ Full access | ❌ No login |

### 🔒 Security Considerations

1. **Rate Limiting**: Add rate limiting to guest registration endpoints to prevent spam
2. **Email Verification**: Consider adding email verification for guests
3. **CAPTCHA**: Implement CAPTCHA on public forms
4. **Link Expiry**: Consider adding expiry dates to registration links

### ⚠️ Important Constraints

1. **Unique Constraints**:
   - One registration per user per event (`eventId + userId`)
   - One registration per guest email per event (`eventId + guestEmail`)
   
2. **Status Validation**:
   - Guest registration only allowed when event status is `Scheduled`
   - `allowGuestRegistration` must be `true`

3. **Capacity Management**:
   - `maxAttendees` applies to both personnel and guests combined
   - Registration fails when capacity reached

---

## Full Registration Flow Example

### Step 1: Admin Creates Event with Guest Registration

```bash
POST /api/event
Authorization: Bearer <ADMIN_JWT>
Content-Type: application/json

{
  "title": "Gender Sensitivity Training",
  "startDateTime": "2025-12-20T09:00:00.000Z",
  "endDateTime": "2025-12-20T17:00:00.000Z",
  "maxAttendees": 50,
  "allowGuestRegistration": true
}

# Response includes: "registrationLink": "a3f8k2m9"
```

### Step 2: Share Public Link

Admin shares link with external partners:
```
https://your-domain.com/register/a3f8k2m9
```

### Step 3: Guest Visits Link

```bash
GET /api/event-attendance/register/a3f8k2m9

# Returns event details with available slots
```

### Step 4: Guest Registers

```bash
POST /api/event-attendance/register/a3f8k2m9
Content-Type: application/json

{
  "guestName": "Juan Dela Cruz",
  "guestEmail": "juan@external.org",
  "guestPhone": "+63 912 345 6789",
  "guestOrganization": "Partner NGO"
}

# Guest receives confirmation (status: "Registered")
```

### Step 5: Admin Marks Guest Attendance (After Event)

```bash
PUT /api/event-attendance/125
Authorization: Bearer <ADMIN_JWT>
Content-Type: application/json

{
  "status": "Attended"
}

# Guest marked as attended, but NO PS Attribution created
```

---

## Testing Examples

### cURL - Create Event with Guest Registration

```bash
curl -X POST http://localhost:3000/api/event \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Gender Training 2025",
    "startDateTime": "2025-12-20T09:00:00.000Z",
    "endDateTime": "2025-12-20T17:00:00.000Z",
    "allowGuestRegistration": true,
    "maxAttendees": 100
  }'
```

### cURL - Get Event Info (Public)

```bash
curl -X GET http://localhost:3000/api/event-attendance/register/a3f8k2m9
```

### cURL - Register as Guest (Public)

```bash
curl -X POST http://localhost:3000/api/event-attendance/register/a3f8k2m9 \
  -H "Content-Type: application/json" \
  -d '{
    "guestName": "Juan Dela Cruz",
    "guestEmail": "juan@external.org",
    "guestPhone": "+63 912 345 6789",
    "guestOrganization": "External Partner NGO"
  }'
```

### JavaScript - Full Guest Registration Flow

```javascript
// 1. Fetch event details
const getEventInfo = async (registrationLink) => {
  const response = await fetch(
    `http://localhost:3000/api/event-attendance/register/${registrationLink}`
  );
  const data = await response.json();
  
  if (data.success) {
    console.log(`Event: ${data.data.title}`);
    console.log(`Available Slots: ${data.data.availableSlots}`);
  }
  
  return data;
};

// 2. Register as guest
const registerAsGuest = async (registrationLink, guestInfo) => {
  const response = await fetch(
    `http://localhost:3000/api/event-attendance/register/${registrationLink}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(guestInfo)
    }
  );
  
  const data = await response.json();
  
  if (data.success) {
    alert('Registration successful! Check your email for details.');
  } else {
    alert(`Registration failed: ${data.error}`);
  }
  
  return data;
};

// Usage
await getEventInfo('a3f8k2m9');
await registerAsGuest('a3f8k2m9', {
  guestName: 'Juan Dela Cruz',
  guestEmail: 'juan@external.org',
  guestPhone: '+63 912 345 6789',
  guestOrganization: 'External Partner NGO',
  role: 'Participant'
});
```

---

**Last Updated:** December 15, 2025  
**API Version:** 1.0  
**Feature Status:** ✅ Implemented and Tested
