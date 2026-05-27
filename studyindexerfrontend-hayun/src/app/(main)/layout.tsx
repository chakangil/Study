import MainNavbar from "@/components/MainNavbar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <MainNavbar />
      <main className="pt-16">
        {children}
      </main>
    </div>
  );
}