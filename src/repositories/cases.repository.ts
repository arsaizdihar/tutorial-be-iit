import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  type Case,
  type CaseWithEvidence,
  cases,
  type NewCase,
} from "@/db/schema";

async function findAll(userId: string): Promise<Case[]> {
  return db.query.cases.findMany({
    where: eq(cases.userId, userId),
    orderBy: [desc(cases.createdAt)],
  });
}

async function findById(id: number, userId: string): Promise<Case | undefined> {
  return db.query.cases.findFirst({
    where: and(eq(cases.id, id), eq(cases.userId, userId)),
  });
}

async function findByIdWithEvidence(
  id: number,
  userId: string,
): Promise<CaseWithEvidence | undefined> {
  const result = await db.query.cases.findFirst({
    where: and(eq(cases.id, id), eq(cases.userId, userId)),
    with: { evidence: true },
  });
  return result as CaseWithEvidence | undefined;
}

async function create(data: NewCase): Promise<Case> {
  const [newCase] = await db.insert(cases).values(data).returning();
  return newCase;
}

async function update(
  id: number,
  userId: string,
  data: Partial<NewCase>,
): Promise<Case | undefined> {
  const existingCase = await findById(id, userId);
  if (!existingCase) {
    return undefined;
  }

  const [updated] = await db
    .update(cases)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(cases.id, id))
    .returning();

  return updated;
}

async function remove(id: number, userId: string): Promise<boolean> {
  const existingCase = await findById(id, userId);
  if (!existingCase) {
    return false;
  }

  await db.delete(cases).where(eq(cases.id, id));
  return true;
}

export const casesRepository = {
  findAll,
  findById,
  findByIdWithEvidence,
  create,
  update,
  remove,
};
