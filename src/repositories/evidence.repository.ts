import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { type Evidence, evidence, type NewEvidence } from "@/db/schema";

async function findAll(userId: string): Promise<Evidence[]> {
  return db.query.evidence.findMany({
    where: eq(evidence.userId, userId),
    orderBy: [desc(evidence.createdAt)],
  });
}

async function findByCaseId(
  caseId: number,
  userId: string,
): Promise<Evidence[]> {
  return db.query.evidence.findMany({
    where: and(eq(evidence.caseId, caseId), eq(evidence.userId, userId)),
    orderBy: [desc(evidence.createdAt)],
  });
}

async function findById(
  id: number,
  userId: string,
): Promise<Evidence | undefined> {
  return db.query.evidence.findFirst({
    where: and(eq(evidence.id, id), eq(evidence.userId, userId)),
  });
}

async function create(data: NewEvidence): Promise<Evidence> {
  const [newEvidence] = await db.insert(evidence).values(data).returning();
  return newEvidence;
}

async function update(
  id: number,
  userId: string,
  data: Partial<NewEvidence>,
): Promise<Evidence | undefined> {
  const existingEvidence = await findById(id, userId);
  if (!existingEvidence) {
    return undefined;
  }

  const [updated] = await db
    .update(evidence)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(evidence.id, id))
    .returning();

  return updated;
}

async function updateStatus(
  id: number,
  status: "UPLOADING" | "PROCESSING" | "READY",
): Promise<Evidence | undefined> {
  const [updated] = await db
    .update(evidence)
    .set({ status, updatedAt: new Date() })
    .where(eq(evidence.id, id))
    .returning();

  return updated;
}

async function remove(id: number, userId: string): Promise<boolean> {
  const existingEvidence = await findById(id, userId);
  if (!existingEvidence) {
    return false;
  }

  await db.delete(evidence).where(eq(evidence.id, id));
  return true;
}

export const evidenceRepository = {
  findAll,
  findByCaseId,
  findById,
  create,
  update,
  updateStatus,
  remove,
};
