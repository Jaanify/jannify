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

  // The login page lives under /x7-management but must render without auth/shell.
  if (pathname === "/x7-management/login") {
    return <div className="adm-root">{children}</div>;
  }

  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/x7-management/login");
  }

  return (
    <div className="adm-root">
      <AdminShell admin={admin}>{children}</AdminShell>
    </div>
  );
}
