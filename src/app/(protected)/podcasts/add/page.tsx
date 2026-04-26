import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AddPodcastForm } from "@/features/podcast/components/AddPodcastForm";

export const metadata = {
  title: "ポッドキャストを追加",
  description: "RSSフィードからポッドキャストを追加",
};

export default async function AddPodcastPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">ポッドキャストを追加</h1>
        <p className="text-muted-foreground">
          RSSフィードのURLを入力してポッドキャストを追加できます
        </p>
      </div>

      <AddPodcastForm />
    </div>
  );
}
