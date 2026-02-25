import * as z from "zod";

// user
export const userStatusSchema = z.union([
  z.literal("Active"),
  z.literal("Inactive"),
  z.literal("Invited"),
  z.literal("Suspended"),
]);

export type UserStatus = z.infer<typeof userStatusSchema>;

export const userRoleSchema = z.union([
  z.literal("GAD Head"),
  z.literal("Secretariat"),
  z.literal("Tech Work Group"),
  z.literal("Executive Committee"),
  z.literal("Chairperson"),
]);

export const userSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  password: z.string().optional(), // Don't expose password in frontend typically
  firstName: z.string(),
  middleName: z.string().nullable(),
  lastName: z.string(),
  suffix: z.string().nullable(),
  status: userStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  roleId: z.number().optional(),
  roleName: userRoleSchema.optional(), // Keep for backward compatibility
  role: z
    .object({
      name: z.string(),
    })
    .optional(),
});
export type User = z.infer<typeof userSchema>;

export const userListSchema = z.array(userSchema);

export const budgetSourceStatusSchema = z.union([
  z.literal("Active"),
  z.literal("Inactive"),
]);
export type BudgetSourceStatus = z.infer<typeof budgetSourceStatusSchema>;

export const budgetSourceSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable().optional(),
  status: budgetSourceStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});
export type BudgetSource = z.infer<typeof budgetSourceSchema>;

export const budgetSourceListSchema = z.array(budgetSourceSchema);

export const gadPlanStatusSchema = z.union([
  z.literal("Draft"),
  z.literal("ForApproval"),
  z.literal("Approved"),
  z.literal("ReturnForImprovement"),
]);
export type GadPlanStatus = z.infer<typeof gadPlanStatusSchema>;

export const gadPlanSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullable().optional(),
  createdBy: z.union([z.string(), z.number()]), // Can be user ID (number) or full name (string)
  status: gadPlanStatusSchema,
  year: z.number(),
  isAiGenerated: z.boolean(),
  assignedTo: z.union([z.string(), z.number()]).nullable().optional(),
  approvedBy: z.union([z.string(), z.number()]).nullable().optional(),
  approvalDate: z.coerce.date().nullable().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  // New nested user objects from API
  creator: z
    .object({
      firstName: z.string(),
      middleName: z.string().nullable().optional(),
      lastName: z.string(),
      suffix: z.string().nullable().optional(),
    })
    .optional(),
  assignee: z
    .object({
      firstName: z.string(),
      middleName: z.string().nullable().optional(),
      lastName: z.string(),
      suffix: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  approver: z
    .object({
      firstName: z.string(),
      middleName: z.string().nullable().optional(),
      lastName: z.string(),
      suffix: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
});
export type GadPlan = z.infer<typeof gadPlanSchema>;

export const gadPlanListSchema = z.array(gadPlanSchema);

// Office Unit
export const officeUnitStatusSchema = z.union([
  z.literal("Active"),
  z.literal("Inactive"),
]);
export type OfficeUnitStatus = z.infer<typeof officeUnitStatusSchema>;

export const officeUnitTypeSchema = z.union([
  z.literal("Office"),
  z.literal("Unit"),
]);
export type OfficeUnitType = z.infer<typeof officeUnitTypeSchema>;

export const officeUnitSchema = z.object({
  id: z.number(),
  name: z.string(),
  type: officeUnitTypeSchema,
  description: z.string().nullable().optional(),
  status: officeUnitStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  // optional relations
  users: z.array(userSchema).optional(),
});
export type OfficeUnit = z.infer<typeof officeUnitSchema>;

export const officeUnitListSchema = z.array(officeUnitSchema);

// Agency
export const agencyStatusSchema = z.union([
  z.literal("Active"),
  z.literal("Inactive"),
]);
export type AgencyStatus = z.infer<typeof agencyStatusSchema>;

export const agencySchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable().optional(),
  status: agencyStatusSchema,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});
export type Agency = z.infer<typeof agencySchema>;

export const agencyListSchema = z.array(agencySchema);

// GAD Activity
export const gadActivityStatusSchema = z.union([
  z.literal("Pending"),
  z.literal("InProgress"),
  z.literal("Completed"),
  z.literal("Cancelled"),
]);
export type GadActivityStatus = z.infer<typeof gadActivityStatusSchema>;

export const gadActivityFocusTypeSchema = z.union([
  z.literal("Client_Focused"),
  z.literal("Organization_Focused"),
]);
export type GadActivityFocusType = z.infer<typeof gadActivityFocusTypeSchema>;

export const gadActivitySchema = z.object({
  id: z.number(),
  gadPlanId: z.number(), // Foreign key to GAD Plan
  activity: z.string(),
  gadIssueOrMandates: z.string().nullable().optional(),
  objective: z.string().nullable().optional(),
  indicator_target: z.string().nullable().optional(),
  budget: z.number().nullable().optional(),
  aiGenerated: z.boolean(),
  status: gadActivityStatusSchema,
  focusType: gadActivityFocusTypeSchema,
  relevantLguProgramOrProject: z.string().nullable().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  // optional relations
  plan: gadPlanSchema.optional(),
});
export type GadActivity = z.infer<typeof gadActivitySchema>;

export const gadActivityListSchema = z.array(gadActivitySchema);

// Document
export const documentTypeSchema = z.union([
  z.literal("report"),
  z.literal("plan"),
  z.literal("assessment"),
  z.literal("policy"),
  z.literal("other"),
]);
export type DocumentType = z.infer<typeof documentTypeSchema>;

export const documentStatusSchema = z.union([
  z.literal("active"),
  z.literal("archived"),
]);
export type DocumentStatus = z.infer<typeof documentStatusSchema>;

export const documentSchema = z.object({
  id: z.string(),
  planId: z.string().nullable().optional(),
  title: z.string(),
  description: z.string().nullable().optional(),
  type: documentTypeSchema,
  fileUrl: z.string(),
  fileName: z.string(),
  fileSize: z.number(), // in bytes
  mimeType: z.string(),
  uploadedBy: z.string(),
  status: documentStatusSchema,
  tags: z.array(z.string()).optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  // optional relations
  uploader: userSchema.optional(),
  plan: gadPlanSchema.optional(),
});
export type Document = z.infer<typeof documentSchema>;

export const documentListSchema = z.array(documentSchema);
