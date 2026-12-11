import { Navbar } from "@/components/portal/Navbar";
import { HeroSection } from "@/components/portal/HeroSection";
import { CompanyProfileSection } from "@/components/portal/CompanyProfileSection";
import { ProductCatalogSection } from "@/components/portal/ProductCatalogSection";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F5F0E4] text-[#12301F]">
      <Navbar />
      <main>
        <HeroSection />
        <CompanyProfileSection />
        <ProductCatalogSection />
      </main>
      <footer className="border-t border-[#12301F]/10 bg-[#F5F0E4] py-8">
        <div className="mx-auto flex max-w-[1232px] flex-col items-center justify-between gap-4 px-4 text-sm text-[#3F5446] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-[#12301F]">
            &copy; {new Date().getFullYear()} PT SERAYA JANGKOS — Powered By@ Kelompok 2 RPL Management
          </p>
        </div>
      </footer>
    </div>
  );
}
