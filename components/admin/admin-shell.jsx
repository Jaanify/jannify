"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const ROLE_NAMES = {
  super_admin: "Super Admin",
  editor: "Content Editor",
  support: "Support Agent",
};

const NAV_ITEMS = [
  {
    href: "/x7-management",
    label: "Dashboard",
    permission: "dashboard",
    exact: true,
    icon: (
      <svg viewBox="0 0 24 24">
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </svg>
    ),
  },
  {
    href: "/x7-management/blogs",
    label: "Blog Management",
    permission: "blogs",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M4 5h16v14H4z" />
        <path d="M8 9h8M8 13h8M8 17h5" />
      </svg>
    ),
  },
  {
    href: "/x7-management/contacts",
    label: "Contact Queries",
    permission: "contacts",
    icon: (
      <svg viewBox="0 0 24 24">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
  },
  {
    href: "/x7-management/content",
    label: "Website Content",
    permission: "content",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
  },
  {
    href: "/x7-management/security",
    label: "Security & Access",
    permission: "security",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
];

export default function AdminShell({ admin, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.permission || admin.permissions.includes(item.permission),
  );

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/x7-management/login");
      router.refresh();
    }
  }

  return (
    <div className="adm-shell">
      <div
        className={`adm-backdrop${drawerOpen ? " is-open" : ""}`}
        onClick={() => setDrawerOpen(false)}
      />

      <aside className={`adm-sidebar${drawerOpen ? " is-open" : ""}`}>
        <Link className="adm-brand" href="/x7-management" onClick={() => setDrawerOpen(false)}>
          <Image src="/jaanify-logo.png" width={40} height={40} alt="Jaanify" unoptimized />
          <div>
            <strong>Jaanify</strong>
            <span>Admin Panel</span>
          </div>
        </Link>

        <nav className="adm-nav" aria-label="Admin navigation">
          {visibleNav.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`adm-nav-link${active ? " is-active" : ""}`}
                onClick={() => setDrawerOpen(false)}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="adm-sidebar-foot">
          <div className="adm-user-box">
            <strong>{admin.name}</strong>
            <small>{admin.email}</small>
            <span className="adm-role-pill">{ROLE_NAMES[admin.role] || admin.role}</span>
          </div>
          <Link className="adm-btn sec sm" href="/" target="_blank">
            View Live Website ↗
          </Link>
          <button
            className="adm-btn danger sm"
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
          >
            {loggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="adm-main-wrap">
        <header className="adm-topbar">
          <button
            type="button"
            className="adm-menu-btn"
            aria-label="Open admin navigation"
            onClick={() => setDrawerOpen(true)}
          >
            <svg viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <strong style={{ fontFamily: "var(--head)" }}>Jaanify Admin</strong>
          <Link className="adm-btn sec sm" href="/" target="_blank">
            Site ↗
          </Link>
        </header>

        <main>{children}</main>
      </div>
    </div>
  );
}
