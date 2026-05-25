"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/modules/auth/hooks/useAuth";
import { useAdminProducts } from "@/modules/admin/hooks/useAdminProducts";
import { AdminProduct, updateProduct, deleteProduct } from "@/modules/admin/services/adminProductService";
import { Sidebar } from "@/shared/ui/sideBar";
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  Package,
  TrendingUp,
  DollarSign,
} from "lucide-react";

const PAGE_SIZE = 8;

const CATEGORY_LABELS: Record<string, string> = {
  SMARTPHONE: "Smartphone",
  LAPTOP: "Laptop",
  TABLET: "Tablet",
  SMARTWATCH: "Smartwatch",
  HEADPHONES: "Audífonos",
  GAMING_CONSOLE: "Consola",
  CAMERA: "Cámara",
  ACCESSORY: "Accesorio",
  OTHER: "Otro",
};

const getCompanyBadgeColor = (index: number) => {
  const tones = [
    "bg-sky-500/15 text-sky-700",
    "bg-teal-500/15 text-teal-700",
    "bg-emerald-500/15 text-emerald-700",
    "bg-amber-500/15 text-amber-700",
    "bg-purple-500/15 text-purple-700",
  ];
  return tones[index % tones.length];
};

const getInitials = (name: string) =>
  name.split(" ").slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");

const formatPrice = (value: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 }).format(value);

type ModalMode = "detail" | "edit" | "delete" | null;

export default function ProductsAdminPage() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const { products, loading, error, setProducts, refetch } = useAdminProducts();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selected, setSelected] = useState<AdminProduct | null>(null);
  const [editForm, setEditForm] = useState({ name: "", brand: "", description: "", price: "", imageUrl: "", isAvailable: true });
  const [editError, setEditError] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [deleteSaving, setDeleteSaving] = useState(false);

  const openDetail = (p: AdminProduct) => { setSelected(p); setModalMode("detail"); };
  const openEdit = (p: AdminProduct) => {
    setSelected(p);
    setEditForm({ name: p.name, brand: p.brand, description: p.description ?? "", price: String(p.price), imageUrl: p.imageUrl ?? "", isAvailable: p.isAvailable });
    setEditError(""); setEditSaving(false);
    setModalMode("edit");
  };
  const openDelete = (p: AdminProduct) => { setSelected(p); setDeleteSaving(false); setModalMode("delete"); };
  const closeModal = () => { setModalMode(null); setSelected(null); setEditError(""); };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (!editForm.name.trim()) { setEditError("El nombre es obligatorio."); return; }
    if (!editForm.brand.trim()) { setEditError("La marca es obligatoria."); return; }
    const priceNum = Number(editForm.price);
    if (isNaN(priceNum) || priceNum <= 0) { setEditError("El precio debe ser un número positivo."); return; }
    setEditSaving(true); setEditError("");
    try {
      const updated = await updateProduct(selected.id, {
        name: editForm.name.trim(),
        brand: editForm.brand.trim(),
        description: editForm.description.trim() || undefined,
        price: priceNum,
        imageUrl: editForm.imageUrl.trim() || undefined,
        isAvailable: editForm.isAvailable,
      });
      setProducts((prev) => prev.map((p) => (p.id === selected.id ? updated : p)));
      closeModal();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Error al actualizar");
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setDeleteSaving(true);
    try {
      await deleteProduct(selected.id);
      setProducts((prev) => prev.filter((p) => p.id !== selected.id));
      closeModal();
    } catch {
    } finally {
      setDeleteSaving(false);
    }
  };

  const filteredProducts = useMemo(() => {
    let filtered = [...products];
    const term = search.toLowerCase().trim();
    if (term) {
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          (p.company?.name ?? "").toLowerCase().includes(term) ||
          p.brand.toLowerCase().includes(term)
      );
    }
    if (categoryFilter) {
      filtered = filtered.filter((p) => p.category === categoryFilter);
    }
    return filtered;
  }, [products, search, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const activePage = Math.min(currentPage, totalPages);
  const paginatedProducts = useMemo(
    () => filteredProducts.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE),
    [filteredProducts, activePage]
  );

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.isAvailable).length;
    const averagePrice = totalProducts > 0 ? products.reduce((sum, p) => sum + Number(p.price), 0) / totalProducts : 0;
    return { totalProducts, activeProducts, averagePrice };
  }, [products]);

  const toggleStatus = (id: string) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, isAvailable: !p.isAvailable } : p)));
  };

  if (authLoading) {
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
      <Sidebar role="admin" className="min-h-screen" onSignOut={logout} />
      <main className="flex-1 overflow-y-auto">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Administración de Productos</h1>
            <p className="mt-2 text-lg text-slate-500">Gestiona el catálogo, edita productos y controla su estado.</p>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8 space-y-8">
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl p-4 bg-emerald-100"><Package className="h-6 w-6 text-emerald-600" /></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Total Productos</p>
                  <p className="mt-1 text-3xl font-bold text-slate-900">{stats.totalProducts}</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl p-4 bg-sky-100"><TrendingUp className="h-6 w-6 text-sky-600" /></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Activos</p>
                  <p className="mt-1 text-3xl font-bold text-slate-900">{stats.activeProducts}</p>
                  <p className="text-sm text-slate-500">{stats.totalProducts > 0 ? `${Math.round((stats.activeProducts / stats.totalProducts) * 100)}%` : "0%"}</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl p-4 bg-amber-100"><DollarSign className="h-6 w-6 text-amber-600" /></div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Precio Promedio</p>
                  <p className="mt-1 text-3xl font-bold text-slate-900">{formatPrice(Math.round(stats.averagePrice))}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-4 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full max-w-xl">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} placeholder="Buscar por nombre, marca o empresa..." className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" />
              </div>
              <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-400">
                <option value="">Todas las categorías</option>
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (<option key={key} value={key}>{label}</option>))}
              </select>
            </div>

            {loading ? (
              <div className="px-6 py-16 text-center text-slate-400 text-sm">Cargando productos...</div>
            ) : error ? (
              <div className="px-6 py-16 text-center text-red-500 text-sm">{error}</div>
            ) : paginatedProducts.length === 0 ? (
              <div className="px-6 py-16 text-center text-slate-400 text-sm">No se encontraron productos.</div>
            ) : (
              <div className="overflow-x-auto">
                <div className="min-w-[900px]">
                  <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] bg-slate-50 px-6 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                    <span>Producto</span><span>Categoría</span><span>Precio</span><span>Estado</span><span>Acciones</span>
                  </div>
                  {paginatedProducts.map((product, i) => (
                    <div key={product.id} className={`grid grid-cols-[2fr_1fr_1fr_1fr_1fr] items-center px-6 py-4 text-sm ${i !== paginatedProducts.length - 1 ? "border-b border-slate-100" : ""}`}>
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold ${getCompanyBadgeColor(i)}`}>
                          {getInitials(product.company?.name ?? product.brand)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{product.name}</p>
                          <p className="text-xs text-slate-400">{product.company?.name ?? product.brand}</p>
                        </div>
                      </div>
                      <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{CATEGORY_LABELS[product.category] ?? product.category}</span>
                      <span className="font-semibold text-slate-900">{formatPrice(Number(product.price))}</span>
                      <button onClick={() => toggleStatus(product.id)} className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${product.isAvailable ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />{product.isAvailable ? "Activo" : "Inactivo"}
                      </button>
                      <div className="flex items-center gap-1">
                        <button onClick={() => openDetail(product)} className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700" aria-label={`Ver ${product.name}`}><Eye className="h-4 w-4" /></button>
                        <button onClick={() => openEdit(product)} className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600" aria-label={`Editar ${product.name}`}><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => openDelete(product)} className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600" aria-label={`Eliminar ${product.name}`}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
              <span>Mostrando {paginatedProducts.length} de {filteredProducts.length} productos</span>
              <div className="flex items-center gap-2">
                <button disabled={activePage === 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50">Anterior</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button key={page} onClick={() => setCurrentPage(page)} className={`h-8 w-8 rounded-lg text-sm font-medium transition ${activePage === page ? "bg-emerald-500 text-white" : "border border-slate-200 text-slate-500 hover:bg-slate-50"}`}>{page}</button>
                ))}
                <button disabled={activePage >= totalPages} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50">Siguiente</button>
              </div>
            </div>
          </section>

          <footer className="py-6 text-center text-sm text-slate-400">© 2026 Crédito Libre — Sistema de Gestión Administrativa.</footer>
        </div>
      </main>

      {/* DETAIL MODAL */}
      {modalMode === "detail" && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={closeModal}>
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-xl font-bold text-slate-900">Detalle del Producto</h2>
              <button onClick={closeModal} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4 px-6 py-6">
              <div className="flex items-center gap-4">
                <div className={`flex h-14 w-14 items-center justify-center rounded-xl text-lg font-bold ${getCompanyBadgeColor(0)}`}>
                  {getInitials(selected.company?.name ?? selected.brand)}
                </div>
                <div>
                  <p className="text-xl font-bold text-slate-900">{selected.name}</p>
                  <p className="text-sm text-slate-500">{selected.company?.name ?? selected.brand}</p>
                </div>
              </div>
              {selected.imageUrl && (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <img src={selected.imageUrl} alt={selected.name} className="h-48 w-full object-cover" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Precio</p><p className="mt-1 text-lg font-bold text-slate-900">{formatPrice(Number(selected.price))}</p></div>
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Categoría</p><p className="mt-1 text-lg font-bold text-slate-900">{CATEGORY_LABELS[selected.category] ?? selected.category}</p></div>
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Marca</p><p className="mt-1 text-lg font-bold text-slate-900">{selected.brand}</p></div>
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Estado</p><p className={`mt-1 text-lg font-bold ${selected.isAvailable ? "text-emerald-600" : "text-slate-500"}`}>{selected.isAvailable ? "Activo" : "Inactivo"}</p></div>
                {selected.sku && <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">SKU</p><p className="mt-1 text-lg font-bold font-mono text-slate-900">{selected.sku}</p></div>}
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Moneda</p><p className="mt-1 text-lg font-bold text-slate-900">{selected.currency}</p></div>
              </div>
              {selected.description && (
                <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Descripción</p><p className="mt-2 text-sm leading-relaxed text-slate-700">{selected.description}</p></div>
              )}
              <div className="grid grid-cols-2 gap-4 text-xs text-slate-400">
                <div><span className="font-semibold">Creado:</span> {new Date(selected.createdAt).toLocaleDateString("es-CO", { year: "numeric", month: "short", day: "numeric" })}</div>
                <div><span className="font-semibold">Actualizado:</span> {new Date(selected.updatedAt).toLocaleDateString("es-CO", { year: "numeric", month: "short", day: "numeric" })}</div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <button onClick={() => { closeModal(); openEdit(selected); }} className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-100">Editar</button>
              <button onClick={() => { closeModal(); openDelete(selected); }} className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100">Eliminar</button>
              <button onClick={closeModal} className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600">Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {modalMode === "edit" && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={closeModal}>
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="text-xl font-bold text-slate-900">Editar Producto</h2>
              <button onClick={closeModal} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-5 px-6 py-6">
              {editError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{editError}</div>
              )}
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Nombre *</label>
                <input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Marca *</label>
                <input value={editForm.brand} onChange={(e) => setEditForm((f) => ({ ...f, brand: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Precio (COP) *</label>
                <input type="number" value={editForm.price} onChange={(e) => setEditForm((f) => ({ ...f, price: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Descripción</label>
                <textarea value={editForm.description} onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">URL Imagen</label>
                <input value={editForm.imageUrl} onChange={(e) => setEditForm((f) => ({ ...f, imageUrl: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={editForm.isAvailable} onChange={(e) => setEditForm((f) => ({ ...f, isAvailable: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-400" />
                <span className="text-sm font-semibold text-slate-700">Producto activo</span>
              </label>
            </form>
            <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
              <button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Cancelar</button>
              <button onClick={handleEditSubmit} disabled={editSaving} className="rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-50">
                {editSaving ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {modalMode === "delete" && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={closeModal}>
          <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center gap-4">
              <div className="rounded-2xl bg-rose-100 p-3"><Trash2 className="h-6 w-6 text-rose-600" /></div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Eliminar Producto</h3>
                <p className="mt-1 text-sm text-slate-500">Esta acción desactivará el producto.</p>
              </div>
            </div>
            <div className="mb-6 rounded-xl bg-slate-50 p-4">
              <p className="font-semibold text-slate-900">{selected.name}</p>
              <p className="text-sm text-slate-500">{selected.brand} · {CATEGORY_LABELS[selected.category] ?? selected.category} · {formatPrice(Number(selected.price))}</p>
            </div>
            <p className="mb-6 text-sm text-slate-600">¿Estás seguro de que deseas eliminar <span className="font-semibold">{selected.name}</span>? El producto será marcado como inactivo.</p>
            <div className="flex gap-3">
              <button onClick={closeModal} className="flex-1 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Cancelar</button>
              <button onClick={handleDelete} disabled={deleteSaving} className="flex-1 rounded-xl bg-rose-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-rose-600 disabled:opacity-50">
                {deleteSaving ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}