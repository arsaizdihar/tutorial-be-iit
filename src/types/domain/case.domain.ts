export type CaseStatus = "OPEN" | "CLOSED";

export interface CaseDomain {
  id: number;
  title: string;
  description: string | null;
  status: CaseStatus;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CaseWithEvidenceDomain extends CaseDomain {
  evidence: EvidenceSummary[];
}

export interface EvidenceSummary {
  id: number;
  fileName: string;
  fileType: string;
  status: "UPLOADING" | "PROCESSING" | "READY";
  createdAt: Date;
}

export interface CreateCaseInput {
  title: string;
  description?: string | null;
  status?: CaseStatus;
}

export interface UpdateCaseInput {
  title?: string;
  description?: string | null;
  status?: CaseStatus;
}
