import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { protectRoute, uploadRateLimiter } from "@/middlewares";
import { evidenceService } from "@/services/evidence.service";
import type { EvidenceDomain, PresignedUrlResult } from "@/types/domain";
import {
  createPresignedUrlRequestDto,
  evidenceCaseIdParamDto,
  evidenceIdParamDto,
} from "@/types/dtos";

function toEvidenceResponse(domain: EvidenceDomain) {
  return {
    id: domain.id,
    caseId: domain.caseId,
    fileName: domain.fileName,
    fileType: domain.fileType,
    fileSize: domain.fileSize,
    status: domain.status,
    createdAt: domain.createdAt,
    updatedAt: domain.updatedAt,
  };
}

function toPresignedUrlResponse(result: PresignedUrlResult) {
  return {
    uploadUrl: result.uploadUrl,
    fileKey: result.fileKey,
    expiresIn: result.expiresIn,
    evidenceId: result.evidenceId,
  };
}

export const evidenceRouter = new Hono()
  .use("/*", protectRoute)
  .post(
    "/presigned-url",
    uploadRateLimiter,
    zValidator("json", createPresignedUrlRequestDto),
    async (c) => {
      const user = c.get("user");
      const body = c.req.valid("json");

      try {
        const presignedUrl = await evidenceService.createPresignedUrl(
          user.id,
          body
        );
        return c.json(
          { success: true, data: toPresignedUrlResponse(presignedUrl) },
          201
        );
      } catch (error) {
        return c.json(
          {
            success: false,
            error: "Bad Request",
            message:
              error instanceof Error
                ? error.message
                : "Failed to generate presigned URL",
          },
          400
        );
      }
    }
  )
  .get(
    "/case/:caseId",
    zValidator("param", evidenceCaseIdParamDto),
    async (c) => {
      const user = c.get("user");
      const { caseId } = c.req.valid("param");

      try {
        const evidenceList = await evidenceService.getEvidenceByCaseId(
          caseId,
          user.id
        );
        return c.json({
          success: true,
          data: evidenceList.map(toEvidenceResponse),
        });
      } catch (error) {
        return c.json(
          {
            success: false,
            error: "Not Found",
            message:
              error instanceof Error ? error.message : "Failed to get evidence",
          },
          404
        );
      }
    }
  )
  .get("/:id", zValidator("param", evidenceIdParamDto), async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");

    const evidence = await evidenceService.getEvidenceById(id, user.id);

    if (!evidence) {
      return c.json(
        { success: false, error: "Not Found", message: "Evidence not found" },
        404
      );
    }

    return c.json({ success: true, data: toEvidenceResponse(evidence) });
  })
  .get("/:id/download", zValidator("param", evidenceIdParamDto), async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");

    const downloadUrl = await evidenceService.getDownloadUrl(id, user.id);

    if (!downloadUrl) {
      return c.json(
        { success: false, error: "Not Found", message: "Evidence not found" },
        404
      );
    }

    return c.json({ success: true, data: { downloadUrl } });
  })
  .post(
    "/:id/confirm-upload",
    zValidator("param", evidenceIdParamDto),
    async (c) => {
      const user = c.get("user");
      const { id } = c.req.valid("param");

      try {
        const evidence = await evidenceService.confirmUpload(id, user.id);

        if (!evidence) {
          return c.json(
            {
              success: false,
              error: "Not Found",
              message: "Evidence not found",
            },
            404
          );
        }

        return c.json({
          success: true,
          data: toEvidenceResponse(evidence),
          message: "Upload confirmed. Evidence is now being processed.",
        });
      } catch (error) {
        return c.json(
          {
            success: false,
            error: "Bad Request",
            message:
              error instanceof Error
                ? error.message
                : "Failed to confirm upload",
          },
          400
        );
      }
    }
  )
  .delete("/:id", zValidator("param", evidenceIdParamDto), async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");

    const deleted = await evidenceService.deleteEvidence(id, user.id);

    if (!deleted) {
      return c.json(
        { success: false, error: "Not Found", message: "Evidence not found" },
        404
      );
    }

    return c.json({ success: true, message: "Evidence deleted successfully" });
  });
