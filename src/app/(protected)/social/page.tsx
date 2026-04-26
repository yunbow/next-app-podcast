import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserPosts } from "@/features/social/server/queries";
import { PostList } from "@/features/social/components/PostList";
import { CreatePostForm } from "@/features/social/components/CreatePostForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const metadata = {
  title: "ソーシャル",
  description: "フォローしているユーザーの投稿を見る",
};

export default async function SocialPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const posts = await getUserPosts(session.user.id);

  return (
    <div className="max-w-3xl pb-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">ソーシャル</h1>
        <p className="text-muted-foreground">フォローしているユーザーの投稿を見る</p>
      </div>

      <Tabs defaultValue="timeline" className="space-y-6">
        <TabsList>
          <TabsTrigger value="timeline">タイムライン</TabsTrigger>
          <TabsTrigger value="my-posts">自分の投稿</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="space-y-6">
          <CreatePostForm />
          <PostList posts={posts} currentUserId={session.user.id} />
        </TabsContent>

        <TabsContent value="my-posts" className="space-y-6">
          <CreatePostForm />
          <PostList posts={posts.filter(p => p.authorId === session.user.id)} currentUserId={session.user.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
