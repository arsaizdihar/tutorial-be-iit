import { z } from "zod";

export const createPresignedUrlRequestDto = z.object({
  caseId: z.number().int().positive("Invalid case ID"),
  fileName: z.string().min(1, "File name is required").max(255),
  fileType: z.string().min(1, "File type is required"),
  fileSize: z.number().int().positive().optional(),
});

export type CreatePresignedUrlRequestDto = z.infer<
  typeof createPresignedUrlRequestDto
>;

export const evidenceIdParamDto = z.object({
  id: z.coerce.number().int().positive("Invalid evidence ID"),
});

export type EvidenceIdParamDto = z.infer<typeof evidenceIdParamDto>;

export const evidenceCaseIdParamDto = z.object({
  caseId: z.coerce.number().int().positive("Invalid case ID"),
});

export type EvidenceCaseIdParamDto = z.infer<typeof evidenceCaseIdParamDto>;
