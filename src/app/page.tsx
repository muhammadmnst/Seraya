import { Navbar } from "@/components/portal/Navbar";
import { HeroSection } from "@/components/portal/HeroSection";
import { CompanyProfileSection } from "@/components/portal/CompanyProfileSection";
import { ProductCatalogSection } from "@/components/portal/ProductCatalogSection";
import { LoginSection } from "@/components/portal/LoginSection";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-surface-muted text-ink">
      <Navbar />
      <main>
        <HeroSection />
        <CompanyProfileSection />
        <ProductCatalogSection />
        <LoginSection />
      </main>
      <footer className="border-t border-border bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-ink-muted sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-ink">
            &copy; {new Date().getFullYear()} PT SERAYA JANGKOS — SIM Produksi &amp; Bisnis
          </p>
          <p>
            Jangkos Bernilai, Lingkungan Lestari, Masa Depan Berseri bersama SERAYA
          </p>
        </div>
      </footer>
    </div>
  );
}
