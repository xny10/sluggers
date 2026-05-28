import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { getPostById, getPostStats } from "@/lib/posts";
import { redis } from "@/lib/redis";
import { keys } from "@/lib/keys";
import AnalyticsCards from "@/components/AnalyticsCards";
import type { ClickEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const post = await getPostById(params.id);
  if (!post || post.status === "deleted") notFound();
  if (post.userId !== session.userId) notFound();

  const stats = await getPostStats(post.id);
  const eventIds = (await redis.lrange<string>(keys.postEvents(post.id), 0, 49)) || [];
  const events = (
    await Promise.all(eventIds.map((id) => redis.get<ClickEvent>(keys.event(id))))
  ).filter((e): e is ClickEvent => !!e);

  const lastClick = events[0]?.createdAt;
  const ctr =
    stats.crawlerViews > 0 ? Math.round((stats.clicks / stats.crawlerViews) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{post.title}</h1>
          <div className="text-sm text-gray-600 break-all">
            <span className="font-medium">Public:</span> {post.publicUrl}
          </div>
          <div className="text-sm text-gray-600 break-all">
            <span className="font-medium">Affiliate:</span> {post.affiliateUrl}
          </div>
        </div>
        <Link href="/dashboard" className="btn-secondary">
          Kembali
        </Link>
      </div>

      <AnalyticsCards
        cards={[
          { label: "Total Clicks", value: stats.clicks },
          { label: "Crawler Views", value: stats.crawlerViews, hint: "Bukan view manusia" },
          { label: "Last Click", value: lastClick ? new Date(lastClick).toLocaleString() : "-" },
          { label: "CTR (proxy)", value: `${ctr}%`, hint: "clicks / crawler_views" },
        ]}
      />

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Referrer</th>
              <th className="px-4 py-3">Device</th>
              <th className="px-4 py-3">Browser</th>
              <th className="px-4 py-3">OS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {events.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-500">
                  Belum ada click event.
                </td>
              </tr>
            )}
            {events.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-3 text-gray-700">
                  {new Date(e.createdAt).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-gray-700 break-all">{e.referrer || "-"}</td>
                <td className="px-4 py-3 text-gray-700">{e.device}</td>
                <td className="px-4 py-3 text-gray-700">{e.browser}</td>
                <td className="px-4 py-3 text-gray-700">{e.os}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
