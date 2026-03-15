import { mongoIdSchema, nonEmptyStringSchema, optionalTrimmedStringSchema, z } from "../common.schemas.js";

const volunteersSchema = z
  .array(mongoIdSchema, "Volunteers must be an array of valid user ids")
  .min(1, "Volunteers must contain at least one user id");

export const activityIdParamsSchema = z
  .object({
    activityId: mongoIdSchema,
  })
  .strict();

export const activityDeleteParamsSchema = z
  .object({
    id: mongoIdSchema,
  })
  .strict();

export const registerActivityBodySchema = z
  .object({
    activityName: nonEmptyStringSchema,
    activityDate: nonEmptyStringSchema,
    volunteers: volunteersSchema.optional(),
    photosLink: optionalTrimmedStringSchema.optional(),
    hrs: optionalTrimmedStringSchema.optional(),
  })
  .strict();

export const updateActivityBodySchema = z
  .object({
    activityName: nonEmptyStringSchema.optional(),
    activityDate: nonEmptyStringSchema.optional(),
    photosLink: optionalTrimmedStringSchema.optional(),
    hrs: optionalTrimmedStringSchema.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one updatable field is required",
  });

export const activityVolunteersBodySchema = z
  .object({
    volunteers: volunteersSchema,
  })
  .strict();
