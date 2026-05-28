import Link from "next/link";
import LogoutButton from "./LogoutButton";

export default function Navbar({ email }: { email: string | null }) {
  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href={email ? "/dashboard" : "/"} className="flex items-center gap-2">
          <span className="inline-block h-7 w-7 rounded bg-brand" />
          <span className="font-semibold">Affiliate Preview</span>
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          {email ? (
            <>
              <Link href="/dashboard" className="text-gray-700 hover:text-gray-900">
                Dashboard
              </Link>
              <Link href="/create" className="text-gray-700 hover:text-gray-900">
                Buat Link
              </Link>
              <span className="hidden text-gray-500 sm:inline">{email}</span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-700 hover:text-gray-900">
                Login
              </Link>
              <Link href="/register" className="btn-primary">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
