import Link from "next/link";
import { ArrowLeft, Leaf } from "lucide-react";
import { LoginSection } from "@/components/portal/LoginSection";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface-muted text-ink">
      <header className="sticky top-0 z-50 h-[72px] border-b border-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-md text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F4C3A]/10 text-[#0F4C3A]">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-heading text-base font-semibold tracking-tight text-ink sm:text-lg">
              PT SERAYA JANGKOS
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface-muted hover:text-[#0F4C3A]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center">
        <div className="w-full">
          <LoginSection />
        </div>
      </main>
    </div>
  );
}
