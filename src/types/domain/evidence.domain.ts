export type EvidenceStatus = "UPLOADING" | "PROCESSING" | "READY";

export interface EvidenceDomain {
  id: number;
  caseId: number;
  fileKey: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  status: EvidenceStatus;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePresignedUrlInput {
  caseId: number;
  fileName: string;
  fileType: string;
  fileSize?: number;
}

export interface PresignedUrlResult {
  uploadUrl: string;
  fileKey: string;
  expiresIn: number;
  evidenceId: number;
}
