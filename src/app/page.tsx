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
<<<<<<< HEAD
      <footer className="border-t border-[#12301F]/10 bg-[#F5F0E4] py-8">
        <div className="mx-auto flex max-w-[1232px] flex-col items-center justify-between gap-4 px-4 text-sm text-[#3F5446] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-[#12301F]">
            &copy; {new Date().getFullYear()} PT SERAYA JANGKOS — SIM Produksi &amp; Bisnis
=======
      <footer className="border-t border-border bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-ink-muted sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-ink">
            &copy; {new Date().getFullYear()} PT SERAYA JANGKOS — PowerBy@ Kelompok 2 RPL Management

>>>>>>> b1154940a387783c5efbeec730561c009dcc3698
          </p>
        </div>
      </footer>
    </div>
  );
}
