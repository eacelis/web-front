"use client";

import { useMemo, useState, useCallback } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useEmpresaDashboard } from "@/modules/empresa/hooks/useEmpresaDashboard";
import { Product } from "@/modules/products/services/productService";
import { CATEGORY_OPTIONS, createCompanyProduct, CompanyProduct } from "@/modules/empresa/services/companyProductService";
import { updateProduct } from "@/modules/admin/services/adminProductService";
import { Sidebar } from "@/shared/ui/sideBar";
import Footer from "@/shared/ui/footer";
import { X, Plus, CheckCircle } from "lucide-react";

type OfferCategory = "creditos" | "inversiones";

interface OfferCardData {
  id: string;
  category: OfferCategory;
  title: string;
  provider: string;
  rows: Array<{ label: string; value: string; accent?: boolean }>;
  icon: "building" | "refresh" | "triangle" | "shield" | "book";
}

const PAGE_BG = "#F4F7FB";
const SURFACE = "#FFFFFF";
const BORDER = "#E7ECF3";
const TEXT = "#1E293B";
const TEXT_MUTED = "#64748B";
const BRAND = "#0ACF53";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const INVESTMENT_KEYWORDS = ["inversion", "investment", "fondo", "fund", "pagare", "deposito"];

function productToOffer(product: Product): OfferCardData {
  const typeLower = (product.type ?? "").toLowerCase();
  const nameLower = (product.name ?? "").toLowerCase();
  const isInvestment = INVESTMENT_KEYWORDS.some((kw) => typeLower.includes(kw) || nameLower.includes(kw));
  let icon: OfferCardData["icon"] = "building";
  if (nameLower.includes("revolv") || nameLower.includes("linea")) icon = "refresh";
  else if (nameLower.includes("factor")) icon = "triangle";
  else if (nameLower.includes("pagare") || nameLower.includes("segur")) icon = "shield";
  else if (nameLower.includes("fondo") || nameLower.includes("crecim")) icon = "book";
  return {
    id: product.id,
    category: isInvestment ? "inversiones" : "creditos",
    title: product.name,
    provider: product.company,
    icon,
    rows: [
      { label: "Monto máximo", value: formatCurrency(product.maxAmount) },
      { label: "Tasa anual", value: `Desde ${product.interestRate.toFixed(1)}%`, accent: true },
      { label: "Plazo", value: product.term },
    ],
  };
}

const EMPTY_FORM = { name: "", brand: "", category: "SMARTPHONE", price: "", description: "", imageUrl: "", sku: "" };

export default function CompanyDashboardPage() {
  const { user, userData, isLoading: authLoading, logout } = useAuth();
  const empresaId = user?.id ?? "";
  const { products, isLoading: dataLoading } = useEmpresaDashboard(empresaId);

  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [myProducts, setMyProducts] = useState<CompanyProduct[]>([]);

  // Estados para modal de edición
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState({ name: "", brand: "", category: "SMARTPHONE", price: "", description: "", imageUrl: "", isAvailable: true });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const companyName = userData?.name || user?.name || "Empresa Demo";
  const industry = userData?.industry || "Tecnología";

  const offers = useMemo<OfferCardData[]>(() => products.filter((p) => p.isActive).map(productToOffer), [products]);
  const filteredOffers = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return offers;
    return offers.filter((o) => `${o.title} ${o.provider} ${o.rows.map((r) => r.value).join(" ")}`.toLowerCase().includes(normalized));
  }, [offers, query]);

  const creditOffers = filteredOffers.filter((o) => o.category === "creditos");
  const investmentOffers = filteredOffers.filter((o) => o.category === "inversiones");
  const isLoading = authLoading || dataLoading;

  const openModal = () => { setForm(EMPTY_FORM); setFormError(""); setSuccessMsg(""); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setFormError(""); setSuccessMsg(""); };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setEditForm({
      name: product.name,
      brand: product.brand,
      category: (product.type ?? "SMARTPHONE").toUpperCase(),
      price: String(product.maxAmount),
      description: product.description ?? "",
      imageUrl: product.imageUrl,
      isAvailable: product.isActive,
    });
    setEditError("");
    setEditModalOpen(true);
  };

  const closeEditModal = () => { setEditModalOpen(false); setEditError(""); setEditingProduct(null); };

  const handleEditSave = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editForm.name.trim()) { setEditError("El nombre es obligatorio."); return; }
    if (!editForm.brand.trim()) { setEditError("La marca es obligatoria."); return; }
    const priceNum = Number(editForm.price);
    if (isNaN(priceNum) || priceNum <= 0) { setEditError("El precio debe ser un número positivo."); return; }
    setEditSaving(true); setEditError("");
    try {
      await updateProduct(editingProduct.id, {
        name: editForm.name.trim(),
        brand: editForm.brand.trim(),
        description: editForm.description.trim() || undefined,
        price: priceNum,
        imageUrl: editForm.imageUrl.trim() || undefined,
        isAvailable: editForm.isAvailable,
      });
      closeEditModal();
      window.location.reload();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Error al actualizar producto");
    } finally {
      setEditSaving(false);
    }
  }, [editForm, editingProduct]);

  const handleCreate = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { setFormError("El nombre es obligatorio."); return; }
    if (!form.brand.trim()) { setFormError("La marca es obligatoria."); return; }
    const priceNum = Number(form.price);
    if (isNaN(priceNum) || priceNum <= 0) { setFormError("El precio debe ser un número positivo."); return; }
    setSaving(true); setFormError("");
    try {
      const created = await createCompanyProduct({
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category,
        price: priceNum,
        description: form.description.trim() || undefined,
        imageUrl: form.imageUrl.trim() || undefined,
        sku: form.sku.trim() || undefined,
      });
      setMyProducts((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
      setSuccessMsg("Producto creado exitosamente.");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Error al crear producto");
    } finally {
      setSaving(false);
    }
  }, [form]);

  if (isLoading) return <LoadingState message="Cargando panel corporativo..." />;
  if (!user) return <LoadingState message="No hay sesión activa. Redirigiendo..." />;
  if (user.role !== "empresa") return <LoadingState message="Esta vista está reservada para empresas." />;

  return (
    <div style={{ display: "flex", height: "100vh", width: "100%", overflow: "hidden" }}>
      <Sidebar role={user.role} onSignOut={logout} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", background: PAGE_BG, overflow: "hidden" }}>
        <header style={{ background: SURFACE, borderBottom: `1px solid ${BORDER}`, padding: "1.2rem 1.8rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: "320px", maxWidth: "740px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.9rem 1rem", background: "#F8FAFC", border: `1px solid ${BORDER}`, borderRadius: "14px" }}>
              <SearchIcon />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar producto o beneficio..." style={{ width: "100%", border: "none", outline: "none", background: "transparent", color: TEXT, fontSize: "0.98rem" }} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginLeft: "auto" }}>
            <button onClick={openModal} style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.65rem 1.25rem", borderRadius: "14px", border: "none", background: BRAND, color: "#fff", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer", boxShadow: "0 8px 20px rgba(10,207,83,0.18)" }}>
              <Plus style={{ width: 18, height: 18 }} /> Nuevo Producto
            </button>
            <div style={{ width: "1px", height: "36px", background: BORDER }} />
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 700, color: TEXT }}>{companyName}</div>
              <div style={{ color: TEXT_MUTED, fontSize: "0.88rem" }}>{industry}</div>
            </div>
            <CompanyAvatar name={companyName} />
          </div>
        </header>

        <main style={{ flex: 1, overflowY: "auto" }}>
          <div style={{ padding: "1.9rem 1.8rem 2.5rem" }}>
            <div style={{ marginBottom: "2rem" }}>
              <h1 style={{ margin: 0, color: TEXT, fontSize: "2.1rem", fontWeight: 800 }}>Panel de Ofertas</h1>
              <p style={{ margin: "0.45rem 0 0", color: TEXT_MUTED, fontSize: "1rem" }}>Gestiona tus líneas de crédito e inversiones para {industry.toLowerCase()} desde un solo lugar.</p>
            </div>

            {myProducts.length > 0 && (
              <div style={{ marginBottom: "2rem" }}>
                <SectionHeader title="Mis Productos" actionLabel="Ver todos" icon={<SectionIcon kind="credit" />} />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
                  {myProducts.map((p) => (
                    <div key={p.id} style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: "16px", padding: "1rem 1.25rem" }}>
                      <div style={{ fontWeight: 700, color: TEXT, fontSize: "0.95rem" }}>{p.name}</div>
                      <div style={{ color: TEXT_MUTED, fontSize: "0.82rem", marginTop: "0.25rem" }}>{p.brand} · {CATEGORY_OPTIONS[p.category] ?? p.category}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.75rem" }}>
                        <span style={{ fontWeight: 800, color: TEXT, fontSize: "1.05rem" }}>{formatCurrency(Number(p.price))}</span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", padding: "0.25rem 0.75rem", borderRadius: "999px", fontSize: "0.75rem", fontWeight: 600, background: p.isAvailable ? "#ECFDF5" : "#F1F5F9", color: p.isAvailable ? "#059669" : TEXT_MUTED }}>
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: p.isAvailable ? "#10B981" : "#94A3B8" }} />
                          {p.isAvailable ? "Activo" : "Inactivo"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <SectionHeader title="Créditos" actionLabel="Ver todos los créditos" icon={<SectionIcon kind="credit" />} />
            <OfferGrid offers={creditOffers} onManage={(id) => { const p = products.find((x) => x.id === id); if (p) openEditModal(p); }} emptyLabel="No encontramos líneas de crédito para esa búsqueda." />
            <div style={{ height: "2.4rem" }} />
            <SectionHeader title="Inversiones" actionLabel="Ver todas las inversiones" icon={<SectionIcon kind="investment" />} />
            <OfferGrid offers={investmentOffers} onManage={(id) => { const p = products.find((x) => x.id === id); if (p) openEditModal(p); }} emptyLabel="No encontramos inversiones para esa búsqueda." />
          </div>
          <div style={{ padding: "0 1.8rem 1.5rem" }}><Footer /></div>
        </main>
      </div>

      {showModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)", padding: "1rem" }} onClick={closeModal}>
          <div style={{ width: "100%", maxWidth: "520px", background: SURFACE, borderRadius: "20px", boxShadow: "0 25px 60px rgba(0,0,0,0.15)" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${BORDER}`, padding: "1.25rem 1.5rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800, color: TEXT }}>Nuevo Producto</h2>
              <button onClick={closeModal} style={{ border: "none", background: "transparent", cursor: "pointer", padding: "0.5rem", borderRadius: "8px", color: TEXT_MUTED }}><X style={{ width: 20, height: 20 }} /></button>
            </div>
            {successMsg && (
              <div style={{ margin: "1rem 1.5rem 0", padding: "0.85rem 1rem", borderRadius: "12px", background: "#ECFDF5", border: "1px solid #A7F3D0", display: "flex", alignItems: "center", gap: "0.5rem", color: "#065F46", fontSize: "0.9rem", fontWeight: 600 }}>
                <CheckCircle style={{ width: 18, height: 18 }} /> {successMsg}
              </div>
            )}
            <form onSubmit={handleCreate} style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              {formError && <div style={{ padding: "0.75rem 1rem", borderRadius: "12px", background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", fontSize: "0.88rem" }}>{formError}</div>}
              <div>
                <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Nombre del producto *</label>
                <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="iPhone 16 Pro Max" style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Marca *</label>
                <input value={form.brand} onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))} placeholder="Apple" style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Categoría *</label>
                  <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT, background: SURFACE }}>
                    {Object.entries(CATEGORY_OPTIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Precio (COP) *</label>
                  <input type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} placeholder="5000000" style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT }} />
                </div>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Descripción</label>
                <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} placeholder="Descripción del producto..." style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT, resize: "vertical" }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>URL de imagen</label>
                <input value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} placeholder="https://ejemplo.com/imagen.jpg" style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>SKU</label>
                <input value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))} placeholder="PROD-001" style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT }} />
              </div>
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                <button type="button" onClick={closeModal} style={{ flex: 1, padding: "0.75rem", borderRadius: "14px", border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, fontWeight: 600, fontSize: "0.9rem", cursor: "pointer" }}>Cancelar</button>
                <button type="submit" disabled={saving} style={{ flex: 1, padding: "0.75rem", borderRadius: "14px", border: "none", background: BRAND, color: "#fff", fontWeight: 700, fontSize: "0.9rem", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.6 : 1 }}>
                  {saving ? "Creando..." : "Crear Producto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editModalOpen && editingProduct && (
        <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)", padding: "1rem" }} onClick={closeEditModal}>
          <div style={{ width: "100%", maxWidth: "520px", background: SURFACE, borderRadius: "20px", boxShadow: "0 25px 60px rgba(0,0,0,0.15)" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${BORDER}`, padding: "1.25rem 1.5rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800, color: TEXT }}>Editar Producto</h2>
              <button onClick={closeEditModal} style={{ border: "none", background: "transparent", cursor: "pointer", padding: "0.5rem", borderRadius: "8px", color: TEXT_MUTED }}><X style={{ width: 20, height: 20 }} /></button>
            </div>
            <form onSubmit={handleEditSave} style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              {editError && <div style={{ padding: "0.75rem 1rem", borderRadius: "12px", background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", fontSize: "0.88rem" }}>{editError}</div>}
              <div>
                <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Nombre del producto *</label>
                <input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} placeholder="iPhone 16 Pro Max" style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Marca *</label>
                <input value={editForm.brand} onChange={(e) => setEditForm((f) => ({ ...f, brand: e.target.value }))} placeholder="Apple" style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Categoría *</label>
                  <select value={editForm.category} onChange={(e) => setEditForm((f) => ({ ...f, category: e.target.value }))} style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT, background: SURFACE }}>
                    {Object.entries(CATEGORY_OPTIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Precio (COP) *</label>
                  <input type="number" value={editForm.price} onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))} placeholder="5000000" style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT }} />
                </div>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>Descripción</label>
                <textarea value={editForm.description} onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))} rows={3} placeholder="Descripción del producto..." style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT, resize: "vertical" }} />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.35rem", fontSize: "0.875rem", fontWeight: 600, color: TEXT }}>URL de imagen</label>
                <input value={editForm.imageUrl} onChange={(e) => setEditForm((f) => ({ ...f, imageUrl: e.target.value }))} placeholder="https://ejemplo.com/imagen.jpg" style={{ width: "100%", padding: "0.7rem 1rem", borderRadius: "12px", border: `1px solid ${BORDER}`, fontSize: "0.9rem", outline: "none", color: TEXT }} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <input type="checkbox" id="edit-isAvailable" checked={editForm.isAvailable} onChange={(e) => setEditForm((f) => ({ ...f, isAvailable: e.target.checked }))} style={{ width: "18px", height: "18px", accentColor: BRAND, cursor: "pointer" }} />
                <label htmlFor="edit-isAvailable" style={{ color: TEXT, fontSize: "0.9rem", fontWeight: 600, cursor: "pointer" }}>Producto activo</label>
              </div>
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                <button type="button" onClick={closeEditModal} style={{ flex: 1, padding: "0.75rem", borderRadius: "14px", border: `1px solid ${BORDER}`, background: SURFACE, color: TEXT, fontWeight: 600, fontSize: "0.9rem", cursor: "pointer" }}>Cancelar</button>
                <button type="submit" disabled={editSaving} style={{ flex: 1, padding: "0.75rem", borderRadius: "14px", border: "none", background: BRAND, color: "#fff", fontWeight: 700, fontSize: "0.9rem", cursor: editSaving ? "not-allowed" : "pointer", opacity: editSaving ? 0.6 : 1 }}>
                  {editSaving ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .company-bell {
          width: 44px; height: 44px; border-radius: 14px;
          border: 1px solid ${BORDER}; background: #F8FAFC;
          display: grid; place-items: center; cursor: pointer;
        }
        .company-bell:hover { background: #F1F5F9; }
      `}</style>
    </div>
  );
}

function SectionHeader({ title, actionLabel, icon }: { title: string; actionLabel: string; icon: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
        <div style={{ width: "28px", height: "28px", borderRadius: "8px", background: "#EAFBF0", display: "grid", placeItems: "center" }}>{icon}</div>
        <h2 style={{ margin: 0, color: TEXT, fontSize: "1.15rem", fontWeight: 800 }}>{title}</h2>
      </div>
      <button type="button" style={{ border: "none", background: "transparent", color: BRAND, fontWeight: 600, cursor: "pointer", fontSize: "0.95rem" }}>{actionLabel}</button>
    </div>
  );
}

function OfferGrid({ offers, onManage, emptyLabel }: { offers: OfferCardData[]; onManage: (id: string) => void; emptyLabel: string }) {
  if (offers.length === 0) return <div style={{ background: SURFACE, border: `1px dashed ${BORDER}`, borderRadius: "24px", padding: "2rem", color: TEXT_MUTED }}>{emptyLabel}</div>;
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.25rem" }}>
      {offers.map((offer) => <OfferCard key={offer.id} offer={offer} onManage={() => onManage(offer.id)} />)}
    </div>
  );
}

function OfferCard({ offer, onManage }: { offer: OfferCardData; onManage: () => void }) {
  return (
    <article style={{ background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: "24px", padding: "1.35rem", boxShadow: "0 16px 30px rgba(15, 23, 42, 0.04)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.35rem" }}>
        <div style={{ width: "38px", height: "38px", borderRadius: "14px", border: `1px solid ${BORDER}`, background: "#F8FAFC", display: "grid", placeItems: "center", flexShrink: 0 }}>
          <OfferIcon kind={offer.icon} />
        </div>
        <div>
          <h3 style={{ margin: 0, color: TEXT, fontSize: "1.02rem", fontWeight: 800 }}>{offer.title}</h3>
          <p style={{ margin: "0.25rem 0 0", color: "#94A3B8", fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>{offer.provider}</p>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.95rem", marginBottom: "1.5rem" }}>
        {offer.rows.map((row) => (
          <div key={row.label} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem" }}>
            <span style={{ color: "#71829B", fontSize: "0.98rem" }}>{row.label}</span>
            <span style={{ color: row.accent ? BRAND : TEXT, fontWeight: row.accent ? 800 : 600, fontSize: "0.98rem", textAlign: "right" }}>{row.value}</span>
          </div>
        ))}
      </div>
      <button type="button" onClick={onManage} style={{ width: "100%", border: "none", borderRadius: "16px", background: BRAND, color: "#FFFFFF", padding: "0.95rem 1rem", fontWeight: 800, fontSize: "1rem", cursor: "pointer", boxShadow: "0 14px 26px rgba(10, 207, 83, 0.18)" }}>Gestionar</button>
    </article>
  );
}

function CompanyAvatar({ name }: { name: string }) {
  return <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#111827", color: "#fff", border: `2px solid ${BRAND}`, display: "grid", placeItems: "center", fontWeight: 800, fontSize: "0.95rem" }}>{name.charAt(0).toUpperCase()}</div>;
}

function LoadingState({ message }: { message: string }) {
  return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: PAGE_BG, color: TEXT_MUTED }}>{message}</div>;
}

function SearchIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function SectionIcon({ kind }: { kind: "credit" | "investment" }) {
  if (kind === "credit") return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><g stroke={BRAND} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M7 10H7.01M11 10H17M7 14H13" /></g></svg>;
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><g stroke={BRAND} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 16L10 10L14 14L20 8" /><path d="M15 8H20V13" /></g></svg>;
}

function OfferIcon({ kind }: { kind: OfferCardData["icon"] }) {
  const icons: Record<string, React.ReactNode> = {
    building: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><g stroke={BRAND} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 21V7L12 4L18 7V21" /><path d="M9 10H9.01M12 10H12.01M15 10H15.01M9 14H9.01M12 14H12.01M15 14H15.01M10 21V17H14V21" /></g></svg>,
    refresh: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><g stroke={BRAND} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12A9 9 0 0 1 18.6 6.6L21 9" /><path d="M21 3V9H15" /><path d="M21 12A9 9 0 0 1 5.4 17.4L3 15" /><path d="M3 21V15H9" /></g></svg>,
    triangle: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><g stroke={BRAND} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4L20 20H4L12 4Z" /></g></svg>,
    shield: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><g stroke={BRAND} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3L19 6V11C19 15.5 15.8 19.7 12 21C8.2 19.7 5 15.5 5 11V6L12 3Z" /><path d="M9.5 12.2L11.3 14L14.8 10.5" /></g></svg>,
    book: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><g stroke={BRAND} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11V20H5.5A1.5 1.5 0 0 1 4 18.5V5.5Z" /><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13V20H18.5A1.5 1.5 0 0 0 20 18.5V5.5Z" /></g></svg>,
  };
  return <>{icons[kind] ?? icons.building}</>;
}