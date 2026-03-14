import { z } from "zod";

export const mongoIdSchema = z
  .string()
  .trim()
  .regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ObjectId");

export const nonEmptyStringSchema = z.string().trim().min(1, "Field is required");

export const optionalTrimmedStringSchema = z.string().trim().min(1).optional();

export { z };
