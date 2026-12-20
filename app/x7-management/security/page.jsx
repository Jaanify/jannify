"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const ROLES = [
  { value: "super_admin", label: "Super Admin" },
  { value: "editor", label: "Content Editor" },
  { value: "support", label: "Support Agent" },
];

const ROLE_PERMISSIONS = {
  super_admin: ["Dashboard", "Blogs", "Contacts", "Website Content", "Security & Users"],
  editor: ["Dashboard", "Blogs", "Website Content"],
  support: ["Dashboard", "Contacts"],
};

function roleLabel(role) {
  return ROLES.find((r) => r.value === role)?.label || role;
}

export default function AdminSecurityPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyId, setBusyId] = useState(null);

  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "editor",
  });

  const [profile, setProfile] = useState({ name: "", currentPassword: "", newPassword: "" });
  const [changingPassword, setChangingPassword] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, meRes] = await Promise.all([
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/me", { cache: "no-store" }),
      ]);
      const usersData = await usersRes.json().catch(() => ({}));
      const meData = await meRes.json().catch(() => ({}));
      if (meRes.ok && meData.user) {
        setCurrentUser(meData.user);
        setProfile((prev) => ({ ...prev, name: meData.user.name || "" }));
      }
      if (!usersRes.ok) {
        throw new Error(
          usersRes.status === 403
            ? "Only Super Admins can manage admin users and security settings."
            : usersData.error || "Failed to load admin users.",
        );
      }
      setUsers(usersData.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function patchUser(id, payload, successMessage) {
    setBusyId(id);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not update user.");
      setUsers((prev) => prev.map((u) => (u.id === id ? data.user : u)));
      setSuccess(successMessage);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (createForm.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not create user.");
      setUsers((prev) => [...prev, data.user]);
      setCreateForm({ name: "", email: "", password: "", role: "editor" });
      setSuccess(`Admin user ${data.user.email} created (${roleLabel(data.user.role)}).`);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(user) {
    if (!confirm(`Delete admin user ${user.email}? They will no longer be able to sign in.`)) return;
    setBusyId(user.id);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete user.");
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setSuccess(`User ${user.email} deleted.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function handleResetPassword(user) {
    const password = window.prompt(`New password for ${user.email} (minimum 8 characters):`);
    if (password === null) return;
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    patchUser(user.id, { password }, `Password updated for ${user.email}.`);
  }

  function handleRename(user) {
    const name = window.prompt("New display name:", user.name);
    if (name === null || !name.trim() || name.trim() === user.name) return;
    patchUser(user.id, { name: name.trim() }, `User renamed to ${name.trim()}.`);
  }

  async function handleProfileSave(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setChangingPassword(true);
    try {
      const payload = { name: profile.name.trim() };
      if (profile.newPassword) {
        payload.currentPassword = profile.currentPassword;
        payload.newPassword = profile.newPassword;
      }
      const res = await fetch("/api/admin/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not update your profile.");
      setProfile({ name: data.user?.name || profile.name, currentPassword: "", newPassword: "" });
      setSuccess("Your profile has been updated.");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="adm-main">
        <div className="adm-card"><p className="adm-login-sub">Loading security settings…</p></div>
      </div>
    );
  }

  const forbidden =
    error.includes("Only Super Admins") && users.length === 0;

  return (
    <div className="adm-main">
      <header className="adm-page-head">
        <div>
          <h1>Security &amp; Access</h1>
          <p>Manage who can sign in to the admin panel and what each role can do.</p>
        </div>
      </header>

      {error && <div className="adm-alert error" role="alert">{error}</div>}
      {success && <div className="adm-alert success" role="status">{success}</div>}

      {forbidden ? (
        <div className="adm-card">
          <h2 style={{ marginBottom: 10 }}>Super Admin only</h2>
          <p style={{ color: "var(--adm-muted)", lineHeight: 1.7 }}>
            Your current role ({roleLabel(currentUser?.role || "")}) cannot manage admin users.
            Ask a Super Admin to add or change accounts. Your role permissions are shown below.
          </p>
        </div>
      ) : (
        <>
          <section className="adm-card">
            <h2 style={{ marginBottom: 16 }}>Admin Users</h2>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Last Login</th>
                    <th style={{ minWidth: 260 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const isMe = currentUser && user.id === currentUser.id;
                    return (
                      <tr key={user.id}>
                        <td>
                          <strong>{user.name}</strong>{isMe && <span className="adm-badge pink" style={{ marginLeft: 8 }}>You</span>}
                          <div style={{ fontSize: 0.8, color: "var(--adm-muted)" }}>{user.email}</div>
                        </td>
                        <td>
                          <select
                            className="adm-select"
                            style={{ width: "auto", minWidth: 160 }}
                            value={user.role}
                            disabled={busyId === user.id}
                            onChange={(e) =>
                              patchUser(user.id, { role: e.target.value }, `${user.email} is now ${roleLabel(e.target.value)}.`)
                            }
                            aria-label={`Role for ${user.email}`}
                          >
                            {ROLES.map((role) => (
                              <option key={role.value} value={role.value}>{role.label}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <span className={`adm-badge ${user.isActive ? "active" : "inactive"}`}>
                            {user.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td style={{ fontSize: 0.84, color: "var(--adm-muted)" }}>
                          {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}
                        </td>
                        <td>
                          <div className="adm-actions">
                            <button type="button" className="adm-btn sec sm" disabled={busyId === user.id}
                              onClick={() => handleRename(user)}>Rename</button>
                            <button type="button" className="adm-btn sec sm" disabled={busyId === user.id}
                              onClick={() => handleResetPassword(user)}>Reset Password</button>
                            <button type="button" className="adm-btn sec sm" disabled={busyId === user.id || isMe}
                              title={isMe ? "You cannot deactivate your own account" : undefined}
                              onClick={() => patchUser(user.id, { isActive: !user.isActive },
                                user.isActive ? `${user.email} deactivated.` : `${user.email} activated.`)}>
                              {user.isActive ? "Deactivate" : "Activate"}
                            </button>
                            <button type="button" className="adm-btn danger sm" disabled={busyId === user.id || isMe}
                              title={isMe ? "You cannot delete your own account" : undefined}
                              onClick={() => handleDelete(user)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {users.length === 0 && (
                    <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--adm-muted)", padding: 24 }}>No admin users found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="adm-card">
            <h2 style={{ marginBottom: 16 }}>Add Admin User</h2>
            <form onSubmit={handleCreate}>
              <div className="adm-form-grid">
                <div className="adm-field">
                  <label htmlFor="newName">Full name *</label>
                  <input id="newName" className="adm-input" value={createForm.name} required
                    onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label htmlFor="newEmail">Email *</label>
                  <input id="newEmail" type="email" className="adm-input" value={createForm.email} required
                    onChange={(e) => setCreateForm((p) => ({ ...p, email: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label htmlFor="newPassword">Password * (min. 8 characters)</label>
                  <input id="newPassword" type="password" className="adm-input" value={createForm.password} required minLength={8} autoComplete="new-password"
                    onChange={(e) => setCreateForm((p) => ({ ...p, password: e.target.value }))} />
                </div>
                <div className="adm-field">
                  <label htmlFor="newRole">Role *</label>
                  <select id="newRole" className="adm-select" value={createForm.role}
                    onChange={(e) => setCreateForm((p) => ({ ...p, role: e.target.value }))}>
                    {ROLES.map((role) => (
                      <option key={role.value} value={role.value}>{role.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button type="submit" className="adm-btn pri" style={{ marginTop: 18, minWidth: 180 }}>
                Create User
              </button>
            </form>
          </section>
        </>
      )}

      <section className="adm-card">
        <h2 style={{ marginBottom: 8 }}>Role Permissions</h2>
        <p style={{ fontSize: 0.86, color: "var(--adm-muted)", marginBottom: 14 }}>
          Access is enforced on the server for every admin API. Roles can only see modules listed here.
        </p>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr><th>Role</th><th>Can Access</th></tr>
            </thead>
            <tbody>
              {ROLES.map((role) => (
                <tr key={role.value}>
                  <td><strong>{role.label}</strong></td>
                  <td>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {ROLE_PERMISSIONS[role.value].map((perm) => (
                        <span key={perm} className="adm-badge pink">{perm}</span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {currentUser && (
        <section className="adm-card">
          <h2 style={{ marginBottom: 4 }}>Your Account</h2>
          <p style={{ fontSize: 0.86, color: "var(--adm-muted)", marginBottom: 14 }}>
            {currentUser.email} · {roleLabel(currentUser.role)} · Last login{" "}
            {currentUser.lastLoginAt ? new Date(currentUser.lastLoginAt).toLocaleString() : "—"}
          </p>
          <form onSubmit={handleProfileSave}>
            <div className="adm-form-grid">
              <div className="adm-field">
                <label htmlFor="profileName">Display name</label>
                <input id="profileName" className="adm-input" value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="adm-field">
                <label htmlFor="currentPassword">Current password (to change password)</label>
                <input id="currentPassword" type="password" className="adm-input" autoComplete="current-password"
                  value={profile.currentPassword}
                  onChange={(e) => setProfile((p) => ({ ...p, currentPassword: e.target.value }))} />
              </div>
              <div className="adm-field">
                <label htmlFor="profileNewPassword">New password (leave blank to keep)</label>
                <input id="profileNewPassword" type="password" className="adm-input" autoComplete="new-password"
                  value={profile.newPassword} minLength={profile.newPassword ? 8 : undefined}
                  onChange={(e) => setProfile((p) => ({ ...p, newPassword: e.target.value }))} />
              </div>
            </div>
            <button type="submit" className="adm-btn pri" style={{ marginTop: 18, minWidth: 180 }} disabled={changingPassword}>
              {changingPassword ? "Saving…" : "Save My Account"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
