import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import PostForm from "@/components/PostForm";

export const dynamic = "force-dynamic";

export default async function CreatePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const appUrl = process.env.APP_URL || "http://localhost:3000";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Buat Link Baru</h1>
        <p className="text-sm text-gray-600">
          Isi data postingan, lalu generate link custom dengan preview Facebook sendiri.
        </p>
      </div>
      <PostForm mode="create" appUrl={appUrl} />
    </div>
  );
}
