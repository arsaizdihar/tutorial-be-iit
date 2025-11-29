import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { protectRoute } from "@/middlewares";
import { casesService } from "@/services/cases.service";
import type { CaseDomain, CaseWithEvidenceDomain } from "@/types/domain";
import {
  caseIdParamDto,
  createCaseRequestDto,
  updateCaseRequestDto,
} from "@/types/dtos";

function toCaseResponse(domain: CaseDomain) {
  return {
    id: domain.id,
    title: domain.title,
    description: domain.description,
    status: domain.status,
    createdAt: domain.createdAt,
    updatedAt: domain.updatedAt,
  };
}

function toCaseWithEvidenceResponse(domain: CaseWithEvidenceDomain) {
  return {
    id: domain.id,
    title: domain.title,
    description: domain.description,
    status: domain.status,
    createdAt: domain.createdAt,
    updatedAt: domain.updatedAt,
    evidence: domain.evidence.map((e) => ({
      id: e.id,
      fileName: e.fileName,
      fileType: e.fileType,
      status: e.status,
      createdAt: e.createdAt,
    })),
  };
}

export const casesRouter = new Hono()
  .use("/*", protectRoute)
  .get("/", async (c) => {
    const user = c.get("user");
    const cases = await casesService.getAllCases(user.id);

    return c.json({
      success: true,
      data: cases.map(toCaseResponse),
    });
  })
  .get("/:id", zValidator("param", caseIdParamDto), async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");

    const caseWithEvidence = await casesService.getCaseWithEvidence(
      id,
      user.id
    );

    if (!caseWithEvidence) {
      return c.json(
        { success: false, error: "Not Found", message: "Case not found" },
        404
      );
    }

    return c.json({
      success: true,
      data: toCaseWithEvidenceResponse(caseWithEvidence),
    });
  })
  .post("/", zValidator("json", createCaseRequestDto), async (c) => {
    const user = c.get("user");
    const body = c.req.valid("json");

    const newCase = await casesService.createCase(user.id, body);

    return c.json({ success: true, data: toCaseResponse(newCase) }, 201);
  })
  .patch(
    "/:id",
    zValidator("param", caseIdParamDto),
    zValidator("json", updateCaseRequestDto),
    async (c) => {
      const user = c.get("user");
      const { id } = c.req.valid("param");
      const body = c.req.valid("json");

      const updatedCase = await casesService.updateCase(id, user.id, body);

      if (!updatedCase) {
        return c.json(
          { success: false, error: "Not Found", message: "Case not found" },
          404
        );
      }

      return c.json({ success: true, data: toCaseResponse(updatedCase) });
    }
  )
  .delete("/:id", zValidator("param", caseIdParamDto), async (c) => {
    const user = c.get("user");
    const { id } = c.req.valid("param");

    const deleted = await casesService.deleteCase(id, user.id);

    if (!deleted) {
      return c.json(
        { success: false, error: "Not Found", message: "Case not found" },
        404
      );
    }

    return c.json({ success: true, message: "Case deleted successfully" });
  });
