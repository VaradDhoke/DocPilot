import { nonEmptyStringSchema, optionalTrimmedStringSchema, z } from "../common.schemas.js";

const yearSchema = z.enum(["SE", "TE"]);
const branchSchema = z.enum(["COMPS", "AI&DS", "IT", "MECH", "CHEM", "CIVIL", "CIVIL&INFRA", "EXTC"]);
const divisionSchema = z.enum(["A", "B", "C"]);

export const registerBodySchema = z
  .object({
    username: nonEmptyStringSchema,
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    year: yearSchema.optional(),
    branch: branchSchema.optional(),
    div: divisionSchema.optional(),
    rollNo: optionalTrimmedStringSchema,
  })
  .strict();

export const loginBodySchema = z
  .object({
    email: z.string().trim().email("Invalid email address"),
    password: nonEmptyStringSchema,
  })
  .strict();
