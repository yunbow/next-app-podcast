import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BackLink } from "@/components/common/BackLink";
import { LoginHistoryList } from "./LoginHistoryList";

export const metadata = { title: "ログイン履歴" };

export default async function LoginHistoryPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const sessions = await prisma.session.findMany({
    where: { userId: session.user.id },
    orderBy: { expires: "desc" },
    take: 50,
    select: { id: true, expires: true },
  });

  return (
    <div className="max-w-2xl pb-6">
      <BackLink href="/settings" label="設定に戻る" />
      <h1 className="text-2xl font-bold mb-6">ログイン履歴</h1>
      <Card>
        <CardHeader><CardTitle>最近のログイン</CardTitle></CardHeader>
        <CardContent>
          <LoginHistoryList sessions={sessions} />
        </CardContent>
      </Card>
    </div>
  );
}
