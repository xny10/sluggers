"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import FacebookPreview from "./FacebookPreview";

export type PostFormInitial = {
  id?: string;
  affiliateUrl?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
  slug?: string;
  publicUrl?: string;
};

type Props = {
  initial?: PostFormInitial;
  mode: "create" | "edit";
  appUrl: string;
};

export default function PostForm({ initial = {}, mode, appUrl }: Props) {
  const router = useRouter();
  const [affiliateUrl, setAffiliateUrl] = useState(initial.affiliateUrl ?? "");
  const [title, setTitle] = useState(initial.title ?? "");
  const [description, setDescription] = useState(initial.description ?? "");
  const [imageUrl, setImageUrl] = useState(initial.imageUrl ?? "");
  const [slug, setSlug] = useState(initial.slug ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ publicUrl: string } | null>(null);

  const previewPublicUrl = useMemo(() => {
    const base = appUrl.replace(/\/+$/, "");
    const s = slug.trim() || "your-slug";
    return `${base}/p/${s}`;
  }, [appUrl, slug]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    setDone(null);
    try {
      const url = mode === "create" ? "/api/posts" : `/api/posts/${initial.id}`;
      const method = mode === "create" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ affiliateUrl, title, description, imageUrl, slug }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Gagal menyimpan");
        return;
      }
      if (mode === "create") {
        setDone({ publicUrl: data.post.publicUrl });
        setAffiliateUrl("");
        setTitle("");
        setDescription("");
        setImageUrl("");
        setSlug("");
      } else {
        router.replace("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={onSubmit} className="card space-y-4">
        <h2 className="text-lg font-semibold">Pengaturan Konten</h2>
        <div>
          <label className="label">Link Affiliate Shopee</label>
          <input
            className="input"
            placeholder="https://s.shopee.co.id/xxxx"
            value={affiliateUrl}
            onChange={(e) => setAffiliateUrl(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Judul Postingan</label>
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            required
          />
        </div>
        <div>
          <label className="label">Deskripsi Singkat</label>
          <textarea
            className="input min-h-[80px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={300}
          />
        </div>
        <div>
          <label className="label">Link Gambar (HTTPS, .jpg/.jpeg/.png/.webp)</label>
          <input
            className="input"
            placeholder="https://cdn.com/image.jpg"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Slug URL (opsional)</label>
          <input
            className="input"
            placeholder="liat-tatapan-mereka"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
          <p className="mt-1 text-xs text-gray-500">
            Kosongkan untuk auto-generate dari judul.
          </p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? "Memproses..." : mode === "create" ? "Generate Link" : "Simpan Perubahan"}
        </button>

        {done && (
          <div className="rounded-md border border-green-200 bg-green-50 p-3 text-sm">
            <div className="font-medium text-green-800">Link berhasil dibuat</div>
            <div className="mt-1 break-all text-green-900">{done.publicUrl}</div>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigator.clipboard.writeText(done.publicUrl)}
              >
                Copy Link
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => router.push("/dashboard")}
              >
                Ke Dashboard
              </button>
            </div>
          </div>
        )}
      </form>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Preview di Facebook</h2>
        <FacebookPreview
          title={title}
          description={description}
          imageUrl={imageUrl}
          publicUrl={initial.publicUrl || previewPublicUrl}
        />
        <p className="text-xs text-gray-500">
          Tampilan aktual bisa berbeda. Gunakan Facebook Sharing Debugger untuk re-scrape preview.
        </p>
      </div>
    </div>
  );
}
