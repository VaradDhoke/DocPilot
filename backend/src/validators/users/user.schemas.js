import { mongoIdSchema, optionalTrimmedStringSchema, z } from "../common.schemas.js";

const yearSchema = z.enum(["SE", "TE"]);
const branchSchema = z.enum(["COMPS", "AI&DS", "IT", "MECH", "CHEM", "CIVIL", "CIVIL&INFRA", "EXTC"]);
const divisionSchema = z.enum(["A", "B", "C"]);

export const userIdParamsSchema = z
  .object({
    userId: mongoIdSchema,
  })
  .strict();

export const updateUserProfileBodySchema = z
  .object({
    year: yearSchema.optional(),
    branch: branchSchema.optional(),
    div: divisionSchema.optional(),
    rollNo: optionalTrimmedStringSchema,
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one updatable field is required",
  });

export const approvePromotionBodySchema = z
  .object({
    requestIndex: z.number().int().min(0),
  })
  .strict();
