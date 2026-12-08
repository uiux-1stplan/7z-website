import { z } from "zod";

// Module 02: Order Approval
export const OrderActionSchema = z.object({
  orderId: z.coerce.number().positive(),
  action: z.enum(["approve", "reject"]),
  notes: z.string().optional()
});

// Module 03: Catalog Product
export const CatalogProductSchema = z.object({
  id: z.string().min(2).max(100),
  nameEn: z.string().min(2),
  nameAr: z.string().min(2),
  priceUsd: z.coerce.number().min(0),
  originalPriceUsd: z.coerce.number().min(0).optional().nullable(),
  capacity: z.coerce.number().int().min(1).default(500),
  isActive: z.boolean().default(true),
  whopUrl: z.string().url().optional().nullable().or(z.literal("")),
  detailUrl: z.string().optional().nullable(),
  deliveryNoteEn: z.string().optional().nullable(),
  deliveryNoteAr: z.string().optional().nullable()
});

// Module 04: Promo Engine
export const PromoCodeSchema = z.object({
  code: z.string().min(2).max(30).regex(/^[A-Z0-9_-]+$/, "Code must contain only uppercase letters, numbers, and dashes"),
  discountPercent: z.coerce.number().int().min(0).max(100).default(0),
  discountAmount: z.coerce.number().min(0).default(0),
  discountType: z.enum(["percentage", "fixed"]).default("percentage"),
  commissionPercent: z.coerce.number().int().min(0).max(100).default(0),
  affiliateName: z.string().optional().default(""),
  maxRedemptions: z.coerce.number().int().min(0).default(100),
  expiresAt: z.string().optional().nullable(),
  status: z.enum(["active", "disabled"]).default("active")
});

// Module 05: Academy Builder
export const CourseSchema = z.object({
  slug: z.string().min(2).max(100),
  titleAr: z.string().min(2),
  titleEn: z.string().min(2),
  descriptionAr: z.string().optional().default(""),
  descriptionEn: z.string().optional().default(""),
  priceUsd: z.coerce.number().min(0).default(0),
  storageSourceType: z.enum(["youtube", "gdrive", "mixed"]).default("mixed"),
  driveFolderUrl: z.string().url().optional().nullable().or(z.literal("")),
  isPublished: z.boolean().default(false),
  alsoListInMarketplace: z.boolean().optional().default(false),
  whopUrl: z.string().url().optional().nullable().or(z.literal(""))
});

export const LessonSchema = z.object({
  courseId: z.string().uuid(),
  moduleOrder: z.coerce.number().int().min(1).default(1),
  moduleTitle: z.string().min(1),
  lessonOrder: z.coerce.number().int().min(1).default(1),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  descriptionEn: z.string().optional().default(""),
  descriptionAr: z.string().optional().default(""),
  summary: z.string().optional().default(""),
  sourceType: z.enum(["youtube", "gdrive"]),
  sourceId: z.string().min(1),
  durationLabel: z.string().optional().default(""),
  resourcesJson: z.array(z.object({
    title: z.string(),
    url: z.string().url(),
    type: z.string().optional()
  })).default([]),
  captionsJson: z.array(z.object({
    lang: z.string(),
    label: z.string(),
    url: z.string().url()
  })).default([]),
  isFreePreview: z.boolean().default(false)
});

// Module 06: Student Management
export const StudentUpdateSchema = z.object({
  studentId: z.string().uuid(),
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  courseIds: z.array(z.string().uuid()).default([]),
  resetSession: z.boolean().optional().default(false),
  triggerPasswordReset: z.boolean().optional().default(false)
});

// Module 07: Talent Hub Action
export const TalentActionSchema = z.object({
  applicationId: z.coerce.number().positive(),
  action: z.enum(["approve", "reject"]),
  commissionRate: z.coerce.number().int().min(10).max(50).default(20),
  customPromoCode: z.string().optional()
});

// Module 08: Lead / Waitlist Delete
export const LeadActionSchema = z.object({
  id: z.coerce.number().positive(),
  type: z.enum(["lead", "waitlist", "registration"]),
  action: z.enum(["delete", "export"])
});

// Module 09: Client Projects & Private Access Vault
export const ClientProjectSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2),
  clientName: z.string().min(2),
  initiativeCode: z.string().optional().default(""),
  repoUrl: z.string().url().optional().nullable().or(z.literal("")),
  domainUrl: z.string().url().optional().nullable().or(z.literal("")),
  milestoneStatus: z.enum(["PLANNING", "IN_PROGRESS", "ACTIVE", "FINAL_REVIEW", "DELIVERED"]).default("IN_PROGRESS"),
  contractValueUsd: z.coerce.number().min(0).default(0),
  deliveryDate: z.string().optional().nullable(),
  notes: z.string().optional().default("")
});

export const ClientAccountSchema = z.object({
  clientKey: z.string().optional(),
  displayName: z.string().min(2).max(120),
  username: z.string().min(3).max(64).regex(/^[A-Za-z0-9._-]+$/, "Client ID must contain only letters, numbers, ., _ and -"),
  company: z.string().max(160).optional().default(""),
  password: z.string().min(8).max(200).optional(),
  status: z.enum(["active", "disabled"]).default("active")
});

export const ClientFilePermissionSchema = z.object({
  clientKey: z.string().min(1),
  fileId: z.string().uuid(),
  allowPreview: z.boolean().optional(),
  allowDownload: z.boolean().optional(),
  canView: z.boolean().optional(),
  canDownload: z.boolean().optional()
});

export const ClientFileUploadSchema = z.object({
  originalName: z.string().min(1).max(255),
  fileBase64: z.string().min(1),
  contentType: z.string().default("application/octet-stream"),
  description: z.string().optional().default(""),
  clientKey: z.string().optional().nullable()
});
