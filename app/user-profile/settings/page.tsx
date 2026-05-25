"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/shared/ui/sideBar";
import { changePassword, updateUserProfileFromAPI } from "@/modules/users/services/userService";

const P = "#13ec13";
const P_DIM = "rgba(19,236,19,0.1)";
const P_GLOW = "rgba(19,236,19,0.25)";
const P_BORDER = "rgba(19,236,19,0.2)";

type Section = "personal" | "seguridad" | "preferencias" | "eliminar";

export default function SettingsPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [active, setActive] = useState<Section>("personal");

  const handleSignOut = () => {
    logout();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    router.push("/login");
    return null;
  }

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", overflow: "hidden" }}>
      <Sidebar role={user.role} onSignOut={handleSignOut} />

      <main style={{ flex: 1, overflowY: "auto", background: "#f4f7f4", padding: "2.5rem" }}>
        {/* Header */}
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
            Mi Cuenta
          </h1>
          <p style={{ color: "#64748b", marginTop: "0.35rem", fontSize: "0.95rem" }}>
            Administra tu información personal y configuración de seguridad.
          </p>
        </div>

        <div style={{ display: "flex", gap: "2rem", alignItems: "flex-start" }}>
          {/* Nav lateral interna */}
          <aside style={{ width: "220px", flexShrink: 0 }}>
            <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {[
                { id: "personal",     icon: "👤", label: "Información Personal" },
                { id: "seguridad",    icon: "🔒", label: "Seguridad" },
                { id: "preferencias", icon: "⚙️", label: "Preferencias" },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActive(item.id as Section)}
                  style={{
                    display: "flex", alignItems: "center", gap: "10px",
                    padding: "10px 14px", borderRadius: "10px", border: "none",
                    cursor: "pointer", fontSize: "0.875rem", fontWeight: 600,
                    textAlign: "left", transition: "all 0.15s", width: "100%",
                    background: active === item.id ? P : "transparent",
                    color: active === item.id ? "#0f172a" : "#475569",
                    boxShadow: active === item.id ? `0 4px 12px ${P_GLOW}` : "none",
                  }}
                >
                  <span>{item.icon}</span> {item.label}
                </button>
              ))}

              <div style={{ borderTop: "1px solid #e2e8f0", marginTop: "12px", paddingTop: "12px" }}>
                <button
                  onClick={() => setActive("eliminar")}
                  style={{
                    display: "flex", alignItems: "center", gap: "10px",
                    padding: "10px 14px", borderRadius: "10px", border: "none",
                    cursor: "pointer", fontSize: "0.875rem", fontWeight: 600,
                    textAlign: "left", width: "100%", transition: "all 0.15s",
                    background: active === "eliminar" ? "#fee2e2" : "transparent",
                    color: "#ef4444",
                  }}
                >
                  🗑️ Eliminar Cuenta
                </button>
              </div>
            </nav>

            {/* Badge no verificado */}
            <div style={{
              marginTop: "1.5rem", padding: "1rem", borderRadius: "12px",
              background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#92400e", marginBottom: "6px" }}>
                <span>⚠️</span>
                <span style={{ fontSize: "0.65rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Cuenta No Verificada
                </span>
              </div>
              <p style={{ fontSize: "0.78rem", color: "#64748b", lineHeight: 1.5, margin: 0 }}>
                Verifica tu identidad para acceder a límites de crédito extendidos.
              </p>
            </div>
          </aside>

          {/* Contenido */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {active === "personal"     && <PersonalSection user={user} />}
            {active === "seguridad"    && <SeguridadSection />}
            {active === "preferencias" && <PreferenciasSection />}
            {active === "eliminar"     && <EliminarSection onConfirm={handleSignOut} />}
          </div>
        </div>
      </main>
    </div>
  );
}

// ── Información Personal ───────────────────────────────
function PersonalSection({ user }: { user: { name: string; email: string; phone?: string; address?: string } }) {
  const { user: authUser } = useAuth();

  const initial = useMemo(
    () => ({
      nombre: user?.name ?? "",
      email: user?.email ?? "",
      telefono: user?.phone ?? "",
      direccion: user?.address ?? "",
    }),
    [user]
  );

  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  const handleSave = async () => {
    if (!authUser?.id) return;

    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      // Mapeo simple: nombre completo -> firstName / lastName
      const [firstName, ...rest] = (form.nombre || "").trim().split(" ");
      const lastName = rest.join(" ") || undefined;

      await updateUserProfileFromAPI(authUser.id, {
        firstName: firstName || undefined,
        lastName,
        phone: form.telefono || undefined,
        address: form.direccion || undefined,
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al guardar cambios");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Información Personal" subtitle="Actualiza tus datos de contacto y domicilio.">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
        <Field label="Nombre Completo">
          <Input value={form.nombre} onChange={(v) => setForm({ ...form, nombre: v })} placeholder="Ej. Juana Pérez" />
        </Field>
        <Field label="Correo Electrónico">
          <Input value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="correo@ejemplo.com" type="email" />
        </Field>
        <Field label="Teléfono">
          <Input value={form.telefono} onChange={(v) => setForm({ ...form, telefono: v })} placeholder="+52 ..." type="tel" />
        </Field>
        <Field label="Dirección" style={{ gridColumn: "1 / -1" }}>
          <Input value={form.direccion} onChange={(v) => setForm({ ...form, direccion: v })} placeholder="Calle, número, colonia..." />
        </Field>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1.5rem" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.5rem" }}>
          {error && (
            <p style={{ margin: 0, fontSize: "0.85rem", color: "#ef4444" }}>⚠️ {error}</p>
          )}
          <PrimaryBtn onClick={handleSave} disabled={!authUser?.id || saving}>
            {saving ? "Guardando..." : saved ? "✓ Guardado" : "💾 Guardar Cambios"}
          </PrimaryBtn>
        </div>
      </div>
    </Card>
  );
}

// ── Seguridad ──────────────────────────────────────────
function SeguridadSection() {
  const { user } = useAuth();
  const [form, setForm] = useState({ actual: "", nueva: "", confirmar: "" });
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpdate = async () => {
    if (form.nueva.length < 8) { setError("Mínimo 8 caracteres."); return; }
    if (form.nueva !== form.confirmar) { setError("Las contraseñas no coinciden."); return; }

    if (!user?.id) { setError("No hay sesión activa."); return; }

    setSaving(true);
    setError("");
    setOk(false);
    try {
      await changePassword(user.id, {
        currentPassword: form.actual,
        newPassword: form.nueva,
      });
      setOk(true);
      setForm({ actual: "", nueva: "", confirmar: "" });
      setTimeout(() => setOk(false), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al actualizar contraseña");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Seguridad" subtitle="Gestiona tu contraseña y métodos de acceso." badge="🔐 Seguro">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", maxWidth: "480px" }}>
        <Field label="Contraseña Actual">
          <Input value={form.actual} onChange={(v) => setForm({ ...form, actual: v })} placeholder="••••••••" type="password" />
        </Field>
        <Field label="Nueva Contraseña">
          <Input value={form.nueva} onChange={(v) => setForm({ ...form, nueva: v })} placeholder="Mín. 8 caracteres" type="password" />
        </Field>
        <Field label="Confirmar Nueva Contraseña">
          <Input value={form.confirmar} onChange={(v) => setForm({ ...form, confirmar: v })} placeholder="Repite la nueva contraseña" type="password" />
        </Field>
        {error && <p style={{ color: "#ef4444", fontSize: "0.85rem", margin: 0 }}>⚠️ {error}</p>}
        <button
          onClick={handleUpdate}
          disabled={saving}
          style={{
            background: P_DIM, color: "#0a5c0a", border: `1px solid ${P_BORDER}`,
            borderRadius: "10px", padding: "0.65rem 1.5rem",
            fontWeight: 700, fontSize: "0.9rem", cursor: saving ? "not-allowed" : "pointer", alignSelf: "flex-start",
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? "Actualizando..." : ok ? "✓ Contraseña actualizada" : "Actualizar Contraseña"}
        </button>
      </div>
    </Card>
  );
}

// ── Preferencias ───────────────────────────────────────
function PreferenciasSection() {
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifSMS,   setNotifSMS]   = useState(false);
  const [idioma,     setIdioma]     = useState("es");
  const [saved,      setSaved]      = useState(false);

  return (
    <Card title="Preferencias" subtitle="Personaliza tu experiencia en la plataforma.">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "#0f172a", margin: "0 0 0.75rem" }}>
            Notificaciones
          </p>
          <Toggle label="Notificaciones por correo electrónico" value={notifEmail} onChange={setNotifEmail} />
          <Toggle label="Notificaciones por SMS" value={notifSMS} onChange={setNotifSMS} />
        </div>
        <div>
          <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "#0f172a", margin: "0 0 0.75rem" }}>
            Idioma
          </p>
          <select
            value={idioma} onChange={(e) => setIdioma(e.target.value)}
            style={{
              padding: "0.6rem 1rem", borderRadius: "10px",
              border: "1.5px solid #e2e8f0", fontSize: "0.9rem",
              color: "#0f172a", background: "#fff", cursor: "pointer",
            }}
          >
            <option value="es">🇲🇽 Español (LATAM)</option>
            <option value="en">🇺🇸 English</option>
            <option value="pt">🇧🇷 Português</option>
          </select>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <PrimaryBtn onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }}>
            {saved ? "✓ Guardado" : "💾 Guardar Preferencias"}
          </PrimaryBtn>
        </div>
      </div>
    </Card>
  );
}

// ── Eliminar Cuenta ────────────────────────────────────
function EliminarSection({ onConfirm }: { onConfirm: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const [texto,   setTexto]   = useState("");

  return (
    <div style={{
      background: "rgba(254,242,242,0.6)", border: "1.5px solid #fecaca",
      borderRadius: "16px", padding: "2rem",
    }}>
      <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
        <div style={{
          background: "#fee2e2", borderRadius: "50%", width: "44px", height: "44px",
          flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem",
        }}>⚠️</div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontWeight: 800, fontSize: "1.1rem", color: "#0f172a", margin: "0 0 0.5rem" }}>
            Eliminar Cuenta
          </h2>
          <p style={{ fontSize: "0.9rem", color: "#475569", lineHeight: 1.6, margin: "0 0 1.5rem" }}>
            Esta acción es <strong>permanente e irreversible</strong>. Se borrarán todos tus datos,
            historial de créditos y documentos asociados de forma definitiva.
          </p>
          {!confirm ? (
            <button
              onClick={() => setConfirm(true)}
              style={{
                background: "#ef4444", color: "#fff", border: "none", borderRadius: "10px",
                padding: "0.7rem 1.5rem", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer",
              }}
            >
              Eliminar mi cuenta
            </button>
          ) : (
            <div style={{
              background: "#fff", border: "1.5px solid #fca5a5",
              borderRadius: "12px", padding: "1.25rem", maxWidth: "420px",
            }}>
              <p style={{ fontWeight: 700, color: "#ef4444", margin: "0 0 0.5rem", fontSize: "0.9rem" }}>
                ¿Estás completamente seguro?
              </p>
              <p style={{ fontSize: "0.85rem", color: "#64748b", margin: "0 0 1rem" }}>
                Escribe <strong>ELIMINAR</strong> para confirmar.
              </p>
              <Input value={texto} onChange={setTexto} placeholder="ELIMINAR" />
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
                <button
                  onClick={() => { setConfirm(false); setTexto(""); }}
                  style={{
                    background: "#f1f5f9", color: "#475569", border: "none",
                    borderRadius: "8px", padding: "0.6rem 1.25rem", fontWeight: 600, cursor: "pointer",
                  }}
                >
                  Cancelar
                </button>
                <button
                  disabled={texto !== "ELIMINAR"}
                  onClick={onConfirm}
                  style={{
                    background: texto === "ELIMINAR" ? "#ef4444" : "#fca5a5",
                    color: "#fff", border: "none", borderRadius: "8px",
                    padding: "0.6rem 1.25rem", fontWeight: 700,
                    cursor: texto === "ELIMINAR" ? "pointer" : "not-allowed",
                    transition: "background 0.2s",
                  }}
                >
                  Confirmar eliminación
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Componentes base ───────────────────────────────────
function Card({ title, subtitle, badge, children }: {
  title: string; subtitle: string; badge?: string; children: React.ReactNode;
}) {
  return (
    <div style={{
      background: "#fff", borderRadius: "16px",
      border: "1.5px solid #e2e8f0", overflow: "hidden",
      boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
    }}>
      <div style={{
        padding: "1.25rem 1.5rem", borderBottom: "1px solid #f1f5f9",
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: "1rem", color: "#0f172a", margin: 0 }}>{title}</h2>
          <p style={{ fontSize: "0.85rem", color: "#64748b", margin: "4px 0 0" }}>{subtitle}</p>
        </div>
        {badge && (
          <span style={{
            background: P_DIM, color: "#0a5c0a", fontSize: "0.65rem",
            fontWeight: 800, padding: "4px 10px", borderRadius: "999px",
            textTransform: "uppercase", letterSpacing: "0.08em",
          }}>
            {badge}
          </span>
        )}
      </div>
      <div style={{ padding: "1.5rem" }}>{children}</div>
    </div>
  );
}

function Field({ label, children, style }: {
  label: string; children: React.ReactNode; style?: React.CSSProperties;
}) {
  return (
    <div style={style}>
      <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text" }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      type={type}
      style={{
        width: "100%", padding: "0.6rem 0.875rem", borderRadius: "10px",
        border: "1.5px solid #e2e8f0", fontSize: "0.9rem", color: "#0f172a",
        background: "#f8fafc", outline: "none", boxSizing: "border-box",
        transition: "border-color 0.15s",
      }}
      onFocus={(e) => (e.target.style.borderColor = P)}
      onBlur={(e)  => (e.target.style.borderColor = "#e2e8f0")}
    />
  );
}

function Toggle({ label, value, onChange }: {
  label: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "0.75rem 0", borderBottom: "1px solid #f1f5f9",
    }}>
      <span style={{ fontSize: "0.9rem", color: "#475569" }}>{label}</span>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: "44px", height: "24px", borderRadius: "999px", border: "none",
          cursor: "pointer", transition: "background 0.2s", position: "relative",
          background: value ? P : "#cbd5e1",
        }}
      >
        <span style={{
          position: "absolute", top: "3px",
          left: value ? "23px" : "3px",
          width: "18px", height: "18px", borderRadius: "50%",
          background: "#fff", transition: "left 0.2s",
          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
        }} />
      </button>
    </div>
  );
}

function PrimaryBtn({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void | Promise<void>;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: P, color: "#0f172a", border: "none", borderRadius: "10px",
        padding: "0.7rem 1.5rem", fontWeight: 700, fontSize: "0.9rem",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.7 : 1,
        boxShadow: disabled ? "none" : `0 4px 12px ${P_GLOW}`,
        transition: "all 0.15s",
      }}
    >
      {children}
    </button>
  );
}
