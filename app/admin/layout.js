import { headers } from "next/headers";
import { redirect } from "next/navigation";
import "./admin.css";
import { getCurrentAdmin } from "../../lib/auth";
import AdminShell from "../../components/admin/admin-shell";

export const metadata = {
  title: "Jaanify Admin Panel",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }) {
  const pathname = (await headers()).get("x-admin-pathname") || "";

  // The login page lives under /admin but must render without auth/shell.
  if (pathname === "/admin/login") {
    return <div className="adm-root">{children}</div>;
  }

  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <div className="adm-root">
      <AdminShell admin={admin}>{children}</AdminShell>
    </div>
  );
}
