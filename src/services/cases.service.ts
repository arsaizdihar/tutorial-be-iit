import type { NewCase } from "@/db/schema";
import { casesRepository } from "@/repositories/cases.repository";
import type {
  CaseDomain,
  CaseWithEvidenceDomain,
  CreateCaseInput,
  UpdateCaseInput,
} from "@/types/domain";

async function getAllCases(userId: string): Promise<CaseDomain[]> {
  return casesRepository.findAll(userId);
}

async function getCaseById(
  id: number,
  userId: string,
): Promise<CaseDomain | null> {
  const caseEntity = await casesRepository.findById(id, userId);
  return caseEntity ?? null;
}

async function getCaseWithEvidence(
  id: number,
  userId: string,
): Promise<CaseWithEvidenceDomain | null> {
  const caseEntity = await casesRepository.findByIdWithEvidence(id, userId);
  return caseEntity ?? null;
}

async function createCase(
  userId: string,
  input: CreateCaseInput,
): Promise<CaseDomain> {
  const newCaseEntity: NewCase = {
    title: input.title,
    description: input.description ?? null,
    status: input.status ?? "OPEN",
    userId,
  };

  return casesRepository.create(newCaseEntity);
}

async function updateCase(
  id: number,
  userId: string,
  input: UpdateCaseInput,
): Promise<CaseDomain | null> {
  const existingCase = await casesRepository.findById(id, userId);
  if (!existingCase) {
    return null;
  }

  const updateData: Partial<NewCase> = {};
  if (input.title !== undefined) updateData.title = input.title;
  if (input.description !== undefined)
    updateData.description = input.description;
  if (input.status !== undefined) updateData.status = input.status;

  const updated = await casesRepository.update(id, userId, updateData);
  return updated ?? null;
}

async function deleteCase(id: number, userId: string): Promise<boolean> {
  return casesRepository.remove(id, userId);
}

export const casesService = {
  getAllCases,
  getCaseById,
  getCaseWithEvidence,
  createCase,
  updateCase,
  deleteCase,
};
