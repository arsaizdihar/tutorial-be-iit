import { and, desc, eq } from "drizzle-orm";
import { db, type Transaction } from "@/db";
import {
  type Case,
  type CaseWithEvidence,
  cases,
  type NewCase,
} from "@/db/schema";

async function findAll(userId: string, tx?: Transaction): Promise<Case[]> {
  return (tx ?? db).query.cases.findMany({
    where: eq(cases.userId, userId),
    orderBy: [desc(cases.createdAt)],
  });
}

async function findById(
  id: number,
  userId: string,
  tx?: Transaction
): Promise<Case | undefined> {
  return (tx ?? db).query.cases.findFirst({
    where: and(eq(cases.id, id), eq(cases.userId, userId)),
  });
}

async function findByIdWithEvidence(
  id: number,
  userId: string,
  tx?: Transaction
): Promise<CaseWithEvidence | undefined> {
  return (tx ?? db).query.cases.findFirst({
    where: and(eq(cases.id, id), eq(cases.userId, userId)),
    with: { evidence: true },
  });
}

async function create(data: NewCase, tx?: Transaction): Promise<Case> {
  const [newCase] = await (tx ?? db).insert(cases).values(data).returning();
  return newCase;
}

async function update(
  id: number,
  userId: string,
  data: Partial<NewCase>,
  tx?: Transaction
): Promise<Case | undefined> {
  const [updated] = await (tx ?? db)
    .update(cases)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(cases.id, id), eq(cases.userId, userId)))
    .returning();

  return updated;
}

async function remove(
  id: number,
  userId: string,
  tx?: Transaction
): Promise<boolean> {
  return (tx ?? db).transaction(async (innerTx) => {
    const existingCase = await findById(id, userId, innerTx);
    if (!existingCase) {
      return false;
    }

    await innerTx.delete(cases).where(eq(cases.id, id));
    return true;
  });
}

export const casesRepository = {
  findAll,
  findById,
  findByIdWithEvidence,
  create,
  update,
  remove,
};
