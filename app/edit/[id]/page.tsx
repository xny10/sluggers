import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getPostById } from "@/lib/posts";
import PostForm from "@/components/PostForm";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const post = await getPostById(params.id);
  if (!post || post.status === "deleted") notFound();
  if (post.userId !== session.userId) notFound();

  const appUrl = process.env.APP_URL || "http://localhost:3000";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit Link</h1>
      <PostForm
        mode="edit"
        appUrl={appUrl}
        initial={{
          id: post.id,
          affiliateUrl: post.affiliateUrl,
          title: post.title,
          description: post.description,
          imageUrl: post.imageUrl,
          slug: post.slug,
          publicUrl: post.publicUrl,
        }}
      />
    </div>
  );
}
