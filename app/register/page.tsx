import RegisterForm from "@/components/RegisterForm";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function RegisterPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-md py-10">
      <h1 className="text-2xl font-semibold">Buat akun</h1>
      <p className="mt-1 text-sm text-gray-600">
        Sudah punya akun?{" "}
        <Link href="/login" className="text-brand hover:underline">
          Masuk
        </Link>
      </p>
      <div className="card mt-6">
        <RegisterForm />
      </div>
    </div>
  );
}
