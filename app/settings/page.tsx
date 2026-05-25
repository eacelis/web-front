"use client";

import { useState } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/shared/ui/sideBar";

const P       = "#0ACF53";
const P_DIM   = "rgba(10,207,83,0.1)";
const P_GLOW  = "rgba(10,207,83,0.25)";
const P_BORDER = "rgba(10,207,83,0.2)";
const PAGE_BG  = "#F4F7FB";
const SURFACE  = "#FFFFFF";
const BORDER   = "#E7ECF3";
const TEXT     = "#1E293B";
const TEXT_MUTED = "#64748B";

type Section = "empresa" | "seguridad" | "notificaciones" | "plan" | "eliminar";

export default function CompanySettingsPage() {
  const { user, userData, isLoading, logout } = useAuth();
  const router = useRouter();
  const [active, setActive] = useState<Section>("empresa");

  if (isLoading) return <LoadingScreen />;
  if (!user) { router.push("/login"); return null; }

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", overflow: "hidden" }}>
      <Sidebar role={user.role} onSignOut={logout} />

      <main style={{ flex: 1, overflowY: "auto", background: PAGE_BG, padding: "2.5rem" }}>
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: TEXT, margin: 0 }}>
            Configuración
          </h1>
          <p style={{ color: TEXT_MUTED, marginTop: "0.35rem", fontSize: "0.95rem" }}>
            Administra la información y preferencias de tu empresa.
          </p>
        </div>

        <div style={{ display: "flex", gap: "2rem", alignItems: "flex-start" }}>
          {/* Nav lateral */}
          <aside style={{ width: "220px", flexShrink: 0 }}>
            <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {[
                { id: "empresa",        icon: "🏢", label: "Datos de Empresa" },
                { id: "seguridad",      icon: "🔒", label: "Seguridad" },
                { id: "notificaciones", icon: "🔔", label: "Notificaciones" },
                { id: "plan",           icon: "💼", label: "Plan y Facturación" },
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
                    color: active === item.id ? "#0f172a" : TEXT_MUTED,
                    boxShadow: active === item.id ? `0 4px 12px ${P_GLOW}` : "none",
                  }}
                >
                  <span>{item.icon}</span> {item.label}
                </button>
              ))}

              <div style={{ borderTop: `1px solid ${BORDER}`, marginTop: "12px", paddingTop: "12px" }}>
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

            {/* Badge plan */}
            <div style={{
              marginTop: "1.5rem", padding: "1rem", borderRadius: "12px",
              background: P_DIM, border: `1px solid ${P_BORDER}`,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#065f46", marginBottom: "6px" }}>
                <span>✅</span>
                <span style={{ fontSize: "0.65rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {(userData?.employees ?? 50) >= 50 ? "Plan Corporativo" : "Plan Pyme"}
                </span>
              </div>
              <p style={{ fontSize: "0.78rem", color: TEXT_MUTED, lineHeight: 1.5, margin: 0 }}>
                Acceso completo a candidatos, ofertas y reportes de cartera.
              </p>
            </div>
          </aside>

          {/* Contenido */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {active === "empresa"        && <EmpresaSection user={user} userData={userData} />}
            {active === "seguridad"      && <SeguridadSection />}
            {active === "notificaciones" && <NotificacionesSection />}
            {active === "plan"           && <PlanSection userData={userData} />}
            {active === "eliminar"       && <EliminarSection onConfirm={logout} />}
          </div>
        </div>
      </main>
    </div>
  );
}

// ── Datos de Empresa ───────────────────────────────────
function EmpresaSection({ user, userData }: { user: { name: string; email: string } | null; userData: Record<string, unknown> | null }) {
  const [form, setForm] = useState({
    nombre:    (userData?.name as string)         ?? user?.name ?? "Mi Empresa S.A.S.",
    rfc:       (userData?.rfc as string)          ?? "EMP123456789",
    industria: (userData?.industry as string)     ?? "Tecnología",
    empleados: String(userData?.employees         ?? 50),
    anio:      String(userData?.foundedYear       ?? 2018),
    email:     user?.email                        ?? "contacto@empresa.com",
    telefono:  (userData?.phone as string)        ?? "+57 300 123 4567",
    sitio:     (userData?.website as string)      ?? "https://miempresa.com",
    direccion: (userData?.address as string)      ?? "Calle 100 #15-30, Bogotá",
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <>
      <Card title="Información de la Empresa" subtitle="Datos legales y de contacto de tu organización.">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
          <Field label="Nombre / Razón Social" style={{ gridColumn: "1 / -1" }}>
            <Input value={form.nombre} onChange={(v) => setForm({ ...form, nombre: v })} placeholder="Mi Empresa S.A.S." />
          </Field>
          <Field label="RFC / NIT">
            <Input value={form.rfc} onChange={(v) => setForm({ ...form, rfc: v })} placeholder="EMP123456789" />
          </Field>
          <Field label="Industria / Sector">
            <select
              value={form.industria}
              onChange={(e) => setForm({ ...form, industria: e.target.value })}
              style={selectStyle}
            >
              {["Tecnología","Finanzas","Retail","Manufactura","Salud","Educación","Construcción","Logística","Otro"].map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </Field>
          <Field label="Número de Empleados">
            <Input value={form.empleados} onChange={(v) => setForm({ ...form, empleados: v })} placeholder="50" type="number" />
          </Field>
          <Field label="Año de Fundación">
            <Input value={form.anio} onChange={(v) => setForm({ ...form, anio: v })} placeholder="2018" type="number" />
          </Field>
        </div>
      </Card>

      <Card title="Contacto" subtitle="Información de contacto pública de la empresa.">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
          <Field label="Correo Corporativo">
            <Input value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="contacto@empresa.com" type="email" />
          </Field>
          <Field label="Teléfono">
            <Input value={form.telefono} onChange={(v) => setForm({ ...form, telefono: v })} placeholder="+57 300 ..." type="tel" />
          </Field>
          <Field label="Sitio Web">
            <Input value={form.sitio} onChange={(v) => setForm({ ...form, sitio: v })} placeholder="https://miempresa.com" />
          </Field>
          <Field label="Dirección Fiscal">
            <Input value={form.direccion} onChange={(v) => setForm({ ...form, direccion: v })} placeholder="Calle, ciudad, país" />
          </Field>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1.5rem" }}>
          <PrimaryBtn onClick={handleSave}>{saved ? "✓ Guardado" : "💾 Guardar Cambios"}</PrimaryBtn>
        </div>
      </Card>
    </>
  );
}

// ── Seguridad ──────────────────────────────────────────
function SeguridadSection() {
  const [form, setForm]   = useState({ actual: "", nueva: "", confirmar: "" });
  const [error, setError] = useState("");
  const [ok, setOk]       = useState(false);

  const handleUpdate = () => {
    if (form.nueva.length < 8)           { setError("Mínimo 8 caracteres."); return; }
    if (form.nueva !== form.confirmar)   { setError("Las contraseñas no coinciden."); return; }
    setError(""); setOk(true);
    setForm({ actual: "", nueva: "", confirmar: "" });
    setTimeout(() => setOk(false), 2500);
  };

  return (
    <Card title="Seguridad" subtitle="Gestiona el acceso y contraseña de la cuenta." badge="🔐 Seguro">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", maxWidth: "480px" }}>
        <Field label="Contraseña Actual">
          <Input value={form.actual}    onChange={(v) => setForm({ ...form, actual: v })}    placeholder="••••••••" type="password" />
        </Field>
        <Field label="Nueva Contraseña">
          <Input value={form.nueva}     onChange={(v) => setForm({ ...form, nueva: v })}     placeholder="Mín. 8 caracteres" type="password" />
        </Field>
        <Field label="Confirmar Nueva Contraseña">
          <Input value={form.confirmar} onChange={(v) => setForm({ ...form, confirmar: v })} placeholder="Repite la nueva contraseña" type="password" />
        </Field>
        {error && <p style={{ color: "#ef4444", fontSize: "0.85rem", margin: 0 }}>⚠️ {error}</p>}
        {ok    && <p style={{ color: "#0ACF53", fontSize: "0.85rem", margin: 0 }}>✓ Contraseña actualizada correctamente.</p>}
        <button
          onClick={handleUpdate}
          style={{
            background: P_DIM, color: "#065f46", border: `1px solid ${P_BORDER}`,
            borderRadius: "10px", padding: "0.65rem 1.5rem",
            fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", alignSelf: "flex-start",
          }}
        >
          Actualizar Contraseña
        </button>
      </div>

      <div style={{ marginTop: "2rem", paddingTop: "1.5rem", borderTop: `1px solid ${BORDER}` }}>
        <p style={{ fontWeight: 700, fontSize: "0.9rem", color: TEXT, margin: "0 0 0.75rem" }}>
          Autenticación en dos pasos
        </p>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "1rem 1.25rem", borderRadius: "12px",
          background: "#F8FAFC", border: `1px solid ${BORDER}`,
        }}>
          <div>
            <p style={{ margin: 0, fontWeight: 600, fontSize: "0.9rem", color: TEXT }}>2FA por correo electrónico</p>
            <p style={{ margin: "0.2rem 0 0", fontSize: "0.82rem", color: TEXT_MUTED }}>Recibe un código cada vez que inicies sesión.</p>
          </div>
          <Toggle2FA />
        </div>
      </div>
    </Card>
  );
}

// ── Notificaciones ─────────────────────────────────────
function NotificacionesSection() {
  const [saved, setSaved] = useState(false);
  const [prefs, setPrefs] = useState({
    candidatos:   true,
    pagos:        true,
    ofertas:      false,
    reportes:     true,
    sms:          false,
    resumenEmail: true,
  });

  const toggle = (key: keyof typeof prefs) =>
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <Card title="Notificaciones" subtitle="Elige qué alertas quieres recibir y por qué canal.">
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <div>
          <p style={{ fontWeight: 700, fontSize: "0.9rem", color: TEXT, margin: "0 0 0.5rem" }}>Actividad</p>
          <Toggle label="Nuevos candidatos aplicantes"          value={prefs.candidatos}   onChange={() => toggle("candidatos")} />
          <Toggle label="Confirmaciones de pago de candidatos"  value={prefs.pagos}        onChange={() => toggle("pagos")} />
          <Toggle label="Nuevas ofertas disponibles en el marketplace" value={prefs.ofertas} onChange={() => toggle("ofertas")} />
          <Toggle label="Reportes mensuales de cartera"         value={prefs.reportes}     onChange={() => toggle("reportes")} />
        </div>
        <div>
          <p style={{ fontWeight: 700, fontSize: "0.9rem", color: TEXT, margin: "0 0 0.5rem" }}>Canales</p>
          <Toggle label="Notificaciones por SMS"                value={prefs.sms}          onChange={() => toggle("sms")} />
          <Toggle label="Resumen semanal por correo electrónico" value={prefs.resumenEmail} onChange={() => toggle("resumenEmail")} />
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

// ── Plan y Facturación ─────────────────────────────────
function PlanSection({ userData }: { userData: Record<string, unknown> | null }) {
  const employees = typeof userData?.employees === "number" ? userData.employees : 50;
  const isPyme    = employees < 50;
  const plan      = isPyme ? "Plan Pyme" : "Plan Corporativo";
  const price     = isPyme ? "$299.000 / mes" : "$799.000 / mes";
  const features  = isPyme
    ? ["Hasta 49 empleados", "Hasta 100 candidatos/mes", "Reportes básicos", "Soporte por correo"]
    : ["Empleados ilimitados", "Candidatos ilimitados", "Reportes avanzados + exportación", "Soporte prioritario 24/7", "API de integración"];

  return (
    <>
      <Card title="Plan Actual" subtitle="Resumen de tu suscripción vigente.">
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "1.25rem", borderRadius: "14px",
          background: P_DIM, border: `1px solid ${P_BORDER}`,
          marginBottom: "1.25rem",
        }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: "1.1rem", color: TEXT }}>{plan}</div>
            <div style={{ fontSize: "0.88rem", color: TEXT_MUTED, marginTop: "0.2rem" }}>
              Próxima renovación: 10 de mayo de 2026
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 900, fontSize: "1.4rem", color: P }}>{price}</div>
            <span style={{
              display: "inline-block", background: "#EAFBF0", color: "#0ACF53",
              fontSize: "0.7rem", fontWeight: 800, padding: "0.2rem 0.65rem",
              borderRadius: "999px", textTransform: "uppercase", letterSpacing: "0.06em",
            }}>Activo</span>
          </div>
        </div>

        <p style={{ fontWeight: 700, fontSize: "0.88rem", color: TEXT_MUTED, margin: "0 0 0.75rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Incluye
        </p>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          {features.map((f) => (
            <li key={f} style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.9rem", color: TEXT }}>
              <span style={{ color: P, fontWeight: 800 }}>✓</span> {f}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Cambiar Plan" subtitle="Actualiza o degrada tu suscripción en cualquier momento.">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          {[
            { name: "Plan Pyme",        price: "$299.000 / mes", desc: "Hasta 49 empleados y 100 candidatos.",    current: isPyme },
            { name: "Plan Corporativo", price: "$799.000 / mes", desc: "Sin límites, API y soporte prioritario.", current: !isPyme },
          ].map((opt) => (
            <div
              key={opt.name}
              style={{
                padding: "1.25rem", borderRadius: "14px",
                border: opt.current ? `2px solid ${P}` : `1px solid ${BORDER}`,
                background: opt.current ? P_DIM : "#F8FAFC",
                position: "relative",
              }}
            >
              {opt.current && (
                <span style={{
                  position: "absolute", top: "0.75rem", right: "0.75rem",
                  background: P, color: "#fff", fontSize: "0.65rem", fontWeight: 800,
                  padding: "0.2rem 0.6rem", borderRadius: "999px", textTransform: "uppercase",
                }}>Actual</span>
              )}
              <div style={{ fontWeight: 800, fontSize: "1rem", color: TEXT, marginBottom: "0.3rem" }}>{opt.name}</div>
              <div style={{ fontWeight: 900, fontSize: "1.15rem", color: P, marginBottom: "0.5rem" }}>{opt.price}</div>
              <div style={{ fontSize: "0.85rem", color: TEXT_MUTED, marginBottom: "1rem" }}>{opt.desc}</div>
              {!opt.current && (
                <button style={{
                  width: "100%", border: "none", borderRadius: "10px",
                  background: P, color: "#fff", padding: "0.6rem",
                  fontWeight: 700, fontSize: "0.88rem", cursor: "pointer",
                  boxShadow: `0 4px 12px ${P_GLOW}`,
                }}>
                  Cambiar a este plan
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card title="Historial de Pagos" subtitle="Últimas facturas de tu suscripción.">
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
          <thead>
            <tr style={{ color: TEXT_MUTED, textAlign: "left" }}>
              {["Fecha", "Descripción", "Monto", "Estado"].map((h) => (
                <th key={h} style={{ padding: "0.5rem 0.75rem", fontWeight: 700, borderBottom: `1px solid ${BORDER}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { fecha: "10 abr 2026", desc: plan, monto: price.split(" /")[0], estado: "Pagado" },
              { fecha: "10 mar 2026", desc: plan, monto: price.split(" /")[0], estado: "Pagado" },
              { fecha: "10 feb 2026", desc: plan, monto: price.split(" /")[0], estado: "Pagado" },
            ].map((row, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${BORDER}` }}>
                <td style={{ padding: "0.75rem" }}>{row.fecha}</td>
                <td style={{ padding: "0.75rem" }}>{row.desc}</td>
                <td style={{ padding: "0.75rem", fontWeight: 700 }}>{row.monto}</td>
                <td style={{ padding: "0.75rem" }}>
                  <span style={{
                    background: "#EAFBF0", color: "#0ACF53",
                    fontSize: "0.72rem", fontWeight: 800,
                    padding: "0.2rem 0.65rem", borderRadius: "999px",
                  }}>{row.estado}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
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
          <h2 style={{ fontWeight: 800, fontSize: "1.1rem", color: TEXT, margin: "0 0 0.5rem" }}>
            Eliminar Cuenta de Empresa
          </h2>
          <p style={{ fontSize: "0.9rem", color: "#475569", lineHeight: 1.6, margin: "0 0 1.5rem" }}>
            Esta acción es <strong>permanente e irreversible</strong>. Se eliminarán todos los datos de la empresa,
            historial de candidatos, ofertas configuradas y accesos del equipo.
          </p>
          {!confirm ? (
            <button
              onClick={() => setConfirm(true)}
              style={{
                background: "#ef4444", color: "#fff", border: "none", borderRadius: "10px",
                padding: "0.7rem 1.5rem", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer",
              }}
            >
              Eliminar cuenta de empresa
            </button>
          ) : (
            <div style={{
              background: SURFACE, border: "1.5px solid #fca5a5",
              borderRadius: "12px", padding: "1.25rem", maxWidth: "420px",
            }}>
              <p style={{ fontWeight: 700, color: "#ef4444", margin: "0 0 0.5rem", fontSize: "0.9rem" }}>
                ¿Estás completamente seguro?
              </p>
              <p style={{ fontSize: "0.85rem", color: TEXT_MUTED, margin: "0 0 1rem" }}>
                Escribe <strong>ELIMINAR</strong> para confirmar.
              </p>
              <Input value={texto} onChange={setTexto} placeholder="ELIMINAR" />
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
                <button
                  onClick={() => { setConfirm(false); setTexto(""); }}
                  style={{
                    background: "#f1f5f9", color: TEXT_MUTED, border: "none",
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
      background: SURFACE, borderRadius: "16px",
      border: `1.5px solid ${BORDER}`, overflow: "hidden",
      boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
    }}>
      <div style={{
        padding: "1.25rem 1.5rem", borderBottom: `1px solid ${BORDER}`,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div>
          <h2 style={{ fontWeight: 800, fontSize: "1rem", color: TEXT, margin: 0 }}>{title}</h2>
          <p style={{ fontSize: "0.85rem", color: TEXT_MUTED, margin: "4px 0 0" }}>{subtitle}</p>
        </div>
        {badge && (
          <span style={{
            background: P_DIM, color: "#065f46", fontSize: "0.65rem",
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
        border: "1.5px solid #e2e8f0", fontSize: "0.9rem", color: TEXT,
        background: "#f8fafc", outline: "none", boxSizing: "border-box",
        transition: "border-color 0.15s",
      }}
      onFocus={(e) => (e.target.style.borderColor = P)}
      onBlur={(e)  => (e.target.style.borderColor = "#e2e8f0")}
    />
  );
}

function Toggle({ label, value, onChange }: {
  label: string; value: boolean; onChange: () => void;
}) {
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "0.75rem 0", borderBottom: `1px solid ${BORDER}`,
    }}>
      <span style={{ fontSize: "0.9rem", color: TEXT_MUTED }}>{label}</span>
      <button
        type="button"
        onClick={onChange}
        style={{
          width: "44px", height: "24px", borderRadius: "999px", border: "none",
          cursor: "pointer", transition: "background 0.2s", position: "relative",
          background: value ? P : "#cbd5e1", flexShrink: 0,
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

function Toggle2FA() {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      style={{
        width: "44px", height: "24px", borderRadius: "999px", border: "none",
        cursor: "pointer", transition: "background 0.2s", position: "relative",
        background: on ? P : "#cbd5e1", flexShrink: 0,
      }}
    >
      <span style={{
        position: "absolute", top: "3px",
        left: on ? "23px" : "3px",
        width: "18px", height: "18px", borderRadius: "50%",
        background: "#fff", transition: "left 0.2s",
        boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
      }} />
    </button>
  );
}

function PrimaryBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: P, color: "#0f172a", border: "none", borderRadius: "10px",
        padding: "0.7rem 1.5rem", fontWeight: 700, fontSize: "0.9rem",
        cursor: "pointer", boxShadow: `0 4px 12px ${P_GLOW}`, transition: "all 0.15s",
      }}
    >
      {children}
    </button>
  );
}

const selectStyle: React.CSSProperties = {
  width: "100%", padding: "0.6rem 0.875rem", borderRadius: "10px",
  border: "1.5px solid #e2e8f0", fontSize: "0.9rem", color: TEXT,
  background: "#f8fafc", outline: "none", cursor: "pointer",
};

function LoadingScreen() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: PAGE_BG, color: TEXT_MUTED }}>
      Cargando...
    </div>
  );
}
