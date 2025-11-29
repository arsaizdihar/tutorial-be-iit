import type { NewEvidence } from "@/db/schema";
import {
  generatePresignedDownloadUrl,
  generatePresignedUploadUrl,
} from "@/lib/s3";
import {
  broadcastEvidenceProcessing,
  broadcastEvidenceReady,
} from "@/lib/websocket";
import { casesRepository } from "@/repositories/cases.repository";
import { evidenceRepository } from "@/repositories/evidence.repository";
import type {
  CreatePresignedUrlInput,
  EvidenceDomain,
  PresignedUrlResult,
} from "@/types/domain";

async function getEvidenceByCaseId(
  caseId: number,
  userId: string,
): Promise<EvidenceDomain[]> {
  const caseItem = await casesRepository.findById(caseId, userId);
  if (!caseItem) {
    throw new Error("Case not found or access denied");
  }

  return evidenceRepository.findByCaseId(caseId, userId);
}

async function getEvidenceById(
  id: number,
  userId: string,
): Promise<EvidenceDomain | null> {
  const evidence = await evidenceRepository.findById(id, userId);
  return evidence ?? null;
}

async function createPresignedUrl(
  userId: string,
  input: CreatePresignedUrlInput,
): Promise<PresignedUrlResult> {
  const { caseId, fileName, fileType, fileSize } = input;

  const caseItem = await casesRepository.findById(caseId, userId);
  if (!caseItem) {
    throw new Error("Case not found or access denied");
  }

  const { uploadUrl, fileKey, expiresIn } = await generatePresignedUploadUrl({
    caseId,
    fileName,
    fileType,
    userId,
  });

  const newEvidenceEntity: NewEvidence = {
    caseId,
    fileKey,
    fileName,
    fileType,
    fileSize: fileSize ?? 0,
    status: "UPLOADING",
    userId,
  };

  const evidence = await evidenceRepository.create(newEvidenceEntity);

  return {
    uploadUrl,
    fileKey,
    expiresIn,
    evidenceId: evidence.id,
  };
}

async function getDownloadUrl(
  evidenceId: number,
  userId: string,
): Promise<string | null> {
  const evidence = await evidenceRepository.findById(evidenceId, userId);
  if (!evidence) {
    return null;
  }

  return generatePresignedDownloadUrl(evidence.fileKey);
}

async function confirmUpload(
  evidenceId: number,
  userId: string,
): Promise<EvidenceDomain | null> {
  const evidence = await evidenceRepository.findById(evidenceId, userId);
  if (!evidence) {
    return null;
  }

  if (evidence.status !== "UPLOADING") {
    throw new Error(
      `Cannot confirm upload: evidence is already ${evidence.status}`,
    );
  }

  const updated = await evidenceRepository.updateStatus(
    evidenceId,
    "PROCESSING",
  );

  if (updated) {
    broadcastEvidenceProcessing(evidenceId);
  }

  // Mock background task - simulate processing (5 seconds)
  setTimeout(async () => {
    try {
      await evidenceRepository.updateStatus(evidenceId, "READY");
      broadcastEvidenceReady(evidenceId);
      console.log(`[Evidence] Evidence ${evidenceId} is now READY`);
    } catch (error) {
      console.error(
        `[Evidence] Error processing evidence ${evidenceId}:`,
        error,
      );
    }
  }, 5000);

  return updated ?? null;
}

async function deleteEvidence(
  evidenceId: number,
  userId: string,
): Promise<boolean> {
  return evidenceRepository.remove(evidenceId, userId);
}

export const evidenceService = {
  getEvidenceByCaseId,
  getEvidenceById,
  createPresignedUrl,
  getDownloadUrl,
  confirmUpload,
  deleteEvidence,
};
