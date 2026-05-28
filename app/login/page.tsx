import LoginForm from "@/components/LoginForm";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-md py-10">
      <h1 className="text-2xl font-semibold">Masuk</h1>
      <p className="mt-1 text-sm text-gray-600">
        Belum punya akun?{" "}
        <Link href="/register" className="text-brand hover:underline">
          Daftar
        </Link>
      </p>
      <div className="card mt-6">
        <LoginForm />
      </div>
    </div>
  );
}
