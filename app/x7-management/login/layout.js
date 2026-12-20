import "../admin.css";

export const metadata = {
  title: "Jaanify Admin - Sign In",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginLayout({ children }) {
  return <div className="adm-root">{children}</div>;
}