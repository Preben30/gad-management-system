# GAD Management System - Server

A **Bun + Express + TypeScript + Prisma** backend for managing Gender and Development (GAD) plans, activities, budgets, and assessments.

## Architecture Overview

### Feature-Driven Structure
All business logic lives in `src/[feature]/`, organized by domain entity:
- **Pattern**: `[feature]/feature.{controller,service,route,schema}.ts`
- **Example**: `user/user.{controller,service,route,schema}.ts`
- Each feature is self-contained with its own routing, validation, business logic, and data access

### Four-Layer Architecture
1. **Route** (`.route.ts`): Express router defining HTTP endpoints
2. **Controller** (`.controller.ts`): Request/response handling, calls service layer
3. **Service** (`.service.ts`): Business logic and Prisma database queries
4. **Schema** (`.schema.ts`): Zod validation schemas and TypeScript types

**Example flow**: `POST /api/users` → `user.route.ts` → `userController.create()` → `userService.create()` → Prisma

### Data Flow Pattern
```typescript
// Routes define endpoints only
router.post("/", userController.create);

// Controllers handle HTTP concerns
const parsed = await createUserSchema.safeParseAsync(req.body);
const user = await userService.create(parsed.data);
res.status(201).json(successResponse("User created", user));

// Services contain ALL business logic and DB access
const user = await prisma.user.create({ data: createData });
```

## Critical Conventions

### Response Format
**Always** use `successResponse()` and `errorResponse()` from `src/util/apiResponse.ts`:
```typescript
import { successResponse, errorResponse } from "../../util/apiResponse.js";

// Success: { success: true, message: "...", data: {...} }
res.json(successResponse("User created successfully", user));

// Error: { success: false, message: "...", error: [{field, message}] }
res.status(400).json(errorResponse("Failed to create user", error));
```
These functions automatically format Zod validation errors and Prisma errors into structured `{ field, message }` arrays.

### Import Extensions
**CRITICAL**: All imports MUST include `.js` extension (even for `.ts` files):
```typescript
import prisma from "../../config/prisma.js";  // ✅ Correct
import { userService } from "./user.service.js";  // ✅ Correct
import type { CreateUserInput } from "./user.schema.js";  // ✅ Correct
```
This is required for ES modules with Node.js/Bun. The build process handles `.ts` → `.js` conversion.

### Prisma Schema Naming
- **Models**: `PascalCase` (e.g., `User`, `GadPlan`)
- **Fields**: `camelCase` in code (e.g., `firstName`)
- **Database columns**: `snake_case` via `@map()` (e.g., `first_name`)
- **Tables**: `snake_case` plural via `@@map()` (e.g., `users`, `gad_plans`)

Use `bun run prisma:format` to auto-format schema with `prisma-case-format`.

### Type Safety with Zod
All request bodies MUST be validated with Zod schemas before service calls:
```typescript
// In schema file
export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  // ...
});

// In controller
const parsed = await createUserSchema.safeParseAsync(req.body);
if (!parsed.success) {
  return res.status(400).json(errorResponse("Invalid input", parsed.error));
}
await userService.create(parsed.data);  // Type-safe
```

### Async Validation in Zod
For database-dependent validation (e.g., checking email uniqueness), use `.superRefine()`:
```typescript
.superRefine(async (data, ctx) => {
  const exists = await userService.emailExists(data.email);
  if (exists) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Email already in use",
      path: ["email"],
    });
  }
})
```

### Entity Relationship Patterns
When returning entities with relations, transform to flat structure:
```typescript
const user = await prisma.user.findUnique({
  where: { id },
  include: { role: { select: { name: true } } },
});
const { role, roleId, ...rest } = user as any;
return { ...rest, roleName: role?.name ?? null };  // Flatten role
```

## Key Workflows

### Development
```bash
bun install              # Install dependencies
bun run dev              # Start with nodemon (auto-reload)
bun run prisma:studio    # Open Prisma GUI for DB inspection
```

### Database Changes
```bash
# 1. Edit prisma/schema.prisma
# 2. Format schema
bun run prisma:format
# 3. Create and apply migration
bun run prisma:migrate   # Creates migration + generates client
# 4. Seed database (optional)
bun run prisma:seed
```

### Code Quality
```bash
bun run lint       # Check with Biome (no auto-fix)
bun run format     # Auto-fix formatting/linting with Biome
```
Biome config enforces: tabs, double quotes, organize imports on save.

## Authentication & Security

### JWT Pattern
- **Access tokens**: 15-minute expiry (for API requests)
- **Refresh tokens**: 7-day expiry (to get new access tokens)
- JWT payload: `{ user_id, full_name, role_name }`
- Tokens generated in `authService.login()` using `util/auth.util.ts`

### Password Handling
**WARNING**: Currently stores plain-text passwords. This is a known security issue.
When implementing hashing:
1. Use bcrypt/argon2 in `user.service.ts` `create()` and `update()`
2. Update `auth.service.ts` `login()` to compare hashed passwords

### Email Notifications
`userInviteMail()` sends credentials on user creation. Configure SMTP in `.env`:
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=your-email@gmail.com
FROM_NAME="GAD Service"
```

## Domain Model Summary

### Core Entities
- **User**: Authentication + profile (links to Role)
- **Role**: Permission groups (e.g., admin, planner)
- **GadPlan**: Main planning entity (Draft → ForApproval → Approved)
- **GadActivity**: Activities within a plan (budget, timeline)
- **GadBudgetPlan**: Budget allocations per plan (links to BudgetSource)
- **Assessment**: Reviews of GAD plans by users
- **Document**: File uploads linked to plans

### Status Enums
- `UserStatus`: Active | Inactive | Pending | Suspended
- `GadPlanStatus`: Draft | ForApproval | Approved | ReturnForImprovement
- `GadActivityStatus`: Pending | Completed | Rejected | Canceled

### Key Relationships
- `User.roleId → Role` (nullable, SetNull on delete)
- `GadPlan.createdBy → User` (Cascade on delete)
- `GadActivity.gadPlanId → GadPlan` (Cascade on delete)
- `GadBudgetPlan.{gadPlanId, budgetSourceId}` (Cascade on delete)

## Environment Setup

Required `.env` variables:
```bash
DATABASE_URL="postgresql://user:pass@localhost:5432/gad_db"
PORT=3000
FRONTEND_URL="http://localhost:5173"
JWT_SECRET="your-secret-key-here"
# SMTP variables (see Email Notifications section)
```

## Common Pitfalls

1. **Missing `.js` extensions**: Build will fail without them in imports
2. **Not validating with Zod**: Always validate request bodies in controllers
3. **Direct Prisma in controllers**: Keep ALL DB queries in service layer
4. **Forgetting Prisma generate**: Run after schema changes or `bun install`
5. **Status defaults**: `User.status` defaults to `Active`, `GadPlan.status` to `Draft`

## Adding New Features

1. Create `src/[feature]/newFeature/` directory
2. Add `newFeature.schema.ts` with Zod schemas
3. Add `newFeature.service.ts` with Prisma queries
4. Add `newFeature.controller.ts` with request handlers
5. Add `newFeature.route.ts` with Express router
6. Register route in `src/server.ts`: `app.use("/api/new-feature", newFeatureRoutes);`

## Tech Stack

- **Runtime**: Bun v1.2.21+
- **Framework**: Express v5
- **Language**: TypeScript (ES2022, NodeNext modules)
- **Database**: PostgreSQL via Prisma ORM
- **Validation**: Zod v4
- **Linter**: Biome v2.2.6
- **Dev Tools**: nodemon, tsx (for running TS directly)
