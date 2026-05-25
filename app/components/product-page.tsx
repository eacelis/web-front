"use client";

import { useState, useEffect } from "react";

export default function ProductPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: "#f6f8f6", color: "#0f170d" }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
     
      {/* HERO */}
      <section style={{
        paddingTop: 120, paddingBottom: 80,
        background: "radial-gradient(circle at 60% 50%, rgba(19,236,19,0.08) 0%, transparent 65%), #f6f8f6",
        minHeight: "90vh", display: "flex", alignItems: "center"
      }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 1.5rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "center" }}>
          <div>
            <span style={{
              display: "inline-block", padding: "0.4rem 1rem",
              background: "rgba(19,236,19,0.12)", color: "#13ec13",
              fontWeight: 700, fontSize: "0.7rem", letterSpacing: "0.12em",
              textTransform: "uppercase", borderRadius: 9999, marginBottom: "1.5rem"
            }}>● V3.0 AI ENGINE LIVE</span>
            <h1 style={{
              fontSize: "clamp(2.8rem, 5vw, 4.5rem)", fontWeight: 900,
              lineHeight: 1, letterSpacing: "-0.04em", marginBottom: "1.5rem"
            }}>
              Más allá del Buró:{" "}
              <span style={{
                color: "#13ec13",
                textDecoration: "underline",
                textDecorationThickness: 6,
                textDecorationColor: "rgba(19,236,19,0.4)",
                textUnderlineOffset: 6
              }}>Inteligencia de Datos</span>{" "}
              para Crédito Real
            </h1>
            <p style={{ fontSize: "1.15rem", color: "#475569", lineHeight: 1.7, marginBottom: "2rem", maxWidth: 480 }}>
              Nuestra tecnología de scoring alternativo analiza fuentes de datos no tradicionales para desbloquear el crédito para la economía invisible.
            </p>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              <button style={{
                background: "#13ec13", border: "none", cursor: "pointer",
                fontWeight: 800, fontSize: "1rem", color: "#0f170d",
                padding: "0.9rem 2rem", borderRadius: 12,
                boxShadow: "0 8px 24px rgba(19,236,19,0.35)",
                display: "flex", alignItems: "center", gap: "0.5rem"
              }}>Integrar Ahora →</button>
              <button style={{
                background: "white", border: "2px solid rgba(19,236,19,0.2)",
                cursor: "pointer", fontWeight: 700, fontSize: "1rem", color: "#0f170d",
                padding: "0.9rem 2rem", borderRadius: 12, transition: "all 0.2s"
              }}>Ver Docs API</button>
            </div>
          </div>
          {/* Right card */}
          <div style={{ position: "relative" }}>
            <div style={{
              background: "white", borderRadius: 20, padding: "1.5rem",
              boxShadow: "0 24px 80px rgba(0,0,0,0.12)",
              border: "1px solid rgba(19,236,19,0.1)",
              transform: "rotate(2deg)", transition: "transform 0.5s"
            }}>
              <div style={{ background: "#0f172a", borderRadius: 12, padding: "2rem", color: "white" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.08em", color: "#13ec13", textTransform: "uppercase" }}>ANALYZING RISK PROFILE</span>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#13ec13", display: "inline-block", boxShadow: "0 0 8px #13ec13" }} />
                </div>
                <div style={{ fontSize: "2.5rem", fontWeight: 900, color: "#13ec13", marginBottom: "0.5rem" }}>842 / 1000</div>
                <div style={{ height: 8, background: "rgba(255,255,255,0.1)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: "84.2%", background: "linear-gradient(90deg, #13ec13, #00c200)", borderRadius: 99 }} />
                </div>
                <div style={{ marginTop: "1.5rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  {[["1.2M+", "Scorings procesados"], ["84%", "Tasa de aprobación"], ["<30s", "Decisión promedio"], ["50+", "Fintechs integradas"]].map(([val, label]) => (
                    <div key={label} style={{ background: "rgba(255,255,255,0.05)", borderRadius: 10, padding: "0.75rem" }}>
                      <div style={{ fontSize: "1.2rem", fontWeight: 900, color: "#13ec13" }}>{val}</div>
                      <div style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: 2 }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, background: "rgba(19,236,19,0.1)", borderRadius: "50%", filter: "blur(60px)", zIndex: -1 }} />
          </div>
        </div>
      </section>

      {/* DATA SOURCES */}
      <section style={{ padding: "6rem 1.5rem", background: "white" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "4rem" }}>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 900, letterSpacing: "-0.03em", marginBottom: "1rem" }}>
              Ingestión de Datos Multi-dimensional
            </h2>
            <div style={{ width: 60, height: 4, background: "#13ec13", margin: "0 auto", borderRadius: 99 }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "2rem" }}>
            {[
              { icon: "💳", title: "Billeteras Digitales", desc: "Analizamos flujo de efectivo y hábitos de gasto en ecosistemas fintech locales." },
              { icon: "🧾", title: "Facturación Electrónica", desc: "Validación directa con autoridades tributarias para verificar ingresos reales." },
              { icon: "⚡", title: "Pagos de Servicios", desc: "Historial de cumplimiento en servicios básicos como luz, agua y telecomunicaciones." },
              { icon: "🔐", title: "Biometría del Comportamiento", desc: "Patrones de interacción digital para prevención de fraude de identidad." },
            ].map(({ icon, title, desc }) => (
              <div key={title} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div style={{
                  width: 56, height: 56, background: "rgba(19,236,19,0.1)",
                  borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem"
                }}>{icon}</div>
                <h3 style={{ fontWeight: 800, fontSize: "1rem", margin: 0 }}>{title}</h3>
                <p style={{ color: "#64748b", fontSize: "0.9rem", lineHeight: 1.6, margin: 0 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* API SECTION */}
      <section style={{ padding: "6rem 1.5rem", background: "#0f172a" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4rem", alignItems: "center" }}>
          {/* Code block */}
          <div style={{ background: "#1e293b", borderRadius: 16, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.4)" }}>
            <div style={{ background: "#0f172a", padding: "0.75rem 1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#ef4444", display: "inline-block" }} />
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#f59e0b", display: "inline-block" }} />
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
              <span style={{ marginLeft: "0.5rem", fontSize: "0.75rem", color: "#64748b", fontFamily: "monospace" }}>api.creditolibre.ai/v1/score</span>
            </div>
            <pre style={{ padding: "1.5rem", margin: 0, fontSize: "0.8rem", lineHeight: 1.8, overflowX: "auto", color: "#e2e8f0", fontFamily: "monospace" }}>{`curl -X POST https://api.creditolibre.ai/v1/analyze \\
  -H \x1b[33m"Authorization: Bearer YOUR_KEY"\x1b[0m \\
  -d '{
    \x1b[32m"user_id"\x1b[0m: "usr_9823",
    \x1b[32m"sources"\x1b[0m: ["wallets", "tax_records"],
    \x1b[32m"metadata"\x1b[0m: {
      "device": "mobile_ios"
    }
  }'`}</pre>
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "1.5rem" }}>
              <div style={{ fontSize: "0.75rem", color: "#64748b", marginBottom: "0.75rem", fontFamily: "monospace" }}>// Response 200 OK</div>
              <pre style={{ margin: 0, fontSize: "0.8rem", lineHeight: 1.8, color: "#13ec13", fontFamily: "monospace" }}>{`{
  "score": 745,
  "confidence": 0.98,
  "recommendation": "APPROVE"
}`}</pre>
            </div>
          </div>
          {/* Text */}
          <div style={{ color: "white" }}>
            <h2 style={{ fontSize: "clamp(2rem, 3vw, 2.8rem)", fontWeight: 900, letterSpacing: "-0.03em", marginBottom: "2rem" }}>
              Construido para Desarrolladores
            </h2>
            {[
              { icon: "✅", title: "RESTful API", desc: "Endpoints intuitivos diseñados para una integración fluida en menos de 1 hora." },
              { icon: "🔗", title: "Webhooks", desc: "Notificaciones automáticas en tiempo real cuando se completa un análisis de riesgo." },
              { icon: "📦", title: "SDKs", desc: "Bibliotecas nativas para Python, Node.js y Ruby listas para producción." },
            ].map(({ icon, title, desc }) => (
              <div key={title} style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem" }}>
                <span style={{ fontSize: "1.2rem", marginTop: 2 }}>{icon}</span>
                <div>
                  <div style={{ fontWeight: 800, marginBottom: "0.25rem" }}>{title}</div>
                  <div style={{ color: "#94a3b8", fontSize: "0.9rem", lineHeight: 1.6 }}>{desc}</div>
                </div>
              </div>
            ))}
            <button style={{
              background: "#13ec13", border: "none", cursor: "pointer",
              fontWeight: 800, fontSize: "1rem", color: "#0f170d",
              padding: "0.9rem 2rem", borderRadius: 12,
              boxShadow: "0 8px 24px rgba(19,236,19,0.3)", marginTop: "1rem"
            }}>Obtén tu API Key</button>
          </div>
        </div>
      </section>

      {/* METRICS */}
      <section style={{ padding: "6rem 1.5rem", background: "#f6f8f6" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2.5rem" }}>
            <div>
              <h2 style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", fontWeight: 900, letterSpacing: "-0.03em", marginBottom: "0.5rem" }}>
                Inteligencia de Riesgo en Tiempo Real
              </h2>
              <p style={{ color: "#64748b", fontSize: "1rem" }}>Monitorea el rendimiento de tu cartera con precisión quirúrgica.</p>
            </div>
            <button style={{
              background: "white", border: "1px solid #e2e8f0", borderRadius: 10,
              padding: "0.5rem 1rem", fontSize: "0.85rem", fontWeight: 600,
              cursor: "pointer", color: "#0f172a"
            }}>Últimos 30 días</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.5rem", marginBottom: "1.5rem" }}>
            {[
              { label: "TOTAL DE SOLICITUDES", value: "1.2M+", badge: "+12.5%", color: "#13ec13", pct: 42 },
              { label: "SCORE PROMEDIO", value: "712", badge: "Optimized", color: "#13ec13", pct: 71 },
              { label: "TASA DE APROBACIÓN", value: "84.2%", badge: "Target Hit", color: "#13ec13", pct: 84 },
            ].map(({ label, value, badge, pct }) => (
              <div key={label} style={{ background: "white", borderRadius: 16, padding: "1.5rem", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.08em", color: "#64748b", textTransform: "uppercase" }}>{label}</span>
                  <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#13ec13", background: "rgba(19,236,19,0.1)", padding: "0.15rem 0.5rem", borderRadius: 99 }}>{badge}</span>
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 900, marginBottom: "0.75rem" }}>{value}</div>
                <div style={{ height: 6, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, background: "#13ec13", borderRadius: 99 }} />
                </div>
              </div>
            ))}
          </div>
          {/* World map placeholder */}
          <div style={{
            background: "#0f172a", borderRadius: 20, padding: "2.5rem",
            minHeight: 280, display: "flex", flexDirection: "column", justifyContent: "space-between"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#13ec13", display: "inline-block" }} />
              <span style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em", color: "#13ec13", textTransform: "uppercase" }}>PROCESAMIENTO GLOBAL ACTIVO</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
              {[["LATAM", "422ms"], ["EMEA", "185ms"], ["APAC", "310ms"], ["NORAM", "95ms"]].map(([region, ms]) => (
                <div key={region}>
                  <div style={{ fontSize: "0.65rem", color: "#64748b", fontWeight: 700, marginBottom: "0.25rem" }}>{region}</div>
                  <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "white" }}>{ms} <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 500 }}>avg</span></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "6rem 1.5rem", background: "linear-gradient(180deg, #f6f8f6 0%, rgba(19,236,19,0.05) 100%)" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div style={{
            background: "white", borderRadius: 24, padding: "4rem 3rem",
            textAlign: "center", boxShadow: "0 24px 80px rgba(0,0,0,0.08)"
          }}>
            <h2 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 900, letterSpacing: "-0.03em", marginBottom: "1rem" }}>
              ¿Listo para re-inventar tu producto de crédito?
            </h2>
            <p style={{ color: "#64748b", fontSize: "1.1rem", marginBottom: "2.5rem", lineHeight: 1.6 }}>
              Únete a las fintechs que están liderando la inclusión financiera con inteligencia de datos de siguiente nivel.
            </p>
            <button style={{
              background: "#13ec13", border: "none", cursor: "pointer",
              fontWeight: 800, fontSize: "1.1rem", color: "#0f170d",
              padding: "1rem 2.5rem", borderRadius: 9999,
              boxShadow: "0 12px 32px rgba(19,236,19,0.4)"
            }}>Agendar Sesión Estratégica</button>
          </div>
        </div>
      </section>

   
    </div>
  );
}