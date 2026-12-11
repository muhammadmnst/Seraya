import Link from "next/link";
import { ArrowLeft, Leaf } from "lucide-react";
import { LoginSection } from "@/components/portal/LoginSection";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F0E4] text-[#12301F]">
      <header className="sticky top-0 z-50 h-[76px] border-b border-[#12301F]/10 bg-[#F5F0E4]/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-[1232px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-full text-[#12301F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12301F]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#12301F] text-[#F2A33A]">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-extrabold tracking-tight text-[#12301F]">
              PT SERAYA JANGKOS
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#12301F]/20 bg-white px-5 text-sm font-semibold text-[#12301F] transition-colors hover:bg-[#E3EBCB]"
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
