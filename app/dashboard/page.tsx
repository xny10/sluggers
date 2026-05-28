import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { getUserPosts, getPostStats } from "@/lib/posts";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import AnalyticsCards from "@/components/AnalyticsCards";
import DashboardTable from "@/components/DashboardTable";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const posts = await getUserPosts(session.userId);
  const totalUserClicks = (await redis.get<number>(keys.userTotalClicks(session.userId))) ?? 0;

  const enriched = await Promise.all(
    posts.map(async (p) => {
      const s = await getPostStats(p.id);
      return { post: p, clicks: s.clicks };
    })
  );

  const activePosts = enriched.filter((e) => e.post.status === "active").length;
  const totalClicks = enriched.reduce((sum, e) => sum + e.clicks, 0);
  const best = enriched.reduce<typeof enriched[number] | null>(
    (acc, cur) => (!acc || cur.clicks > acc.clicks ? cur : acc),
    null
  );

  const rows = enriched
    .sort((a, b) => (a.post.createdAt < b.post.createdAt ? 1 : -1))
    .map((e) => ({
      id: e.post.id,
      title: e.post.title,
      publicUrl: e.post.publicUrl,
      status: e.post.status,
      clicks: e.clicks,
      createdAt: e.post.createdAt,
    }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-gray-600">Kelola semua link affiliate kamu di satu tempat.</p>
        </div>
        <Link href="/create" className="btn-primary">
          Buat Link
        </Link>
      </div>

      <AnalyticsCards
        cards={[
          { label: "Total Links", value: posts.length },
          { label: "Active Links", value: activePosts },
          { label: "Total Clicks", value: totalClicks, hint: `Lifetime: ${totalUserClicks}` },
          { label: "Best Post", value: best?.clicks ?? 0, hint: best?.post.title },
        ]}
      />

      <DashboardTable rows={rows} />
    </div>
  );
}
