import Link from "next/link";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-2xl py-16 text-center">
      <h1 className="text-3xl font-bold tracking-tight">
        Shopee Affiliate Preview Builder
      </h1>
      <p className="mt-4 text-gray-600">
        Bikin link custom dengan thumbnail, judul, dan deskripsi sendiri di Facebook.
        Klik dari user langsung redirect ke link affiliate Shopee kamu.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/register" className="btn-primary">
          Daftar gratis
        </Link>
        <Link href="/login" className="btn-secondary">
          Masuk
        </Link>
      </div>
    </div>
  );
}
