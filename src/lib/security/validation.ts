import { z } from "zod";

export const emailSchema = z
  .string()
  .email("Please enter a valid email address")
  .min(1, "Email is required")
  .max(255, "Email must be less than 255 characters")
  .transform((email) => email.toLowerCase().trim());

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be less than 128 characters")
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    "Password must contain at least one uppercase letter, one lowercase letter, and one number"
  );

export const nameSchema = z
  .string()
  .min(1, "Name is required")
  .max(100, "Name must be less than 100 characters")
  .regex(/^[a-zA-Z\s'-]+$/, "Name can only contain letters, spaces, hyphens, and apostrophes");

export const phoneSchema = z
  .string()
  .regex(/^\+?[\d\s-()]{7,20}$/, "Please enter a valid phone number")
  .optional()
  .or(z.literal(""));

export const uuidSchema = z.string().uuid("Invalid ID format");

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.string().optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export const dateRangeSchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
});

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: nameSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const updateProfileSchema = z.object({
  name: nameSchema.optional(),
  avatar_url: z.string().url().optional().or(z.literal("")),
  timezone: z.string().optional(),
});

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
  confirmNewPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: "Passwords do not match",
  path: ["confirmNewPassword"],
});

export const createProductSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  description: z.string().min(1).max(5000),
  category: z.enum(["productivity", "creative", "research", "code", "video", "audio"]),
  logo_url: z.string().url().optional().or(z.literal("")),
  image_url: z.string().url().optional().or(z.literal("")),
  features: z.array(z.string()).default([]),
  meta_title: z.string().max(70).optional(),
  meta_description: z.string().max(160).optional(),
  status: z.enum(["draft", "active", "archived"]).default("draft"),
});

export const createSupportTicketSchema = z.object({
  subject: z.string().min(1, "Subject is required").max(200),
  category: z.enum(["billing", "technical", "account", "general", "other"]),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  description: z.string().min(1, "Description is required").max(5000),
});

export const createReferralSchema = z.object({
  email: emailSchema,
});

export const checkoutSchema = z.object({
  product_variant_id: uuidSchema,
  quantity: z.number().int().positive().default(1),
  coupon_code: z.string().optional(),
});

export const webhookSchema = z.object({
  event_name: z.string(),
  data: z.object({
    id: z.string(),
    type: z.string(),
    attributes: z.record(z.unknown()),
  }),
  meta: z.object({
    event_name: z.string(),
    custom_data: z.record(z.unknown()).optional(),
  }).optional(),
});
