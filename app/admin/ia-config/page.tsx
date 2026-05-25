"use client";

import { useEffect, useMemo, useState } from "react";
import { Sidebar } from "@/shared/ui/sideBar";
import {
  ChevronDown,
  CircleAlert,
  Clock3,
  Plus,
  Settings2,
} from "lucide-react";

interface Version {
  id: string;
  name: string;
  status: "draft" | "published";
  createdAt: string;
  author: string;
  ponderations: Record<string, number>;
  thresholds: { bajo: number; medio: number; alto: number };
  variables: Array<{ name: string; label: string; type: string }>;
}

interface SampleUser {
  id: string;
  name: string;
  rawData: Record<string, number>;
}

const formatPercentage = (value: number) => `${Math.round(value * 100)}%`;

const calculateImpactBars = (
  sampleUsers: SampleUser[],
  thresholds: { bajo: number; medio: number; alto: number }
) => {
  if (sampleUsers.length === 0) {
    return [
      { label: "Bajo",  value: 0, color: "bg-emerald-500", height: 24 },
      { label: "Medio", value: 0, color: "bg-amber-400",   height: 24 },
      { label: "Alto",  value: 0, color: "bg-rose-400",    height: 24 },
    ];
  }

  const counts = { bajo: 0, medio: 0, alto: 0 };
  sampleUsers.forEach((user) => {
    const total = Object.values(user.rawData).reduce((sum, v) => sum + v, 0);
    if (total < thresholds.bajo * 2)       counts.bajo  += 1;
    else if (total < thresholds.medio * 2) counts.medio += 1;
    else                                   counts.alto  += 1;
  });

  return [
    { label: "Bajo",  value: Math.round((counts.bajo  / sampleUsers.length) * 100), color: "bg-emerald-500", height: 88 },
    { label: "Medio", value: Math.round((counts.medio / sampleUsers.length) * 100), color: "bg-amber-400",   height: 56 },
    { label: "Alto",  value: Math.round((counts.alto  / sampleUsers.length) * 100), color: "bg-rose-400",    height: 34 },
  ];
};

export default function IAConfigPage() {
  const [versions,        setVersions]        = useState<Version[]>([]);
  const [sampleUsers,     setSampleUsers]     = useState<SampleUser[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<Version | null>(null);

  useEffect(() => {
    const mockVersions: Version[] = [
      {
        id: "v2.3", name: "Borrador v2.3", status: "draft",
        createdAt: "2024-10-15T10:00:00Z", author: "R. Méndez",
        ponderations: { pagos_electronicos: 0.40, billeteras_digitales: 0.30, servicios_publicos: 0.20, suscripciones: 0.10 },
        thresholds: { bajo: 300, medio: 600, alto: 800 },
        variables: [
          { name: "pagos_electronicos",  label: "Pagos Electrónicos",    type: "numeric" },
          { name: "billeteras_digitales",label: "Billeteras Digitales",  type: "numeric" },
          { name: "servicios_publicos",  label: "Servicios Públicos",    type: "numeric" },
          { name: "suscripciones",       label: "Suscripciones Digitales", type: "numeric" },
        ],
      },
      {
        id: "v2.2", name: "Versión v2.2", status: "published",
        createdAt: "2024-10-01T10:00:00Z", author: "C. Ruiz",
        ponderations: { pagos_electronicos: 0.40, billeteras_digitales: 0.30, servicios_publicos: 0.20, suscripciones: 0.10 },
        thresholds: { bajo: 300, medio: 600, alto: 800 },
        variables: [
          { name: "pagos_electronicos",  label: "Pagos Electrónicos",    type: "numeric" },
          { name: "billeteras_digitales",label: "Billeteras Digitales",  type: "numeric" },
          { name: "servicios_publicos",  label: "Servicios Públicos",    type: "numeric" },
          { name: "suscripciones",       label: "Suscripciones Digitales", type: "numeric" },
        ],
      },
      {
        id: "v2.1", name: "Versión v2.1", status: "draft",
        createdAt: "2024-09-01T10:00:00Z", author: "R. Méndez",
        ponderations: { pagos_electronicos: 0.35, billeteras_digitales: 0.35, servicios_publicos: 0.20, suscripciones: 0.10 },
        thresholds: { bajo: 300, medio: 600, alto: 800 },
        variables: [
          { name: "pagos_electronicos",  label: "Pagos Electrónicos",    type: "numeric" },
          { name: "billeteras_digitales",label: "Billeteras Digitales",  type: "numeric" },
          { name: "servicios_publicos",  label: "Servicios Públicos",    type: "numeric" },
          { name: "suscripciones",       label: "Suscripciones Digitales", type: "numeric" },
        ],
      },
    ];

    const mockUsers: SampleUser[] = [
      { id: "1", name: "Ana Martínez", rawData: { pagos_electronicos: 450, billeteras_digitales: 300, servicios_publicos: 200, suscripciones: 100 } },
      { id: "2", name: "Carlos Ruiz",  rawData: { pagos_electronicos: 800, billeteras_digitales: 600, servicios_publicos: 400, suscripciones: 200 } },
      { id: "3", name: "María López",  rawData: { pagos_electronicos: 200, billeteras_digitales: 150, servicios_publicos: 100, suscripciones: 50  } },
    ];

    const ordered = [...mockVersions].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    setVersions(ordered);
    setSampleUsers(mockUsers);
    setSelectedVersion(
      ordered.find((v) => v.status === "published") ?? ordered[0] ?? null
    );
  }, []);

  const activeVersionRows = useMemo(
    () =>
      versions.slice(0, 3).map((version) => ({
        version:    version.id.toUpperCase(),
        status:     version.status,
        scorecard:  version.author,
        modifiedAt: new Date(version.createdAt).toLocaleDateString("es-CO"),
        action:     version.status === "published" ? "Editar" : "Ver",
      })),
    [versions]
  );

  const parameterRows = useMemo(() => {
    if (!selectedVersion) return [];
    return selectedVersion.variables.slice(0, 4).map((variable) => ({
      label: variable.label,
      value: selectedVersion.ponderations[variable.name] ?? 0,
    }));
  }, [selectedVersion]);

  const impactBars = useMemo(() => {
    if (!selectedVersion) return [];
    return calculateImpactBars(sampleUsers, selectedVersion.thresholds);
  }, [sampleUsers, selectedVersion]);

  return (
    <div className="flex min-h-screen bg-[#f3f5f7]">
      <Sidebar role="admin" className="min-h-screen" />

      <main className="flex-1 px-6 py-6 text-slate-900">
        <div className="mx-auto max-w-7xl">

          {/* Header */}
          <header className="mb-5 flex flex-col gap-4">
            <div>
              <h1 className="text-[30px] font-bold tracking-tight text-slate-900">
                Configuración Maestra del Motor de IA
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Gestión avanzada de scoring crediticio y modelos predictivos basados en comportamiento digital.
              </p>
            </div>
            <div>
              <button className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600">
                <Plus className="h-4 w-4" />
                Crear Nueva Configuración
              </button>
            </div>
          </header>

          {/* Grid principal */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2.1fr)_320px]">

            {/* Panel izquierdo */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Modelos Activos y Trazabilidad
                </h2>
                <Clock3 className="h-4 w-4 text-slate-400" />
              </div>

              {/* Tabla de versiones */}
              <div className="overflow-hidden rounded-xl border border-slate-100">
                <div className="grid grid-cols-[0.9fr_1fr_1.2fr_1fr_0.8fr] bg-slate-50 px-4 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  <span>Versión</span>
                  <span>Estado</span>
                  <span>Scorecard</span>
                  <span>Modificación</span>
                  <span>Acciones</span>
                </div>

                {activeVersionRows.map((row, index) => (
                  <div
                    key={row.version}
                    className={`grid grid-cols-[0.9fr_1fr_1.2fr_1fr_0.8fr] items-center px-4 py-4 text-sm ${
                      index !== activeVersionRows.length - 1 ? "border-t border-slate-100" : ""
                    }`}
                  >
                    <span className="font-semibold text-slate-700">{row.version}</span>
                    <span>
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        row.status === "published"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}>
                        {row.status === "published" ? "Activa" : "Archivado"}
                      </span>
                    </span>
                    <span className="text-slate-600 whitespace-pre-line">{row.scorecard}</span>
                    <span className="text-slate-500">{row.modifiedAt}</span>
                    <button className="text-left text-sm font-semibold text-emerald-500 hover:text-emerald-600">
                      {row.action}
                    </button>
                  </div>
                ))}
              </div>

              {/* Parámetros globales */}
              <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Settings2 className="h-4 w-4 text-emerald-600" />
                  <h3 className="text-sm font-semibold text-slate-900">
                    Parámetros Globales de Cálculo
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {parameterRows.map((parameter) => (
                    <div key={parameter.label} className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-slate-700">{parameter.label}</span>
                        <span className="text-sm font-semibold text-emerald-500">
                          {formatPercentage(parameter.value)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100">
                        <div
                          className="h-2 rounded-full bg-emerald-500"
                          style={{ width: formatPercentage(parameter.value) }}
                        />
                      </div>
                      <div className="mt-2 text-[10px] text-slate-300">
                        Peso relativo en el motor de scoring
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Panel derecho */}
            <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Simulación de Impacto</h2>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-6 flex h-44 items-end justify-between gap-4 rounded-xl border border-dashed border-slate-200 bg-white px-4 py-3">
                  {impactBars.map((bar) => (
                    <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">{bar.value}%</span>
                      <div
                        className={`w-full rounded-t-md ${bar.color}`}
                        style={{ height: `${bar.height}px` }}
                      />
                      <span className="text-[11px] text-slate-400">{bar.label}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    <span>Distribución Riesgo</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                    <span>Simulación Especial</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-4 text-xs text-amber-800">
                <div className="flex items-start gap-2">
                  <CircleAlert className="mt-0.5 h-4 w-4 text-amber-500" />
                  <p>
                    Los cambios propuestos aumentarán la exposición en segmento medio y desplazarán parte del score hacia revisión extendida.
                  </p>
                </div>
              </div>
            </aside>
          </section>

          {/* Footer */}
          <footer className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-2 text-emerald-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Editando
              </span>
              <span className="font-semibold text-slate-700">
                {selectedVersion?.name ?? "Borrador v2.3"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
                Recalcular Portafolio
              </button>
              <button className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800">
                Guardar Borrador
              </button>
              <button className="rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600">
                Publicar a Producción
              </button>
            </div>
          </footer>

        </div>
      </main>
    </div>
  );
}