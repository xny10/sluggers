import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Affiliate Preview Builder",
  description: "Custom Facebook preview links for Shopee affiliate URLs",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <html lang="id">
      <body className="min-h-screen">
        <Navbar email={session?.email ?? null} />
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
