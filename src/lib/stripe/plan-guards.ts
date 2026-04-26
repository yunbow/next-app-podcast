import "server-only";
import { prisma } from "@/lib/prisma";
import { getPlanIdByPriceId, type PlanId } from "./plans";

export async function getUserPlanId(userId: string): Promise<PlanId> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripePriceId: true },
  });
  return getPlanIdByPriceId(user?.stripePriceId);
}
