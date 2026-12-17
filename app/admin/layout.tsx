import LogoutButton from "../../components/LogoutButton";
import AdminGuard from "../../components/AdminGuard";
import { AdminSidebar, AdminTopbar } from "../../components/AdminNav";
import { ADMIN_MODE_SCRIPT } from "../../components/AdminThemeSwitch";
import AdminAutoRefresh from "../../components/admin/AdminAutoRefresh";
import "./admin-dark.css";

/* Paneli i adminit: menyja e ndare ne "Të përbashkëta", "Tempulli.info" dhe "Tempulli Tech".
   Permbajtja ka gjeresi maksimale qe te lexohet mire edhe ne ekrane te medha. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <script dangerouslySetInnerHTML={{ __html: ADMIN_MODE_SCRIPT }} />
      <AdminAutoRefresh />
      <main className="tp-admin min-h-screen bg-[#f5f6f8] text-black">
        <div className="flex min-h-screen">
          <AdminSidebar logout={<LogoutButton />} />
          <section className="min-w-0 flex-1 px-4 pb-10 sm:px-6 lg:px-10 lg:py-8">
            <AdminTopbar logout={<LogoutButton />} />
            <div className="mx-auto w-full max-w-[1400px]">{children}</div>
          </section>
        </div>
      </main>
    </AdminGuard>
  );
}
