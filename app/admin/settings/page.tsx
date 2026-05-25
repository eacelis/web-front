"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { getAdminProfile, changeAdminPassword, deleteAdminAccount, AdminProfile } from "@/modules/admin/services/adminService";
import { Sidebar } from "@/shared/ui/sideBar";
import {
  User,
  Lock,
  Bell,
  Shield,
  Sliders,
  Trash2,
  Save,
  CheckCircle,
  Loader2,
} from "lucide-react";

type Section = "perfil" | "seguridad" | "notificaciones" | "plataforma" | "eliminar";

const NAV_ITEMS: { id: Section; icon: React.ReactNode; label: string }[] = [
  { id: "perfil",         icon: <User className="h-4 w-4" />,    label: "Perfil de Admin"    },
  { id: "seguridad",      icon: <Lock className="h-4 w-4" />,    label: "Seguridad"          },
  { id: "notificaciones", icon: <Bell className="h-4 w-4" />,    label: "Notificaciones"     },
  { id: "plataforma",     icon: <Sliders className="h-4 w-4" />, label: "Plataforma"         },
];

export default function AdminSettingsPage() {
  const { user, logout, isLoading } = useAuth();
  const [active, setActive] = useState<Section>("perfil");

  if (isLoading) {
    return (
      <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 flex items-center justify-center text-slate-500">Cargando...</main>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
        <Sidebar role="admin" className="min-h-screen" />
        <main className="flex-1 flex items-center justify-center text-red-600">Acceso denegado.</main>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#eef3f7]">
      <Sidebar role="admin" className="h-screen" onSignOut={logout} />

      <main className="flex-1 overflow-y-auto">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Configuración</h1>
            <p className="mt-2 text-lg text-slate-500">Gestiona tu perfil, seguridad y preferencias del sistema.</p>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
          <div className="flex gap-8 items-start">

            <aside className="w-56 flex-shrink-0">
              <nav className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActive(item.id)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-left transition-all ${
                      active === item.id
                        ? "bg-emerald-500 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}

                <div className="my-1 border-t border-slate-100" />

                <button
                  onClick={() => setActive("eliminar")}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-left transition-all ${
                    active === "eliminar"
                      ? "bg-rose-100 text-rose-700"
                      : "text-rose-500 hover:bg-rose-50"
                  }`}
                >
                  <Trash2 className="h-4 w-4" />
                  Eliminar Cuenta
                </button>
              </nav>

              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">Admin</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Acceso completo al sistema. Todos los permisos habilitados.
                </p>
              </div>
            </aside>

            <div className="flex-1 flex flex-col gap-6">
              {active === "perfil"         && <PerfilSection userId={user.id} />}
              {active === "seguridad"      && <SeguridadSection userId={user.id} />}
              {active === "notificaciones" && <NotificacionesSection />}
              {active === "plataforma"     && <PlataformaSection />}
              {active === "eliminar"       && <EliminarSection userId={user.id} onConfirm={logout} />}
            </div>
          </div>

          <footer className="py-10 text-center text-sm text-slate-400">
            © 2026 Crédito Libre — Sistema de Gestión Administrativa.
          </footer>
        </div>
      </main>
    </div>
  );
}

function PerfilSection({ userId }: { userId: string }) {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getAdminProfile(userId)
      .then(setProfile)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <div className="text-slate-500 py-8">Cargando perfil...</div>;
  if (error) return <div className="text-red-600 py-4">Error: {error}</div>;
  if (!profile) return null;

  const regDate = new Date(profile.createdAt).toLocaleDateString("es-CO", {
    day: "2-digit", month: "long", year: "numeric",
  });

  return (
    <>
      <Card
        title="Información Personal"
        subtitle="Datos de identificación del administrador."
        badge={<><Shield className="h-3 w-3" /> Admin</>}
      >
        <div className="grid grid-cols-2 gap-5">
          <div className="grid grid-cols-1 gap-4" style={{ gridColumn: "1 / -1" }}>
            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-xl font-bold text-emerald-600">
                {profile.name.split(" ").map(n => n[0]).join("").slice(0, 2)}
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900">{profile.name}</p>
                <p className="text-sm text-slate-500">{profile.email}</p>
              </div>
              <span className={`ml-auto inline-flex rounded-full px-3 py-1 text-xs font-semibold ${profile.isActive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                {profile.isActive ? "Activo" : "Inactivo"}
              </span>
            </div>
          </div>
          <Field label="Nombre completo">
            <input
              value={profile.name}
              readOnly
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm text-slate-500 cursor-not-allowed"
            />
          </Field>
          <Field label="Correo electrónico">
            <input
              value={profile.email}
              readOnly
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm text-slate-500 cursor-not-allowed"
            />
          </Field>
          <Field label="Nivel de acceso">
            <input
              value="Super Admin"
              readOnly
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm text-slate-500 cursor-not-allowed"
            />
          </Field>
          <Field label="Fecha de registro">
            <input
              value={regDate}
              readOnly
              className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm text-slate-500 cursor-not-allowed"
            />
          </Field>
        </div>
      </Card>

      <Card title="Permisos Activos" subtitle="Acciones habilitadas para este administrador.">
        <div className="grid grid-cols-2 gap-3">
          {[
            "Gestionar usuarios",
            "Revisar documentos",
            "Configurar IA",
            "Administrar empresas",
            "Ver reportes",
            "Modificar productos",
          ].map((p) => (
            <div key={p} className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2">
              <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              <span className="text-sm font-medium text-slate-700">{p}</span>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

function SeguridadSection({ userId }: { userId: string }) {
  const [form, setForm] = useState({ actual: "", nueva: "", confirmar: "" });
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!form.actual) { setError("Ingresa tu contraseña actual."); return; }
    if (form.nueva.length < 8) { setError("La nueva contraseña debe tener mínimo 8 caracteres."); return; }
    if (form.nueva !== form.confirmar) { setError("Las contraseñas no coinciden."); return; }
    setError("");
    setLoading(true);
    try {
      await changeAdminPassword(userId, form.actual, form.nueva);
      setOk(true);
      setForm({ actual: "", nueva: "", confirmar: "" });
      setTimeout(() => setOk(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al actualizar contraseña");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card title="Cambiar Contraseña" subtitle="Actualiza la contraseña de acceso al panel." badge={<><Lock className="h-3 w-3" /> Seguro</>}>
        <div className="flex flex-col gap-4 max-w-md">
          <Field label="Contraseña actual">
            <Input value={form.actual}    onChange={(v) => setForm({ ...form, actual: v })}    placeholder="••••••••" type="password" />
          </Field>
          <Field label="Nueva contraseña">
            <Input value={form.nueva}     onChange={(v) => setForm({ ...form, nueva: v })}     placeholder="Mín. 8 caracteres" type="password" />
          </Field>
          <Field label="Confirmar contraseña">
            <Input value={form.confirmar} onChange={(v) => setForm({ ...form, confirmar: v })} placeholder="Repite la nueva contraseña" type="password" />
          </Field>
          {error && <p className="text-sm text-rose-600">⚠️ {error}</p>}
          {ok    && <p className="text-sm text-emerald-600">✓ Contraseña actualizada correctamente.</p>}
          <button
            onClick={handleUpdate}
            disabled={loading}
            className="self-start inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Actualizar contraseña
          </button>
        </div>
      </Card>

      <Card title="Sesiones Activas" subtitle="Dispositivos con sesión iniciada en este momento.">
        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">Sesión actual</p>
            <p className="text-xs text-slate-500 mt-0.5">Iniciada en este navegador</p>
          </div>
          <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">Actual</span>
        </div>
      </Card>
    </>
  );
}

function NotificacionesSection() {
  const [saved, setSaved] = useState(false);
  const [prefs, setPrefs] = useState({
    nuevoUsuario: true, documentoPend: true, alertaSeguridad: true, reporteSemanal: false, erroresSistema: true, sms: false,
  });
  const toggle = (k: keyof typeof prefs) => setPrefs((p) => ({ ...p, [k]: !p[k] }));

  return (
    <Card title="Notificaciones" subtitle="Elige qué alertas del sistema quieres recibir.">
      <div className="flex flex-col gap-6">
        <div>
          <p className="text-sm font-bold text-slate-800 mb-2">Actividad de usuarios</p>
          <ToggleRow label="Nuevo usuario registrado"              value={prefs.nuevoUsuario}    onChange={() => toggle("nuevoUsuario")} />
          <ToggleRow label="Documento pendiente de revisión"       value={prefs.documentoPend}   onChange={() => toggle("documentoPend")} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800 mb-2">Sistema</p>
          <ToggleRow label="Alertas de seguridad"                  value={prefs.alertaSeguridad} onChange={() => toggle("alertaSeguridad")} />
          <ToggleRow label="Errores críticos del sistema"          value={prefs.erroresSistema}  onChange={() => toggle("erroresSistema")} />
          <ToggleRow label="Reporte semanal de actividad"          value={prefs.reporteSemanal}  onChange={() => toggle("reporteSemanal")} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800 mb-2">Canales</p>
          <ToggleRow label="Notificaciones por SMS"                value={prefs.sms}             onChange={() => toggle("sms")} />
        </div>
        <div className="flex justify-end">
          <SaveBtn saved={saved} onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }} />
        </div>
      </div>
    </Card>
  );
}

function PlataformaSection() {
  const [saved, setSaved] = useState(false);
  const [mantenimiento, setMant] = useState(false);
  const [registros, setRegistros] = useState(true);
  const [scoreMin, setScoreMin] = useState("600");
  const [maxIntentos, setMaxInt] = useState("5");
  const [retentionDays, setRet] = useState("90");
  const [idioma, setIdioma] = useState("es");

  return (
    <>
      <Card title="Configuración General" subtitle="Parámetros globales de operación de la plataforma.">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">Modo mantenimiento</p>
              <p className="text-xs text-slate-500 mt-0.5">Bloquea el acceso de usuarios mientras realizas cambios.</p>
            </div>
            <Toggle value={mantenimiento} onChange={() => setMant((v) => !v)} />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">Registro de actividad (logs)</p>
              <p className="text-xs text-slate-500 mt-0.5">Guarda un historial de todas las acciones administrativas.</p>
            </div>
            <Toggle value={registros} onChange={() => setRegistros((v) => !v)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Idioma por defecto">
              <select
                value={idioma}
                onChange={(e) => setIdioma(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-400"
              >
                <option value="es">🇨🇴 Español (LATAM)</option>
                <option value="en">🇺🇸 English</option>
                <option value="pt">🇧🇷 Português</option>
              </select>
            </Field>
            <Field label="Retención de logs (días)">
              <Input value={retentionDays} onChange={setRet} placeholder="90" type="number" />
            </Field>
          </div>
        </div>
      </Card>

      <Card title="Parámetros de Crédito" subtitle="Reglas base que aplican a toda la plataforma.">
        <div className="grid grid-cols-2 gap-5">
          <Field label="Score mínimo para aprobar">
            <Input value={scoreMin}    onChange={setScoreMin}   placeholder="600" type="number" />
          </Field>
          <Field label="Máx. intentos de login fallidos">
            <Input value={maxIntentos} onChange={setMaxInt}     placeholder="5"   type="number" />
          </Field>
        </div>
        <div className="flex justify-end mt-5">
          <SaveBtn saved={saved} onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }} />
        </div>
      </Card>
    </>
  );
}

function EliminarSection({ userId, onConfirm }: { userId: string; onConfirm: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const [texto, setTexto] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setLoading(true);
    setError("");
    try {
      await deleteAdminAccount(userId);
      onConfirm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al eliminar la cuenta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-6">
      <div className="flex gap-4 items-start">
        <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-rose-100 text-xl">
          ⚠️
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-900">Eliminar Cuenta de Administrador</h2>
          <p className="mt-1 text-sm text-slate-500 leading-relaxed mb-5">
            Esta acción es <strong>permanente e irreversible</strong>. Se eliminarán todos los registros,
            configuraciones y accesos asociados a este perfil de administrador.
          </p>
          {!confirm ? (
            <button
              onClick={() => setConfirm(true)}
              className="rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600"
            >
              Eliminar cuenta
            </button>
          ) : (
            <div className="rounded-2xl border border-rose-200 bg-white p-5 max-w-sm">
              <p className="text-sm font-bold text-rose-600 mb-1">¿Estás completamente seguro?</p>
              <p className="text-xs text-slate-500 mb-3">Escribe <strong>ELIMINAR</strong> para confirmar.</p>
              <Input value={texto} onChange={setTexto} placeholder="ELIMINAR" />
              {error && <p className="text-sm text-rose-600 mt-2">⚠️ {error}</p>}
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => { setConfirm(false); setTexto(""); setError(""); }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  Cancelar
                </button>
                <button
                  disabled={texto !== "ELIMINAR" || loading}
                  onClick={handleDelete}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white transition ${
                    texto === "ELIMINAR" && !loading ? "bg-rose-500 hover:bg-rose-600" : "bg-rose-300 cursor-not-allowed"
                  }`}
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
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

function Card({ title, subtitle, badge, children }: {
  title: string; subtitle: string; badge?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        {badge && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
            {badge}
          </span>
        )}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function Field({ label, children, style }: { label: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={style}>
      <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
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
      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
    />
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative h-6 w-11 flex-shrink-0 rounded-full border-none transition-colors duration-200 ${value ? "bg-emerald-500" : "bg-slate-300"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200 ${value ? "left-5" : "left-0.5"}`} />
    </button>
  );
}

function ToggleRow({ label, value, onChange }: { label: string; value: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-3">
      <span className="text-sm text-slate-600">{label}</span>
      <Toggle value={value} onChange={onChange} />
    </div>
  );
}

function SaveBtn({ saved, onClick }: { saved: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600"
    >
      {saved ? <><CheckCircle className="h-4 w-4" /> Guardado</> : <><Save className="h-4 w-4" /> Guardar cambios</>}
    </button>
  );
}