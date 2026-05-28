"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Row = {
  id: string;
  title: string;
  publicUrl: string;
  status: "active" | "disabled" | "deleted";
  clicks: number;
  createdAt: string;
};

export default function DashboardTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* ignore */
    }
  }

  async function toggleStatus(id: string, current: Row["status"]) {
    setBusyId(id);
    try {
      const next = current === "active" ? "disabled" : "active";
      await fetch(`/api/posts/${id}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      startTransition(() => router.refresh());
    } finally {
      setBusyId(null);
    }
  }

  async function duplicate(id: string) {
    setBusyId(id);
    try {
      await fetch(`/api/posts/${id}/duplicate`, { method: "POST" });
      startTransition(() => router.refresh());
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    if (!confirm("Hapus link ini? Aksi ini tidak bisa dibatalkan.")) return;
    setBusyId(id);
    try {
      await fetch(`/api/posts/${id}`, { method: "DELETE" });
      startTransition(() => router.refresh());
    } finally {
      setBusyId(null);
    }
  }

  if (rows.length === 0) {
    return (
      <div className="card text-center text-sm text-gray-600">
        Belum ada link. <Link href="/create" className="text-brand hover:underline">Buat link pertama kamu.</Link>
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto p-0">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
          <tr>
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Public URL</th>
            <th className="px-4 py-3">Clicks</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Created</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3 font-medium text-gray-900">{r.title}</td>
              <td className="px-4 py-3">
                <button
                  onClick={() => copy(r.publicUrl)}
                  className="text-brand hover:underline"
                  title={r.publicUrl}
                >
                  Copy Link
                </button>
              </td>
              <td className="px-4 py-3">{r.clicks}</td>
              <td className="px-4 py-3">
                <span
                  className={
                    r.status === "active"
                      ? "rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700"
                      : "rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600"
                  }
                >
                  {r.status}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-500">
                {new Date(r.createdAt).toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap justify-end gap-2 text-xs">
                  <Link href={`/edit/${r.id}`} className="text-gray-700 hover:underline">
                    Edit
                  </Link>
                  <Link href={`/analytics/${r.id}`} className="text-gray-700 hover:underline">
                    Analytics
                  </Link>
                  <button
                    onClick={() => duplicate(r.id)}
                    disabled={busyId === r.id}
                    className="text-gray-700 hover:underline disabled:opacity-50"
                  >
                    Duplicate
                  </button>
                  <button
                    onClick={() => toggleStatus(r.id, r.status)}
                    disabled={busyId === r.id}
                    className="text-gray-700 hover:underline disabled:opacity-50"
                  >
                    {r.status === "active" ? "Disable" : "Enable"}
                  </button>
                  <button
                    onClick={() => remove(r.id)}
                    disabled={busyId === r.id}
                    className="text-red-600 hover:underline disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
