import { z } from "zod";

export const createCaseRequestDto = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(1000, "Description too long").optional(),
  status: z.enum(["OPEN", "CLOSED"]).optional().default("OPEN"),
});

export type CreateCaseRequestDto = z.infer<typeof createCaseRequestDto>;

export const updateCaseRequestDto = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().max(1000).nullable().optional(),
  status: z.enum(["OPEN", "CLOSED"]).optional(),
});

export type UpdateCaseRequestDto = z.infer<typeof updateCaseRequestDto>;

export const caseIdParamDto = z.object({
  id: z.coerce.number().int().positive("Invalid case ID"),
});

export type CaseIdParamDto = z.infer<typeof caseIdParamDto>;
