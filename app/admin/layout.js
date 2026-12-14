import "./admin.css";

export const metadata = {
  title: "Jaanify Admin Panel",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }) {
  return <div className="adm-root">{children}</div>;
}
