import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlanIdByPriceId } from "@/lib/stripe/plans";
import { BillingContent } from "@/features/billing/components/BillingContent";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const params = await searchParams;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      stripePriceId: true,
      stripeSubscriptionId: true,
      stripeCurrentPeriodEnd: true,
    },
  });

  const currentPlanId = getPlanIdByPriceId(user?.stripePriceId);
  const hasSubscription = !!user?.stripeSubscriptionId;
  const periodEnd = user?.stripeCurrentPeriodEnd ?? undefined;

  return (
    <div className="max-w-2xl pb-8">
      <BillingContent
        currentPlanId={currentPlanId}
        hasSubscription={hasSubscription}
        periodEnd={periodEnd}
        success={params.success === "true"}
      />
    </div>
  );
}
