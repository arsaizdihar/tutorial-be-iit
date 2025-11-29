import { and, desc, eq } from "drizzle-orm";
import { db, type Transaction } from "@/db";
import { type Evidence, evidence, type NewEvidence } from "@/db/schema";

async function findAll(userId: string, tx?: Transaction): Promise<Evidence[]> {
  return (tx ?? db).query.evidence.findMany({
    where: eq(evidence.userId, userId),
    orderBy: [desc(evidence.createdAt)],
  });
}

async function findByCaseId(
  caseId: number,
  userId: string,
  tx?: Transaction
): Promise<Evidence[]> {
  return (tx ?? db).query.evidence.findMany({
    where: and(eq(evidence.caseId, caseId), eq(evidence.userId, userId)),
    orderBy: [desc(evidence.createdAt)],
  });
}

async function findById(
  id: number,
  userId: string,
  tx?: Transaction
): Promise<Evidence | undefined> {
  return (tx ?? db).query.evidence.findFirst({
    where: and(eq(evidence.id, id), eq(evidence.userId, userId)),
  });
}

async function create(data: NewEvidence, tx?: Transaction): Promise<Evidence> {
  const [newEvidence] = await (tx ?? db)
    .insert(evidence)
    .values(data)
    .returning();
  return newEvidence;
}

async function update(
  id: number,
  userId: string,
  data: Partial<NewEvidence>,
  tx?: Transaction
): Promise<Evidence | undefined> {
  const existingEvidence = await findById(id, userId, tx);
  if (!existingEvidence) {
    return undefined;
  }

  const [updated] = await (tx ?? db)
    .update(evidence)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(evidence.id, id))
    .returning();

  return updated;
}

async function updateStatus(
  id: number,
  status: "UPLOADING" | "PROCESSING" | "READY",
  tx?: Transaction
): Promise<Evidence | undefined> {
  const [updated] = await (tx ?? db)
    .update(evidence)
    .set({ status, updatedAt: new Date() })
    .where(eq(evidence.id, id))
    .returning();

  return updated;
}

async function remove(
  id: number,
  userId: string,
  tx?: Transaction
): Promise<boolean> {
  return (tx ?? db).transaction(async (innerTx) => {
    const existingEvidence = await findById(id, userId, innerTx);
    if (!existingEvidence) {
      return false;
    }

    await innerTx.delete(evidence).where(eq(evidence.id, id));
    return true;
  });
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
