"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
const PRIMARY = "#13ec13";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --primary: #13ec13;
    --primary-dim: rgba(19,236,19,0.12);
    --primary-glow: rgba(19,236,19,0.25);
    --bg-light: #f4f7f4;
    --bg-dark: #0d1f0d;
    --slate-900: #0f172a;
    --slate-800: #1e293b;
    --slate-700: #334155;
    --slate-600: #475569;
    --slate-500: #64748b;
    --slate-400: #94a3b8;
    --slate-200: #e2e8f0;
    --slate-100: #f1f5f9;
    --white: #ffffff;
    --font-display: var(--font-syne), 'Syne', sans-serif;
--font-body: var(--font-dm-sans), 'DM Sans', sans-serif;
  }

  body { font-family: var(--font-body); background: var(--bg-light); color: var(--slate-900); }

  .cl-root { min-height: 100vh; }

  /* NAV */
  .cl-nav {
    position: sticky; top: 0; z-index: 100;
    background: rgba(244,247,244,0.85);
    backdrop-filter: blur(14px);
    border-bottom: 1px solid rgba(19,236,19,0.12);
  }
  .cl-nav-inner {
    max-width: 1200px; margin: 0 auto; padding: 0 2rem;
    display: flex; align-items: center; justify-content: space-between;
    height: 72px;
  }
  .cl-logo { display: flex; align-items: center; gap: 10px; text-decoration: none; }
  .cl-logo-icon {
    width: 40px; height: 40px; border-radius: 10px;
    background: var(--primary);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 14px var(--primary-glow);
    font-size: 20px;
  }
  .cl-logo-text {
    font-family: var(--font-display); font-size: 1.35rem; font-weight: 800;
    background: linear-gradient(135deg, var(--slate-900) 0%, var(--slate-600) 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .cl-nav-links { display: flex; gap: 2rem; list-style: none; }
  .cl-nav-links a {
    font-size: 0.92rem; font-weight: 500; color: var(--slate-600);
    text-decoration: none; transition: color 0.2s;
  }
  .cl-nav-links a:hover { color: var(--primary); }
  .cl-nav-actions { display: flex; align-items: center; gap: 1rem; }
  .cl-btn-ghost {
    background: none; border: none; cursor: pointer;
    font-family: var(--font-body); font-size: 0.9rem; font-weight: 600;
    color: var(--slate-700); padding: 0.5rem 1rem; transition: color 0.2s;
  }
  .cl-btn-ghost:hover { color: var(--primary); }
  .cl-btn-primary {
    background: var(--primary); border: none; cursor: pointer;
    font-family: var(--font-body); font-size: 0.875rem; font-weight: 700;
    color: var(--slate-900); padding: 0.625rem 1.5rem; border-radius: 10px;
    transition: all 0.2s; box-shadow: 0 2px 8px var(--primary-glow);
  }
  .cl-btn-primary:hover { transform: scale(1.04); opacity: 0.92; }

  /* HERO */
  .cl-hero {
    padding: 5rem 2rem 6rem;
    background: radial-gradient(circle at 8% 20%, rgba(19,236,19,0.06) 0%, transparent 45%);
  }
  .cl-hero-inner {
    max-width: 1200px; margin: 0 auto;
    display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; align-items: center;
  }
  .cl-hero-badge {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 6px 16px; border-radius: 999px;
    background: rgba(19,236,19,0.1); border: 1px solid rgba(19,236,19,0.2);
    font-size: 0.7rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
    color: var(--primary); margin-bottom: 1.5rem;
  }
  .cl-ping {
    position: relative; display: inline-flex; width: 8px; height: 8px;
  }
  .cl-ping::before {
    content: ''; position: absolute; inset: 0; border-radius: 50%;
    background: var(--primary); opacity: 0.7;
    animation: ping 1.4s cubic-bezier(0,0,0.2,1) infinite;
  }
  .cl-ping::after {
    content: ''; position: absolute; inset: 0; border-radius: 50%;
    background: var(--primary);
  }
  @keyframes ping { 0%,100%{transform:scale(1);opacity:.7} 50%{transform:scale(1.8);opacity:0} }

  .cl-hero h1 {
    font-family: var(--font-display); font-size: clamp(2.8rem, 5vw, 4.5rem);
    font-weight: 800; line-height: 1.08; color: var(--slate-900);
    margin-bottom: 1.25rem;
  }
  .cl-hero h1 .accent {
    color: var(--primary);
    text-decoration: underline; text-decoration-color: rgba(19,236,19,0.35);
    text-underline-offset: 6px; text-decoration-thickness: 6px;
  }
  .cl-hero p {
    font-size: 1.1rem; color: var(--slate-600); max-width: 440px;
    line-height: 1.7; margin-bottom: 2rem;
  }
  .cl-hero-btns { display: flex; gap: 1rem; flex-wrap: wrap; }
  .cl-btn-hero-primary {
    background: var(--primary); border: none; cursor: pointer;
    font-family: var(--font-body); font-size: 1rem; font-weight: 700;
    color: var(--slate-900); padding: 1rem 2rem; border-radius: 14px;
    box-shadow: 0 8px 28px rgba(19,236,19,0.25); transition: all 0.2s;
  }
  .cl-btn-hero-primary:hover { transform: translateY(-2px); }
  .cl-btn-hero-secondary {
    background: #fff; border: 1.5px solid var(--slate-200); cursor: pointer;
    font-family: var(--font-body); font-size: 1rem; font-weight: 700;
    color: var(--slate-800); padding: 1rem 2rem; border-radius: 14px;
    transition: all 0.2s;
  }
  .cl-btn-hero-secondary:hover { background: var(--slate-100); }

  .cl-hero-visual { position: relative; }
  .cl-hero-glow {
    position: absolute; inset: -20px;
    background: var(--primary); border-radius: 50%; filter: blur(60px); opacity: 0.18;
    pointer-events: none;
  }
  .cl-hero-mockup {
    position: relative; background: var(--slate-900); border-radius: 20px;
    border: 1px solid var(--slate-800); padding: 12px;
    box-shadow: 0 32px 64px rgba(0,0,0,0.25); transform: rotate(2deg);
  }
  .cl-hero-mockup img { width: 100%; border-radius: 10px; opacity: 0.88; display: block; }

  /* ABOUT */
  .cl-about { padding: 5rem 2rem; background: #fff; }
  .cl-about-inner { max-width: 1200px; margin: 0 auto; }
  .cl-section-label {
    font-size: 0.72rem; font-weight: 700; letter-spacing: 0.12em;
    text-transform: uppercase; color: var(--primary); margin-bottom: 1rem;
  }
  .cl-section-title {
    font-family: var(--font-display); font-size: clamp(1.8rem, 3vw, 3rem);
    font-weight: 800; color: var(--slate-900); margin-bottom: 1rem;
  }
  .cl-section-sub { font-size: 1.05rem; color: var(--slate-600); line-height: 1.7; max-width: 660px; }
  .cl-about-header { text-align: center; margin-bottom: 3.5rem; }
  .cl-about-header .cl-section-sub { margin: 0 auto; }
  .cl-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
  .cl-card {
    padding: 2rem; border-radius: 20px;
    background: var(--bg-light); border: 1px solid var(--slate-200);
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .cl-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
  .cl-card-icon { font-size: 2.2rem; margin-bottom: 1rem; }
  .cl-card h4 { font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--slate-900); }
  .cl-card p { font-size: 0.95rem; color: var(--slate-500); font-style: italic; }

  /* STEPS */
  .cl-steps { padding: 5rem 2rem; }
  .cl-steps-inner { max-width: 1200px; margin: 0 auto; }
  .cl-steps-header { text-align: center; margin-bottom: 3.5rem; }
  .cl-steps-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3rem; }
  .cl-step { text-align: center; }
  .cl-step-num {
    width: 64px; height: 64px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem;
    font-family: var(--font-display); font-size: 1.4rem; font-weight: 800;
  }
  .cl-step-num.outline {
    background: rgba(19,236,19,0.12); color: var(--primary);
    border: 2px solid rgba(19,236,19,0.3);
  }
  .cl-step-num.filled {
    background: var(--primary); color: var(--slate-900);
    box-shadow: 0 8px 20px rgba(19,236,19,0.4);
  }
  .cl-step h4 { font-family: var(--font-display); font-size: 1.1rem; font-weight: 700; margin-bottom: 0.75rem; color: var(--slate-900); }
  .cl-step p { font-size: 0.95rem; color: var(--slate-600); line-height: 1.65; }

  /* DASHBOARD */
  .cl-dashboard { padding: 5rem 2rem; background: var(--slate-900); color: #fff; overflow: hidden; }
  .cl-dashboard-inner {
    max-width: 1200px; margin: 0 auto;
    display: grid; grid-template-columns: 2fr 3fr; gap: 4rem; align-items: center;
  }
  .cl-dashboard h2 { font-family: var(--font-display); font-size: clamp(1.6rem, 2.5vw, 2.4rem); font-weight: 800; margin-bottom: 2rem; }
  .cl-dash-features { display: flex; flex-direction: column; gap: 1.5rem; }
  .cl-dash-feature { display: flex; gap: 1rem; align-items: flex-start; }
  .cl-dash-icon {
    width: 42px; height: 42px; border-radius: 10px;
    background: rgba(19,236,19,0.15); color: var(--primary);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; font-size: 1.2rem;
  }
  .cl-dash-feature h5 { font-family: var(--font-display); font-size: 1rem; font-weight: 700; margin-bottom: 0.25rem; }
  .cl-dash-feature p { font-size: 0.9rem; color: var(--slate-400); line-height: 1.6; }

  .cl-mock-panel {
    background: var(--slate-800); border-radius: 20px;
    border: 1px solid var(--slate-700); padding: 1.5rem 2rem;
    box-shadow: 0 24px 60px rgba(0,0,0,0.4);
  }
  .cl-mock-header {
    display: flex; justify-content: space-between; align-items: center;
    border-bottom: 1px solid var(--slate-700); padding-bottom: 1rem; margin-bottom: 1.5rem;
  }
  .cl-mock-header h4 { font-family: var(--font-display); font-size: 0.95rem; font-weight: 700; }
  .cl-mock-dots { display: flex; gap: 6px; }
  .cl-mock-dots span { width: 12px; height: 12px; border-radius: 50%; }
  .cl-mock-body { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
  .cl-score-ring { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 1.5rem; background: var(--slate-900); border-radius: 14px; border: 1px solid var(--slate-700); }
  .cl-ring-wrap { position: relative; width: 120px; height: 120px; display: flex; align-items: center; justify-content: center; }
  .cl-ring-wrap svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
  .cl-ring-num { font-family: var(--font-display); font-size: 2rem; font-weight: 800; position: relative; z-index: 1; }
  .cl-score-label { margin-top: 1rem; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--slate-400); }
  .cl-bars { display: flex; flex-direction: column; gap: 1rem; }
  .cl-bar-card { background: var(--slate-900); padding: 1rem; border-radius: 12px; border: 1px solid var(--slate-700); }
  .cl-bar-row { display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 8px; }
  .cl-bar-row span:first-child { color: var(--slate-400); }
  .cl-bar-row span:last-child { color: #34d399; font-weight: 700; }
  .cl-bar-bg { background: var(--slate-700); border-radius: 999px; height: 8px; overflow: hidden; }
  .cl-bar-fill { background: var(--primary); height: 100%; border-radius: 999px; }
  .cl-mock-table { background: var(--slate-900); border-radius: 14px; border: 1px solid var(--slate-700); overflow: hidden; }
  .cl-mock-table table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
  .cl-mock-table thead { background: var(--slate-800); }
  .cl-mock-table th { padding: 0.75rem 1.25rem; text-align: left; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--slate-400); }
  .cl-mock-table td { padding: 0.85rem 1.25rem; border-top: 1px solid var(--slate-800); color: #e2e8f0; }
  .cl-badge { padding: 3px 10px; border-radius: 6px; font-size: 0.72rem; font-weight: 700; background: rgba(52,211,153,0.15); color: #34d399; }

  /* PRICING */
  .cl-pricing { padding: 5rem 2rem; background: var(--bg-light); }
  .cl-pricing-inner { max-width: 1200px; margin: 0 auto; }
  .cl-pricing-header { text-align: center; margin-bottom: 3.5rem; }
  .cl-plans { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; align-items: start; }
  .cl-plan {
    background: #fff; border-radius: 20px; padding: 2rem;
    border: 1.5px solid var(--slate-200); display: flex; flex-direction: column;
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .cl-plan:hover { transform: translateY(-4px); box-shadow: 0 16px 40px rgba(0,0,0,0.1); }
  .cl-plan.featured {
    border: 3px solid var(--primary); position: relative;
    box-shadow: 0 16px 48px rgba(19,236,19,0.18);
  }
  .cl-plan-badge {
    position: absolute; top: -14px; left: 50%; transform: translateX(-50%);
    background: var(--primary); color: var(--slate-900);
    font-size: 0.65rem; font-weight: 900; letter-spacing: 0.1em; text-transform: uppercase;
    padding: 4px 14px; border-radius: 999px; white-space: nowrap;
  }
  .cl-plan h4 { font-family: var(--font-display); font-size: 1.1rem; font-weight: 800; margin-bottom: 0.3rem; }
  .cl-plan .sub { font-size: 0.875rem; color: var(--slate-500); margin-bottom: 1.25rem; }
  .cl-plan-price { margin-bottom: 1.5rem; }
  .cl-plan-price .amount { font-family: var(--font-display); font-size: 2.4rem; font-weight: 800; }
  .cl-plan-price .period { font-size: 0.9rem; color: var(--slate-500); }
  .cl-plan-features { list-style: none; display: flex; flex-direction: column; gap: 0.8rem; margin-bottom: 2rem; flex-grow: 1; }
  .cl-plan-features li { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; color: var(--slate-600); }
  .cl-plan-features li::before { content: "✓"; color: var(--primary); font-weight: 700; font-size: 0.9rem; }
  .cl-plan-btn {
    width: 100%; padding: 0.85rem; border-radius: 14px; cursor: pointer;
    font-family: var(--font-body); font-size: 0.95rem; font-weight: 700; transition: all 0.2s;
  }
  .cl-plan-btn.outline {
    background: none; border: 2px solid var(--primary); color: var(--primary);
  }
  .cl-plan-btn.outline:hover { background: var(--primary); color: var(--slate-900); }
  .cl-plan-btn.solid { background: var(--primary); border: none; color: var(--slate-900); }
  .cl-plan-btn.solid:hover { opacity: 0.9; }
  .cl-plan-btn.muted { background: none; border: 2px solid var(--slate-200); color: var(--slate-800); }
  .cl-plan-btn.muted:hover { background: var(--slate-100); }

  /* CTA */
  .cl-cta { padding: 4rem 2rem; }
  .cl-cta-inner { max-width: 1200px; margin: 0 auto; }
  .cl-cta-box {
    background: var(--primary); border-radius: 2.5rem;
    padding: 4rem 3rem; text-align: center; position: relative; overflow: hidden;
  }
  .cl-cta-box::before {
    content: "🚀"; position: absolute; top: -20px; right: 40px;
    font-size: 12rem; opacity: 0.08; pointer-events: none;
  }
  .cl-cta-box h2 {
    font-family: var(--font-display); font-size: clamp(1.8rem, 3.5vw, 3.5rem);
    font-weight: 900; color: var(--slate-900); margin-bottom: 1rem; position: relative;
  }
  .cl-cta-box p { font-size: 1.1rem; color: rgba(15,23,42,0.75); margin-bottom: 2.5rem; position: relative; }
  .cl-cta-btns { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; position: relative; }
  .cl-cta-btn-dark {
    background: var(--slate-900); color: #fff; border: none; cursor: pointer;
    font-family: var(--font-body); font-size: 1rem; font-weight: 700;
    padding: 1rem 2.5rem; border-radius: 16px; transition: all 0.2s;
    box-shadow: 0 8px 20px rgba(0,0,0,0.3);
  }
  .cl-cta-btn-dark:hover { background: var(--slate-800); }
  .cl-cta-btn-glass {
    background: rgba(255,255,255,0.3); color: var(--slate-900); border: none; cursor: pointer;
    font-family: var(--font-body); font-size: 1rem; font-weight: 700;
    padding: 1rem 2.5rem; border-radius: 16px; backdrop-filter: blur(8px); transition: all 0.2s;
  }
  .cl-cta-btn-glass:hover { background: rgba(255,255,255,0.45); }

  /* FOOTER */
  .cl-footer { background: #fff; border-top: 1px solid var(--slate-200); padding: 4rem 2rem 2rem; }
  .cl-footer-inner { max-width: 1200px; margin: 0 auto; }
  .cl-footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 3rem; margin-bottom: 3rem; }
  .cl-footer-brand p { font-size: 0.9rem; color: var(--slate-500); max-width: 260px; line-height: 1.65; margin: 1rem 0 1.5rem; }
  .cl-footer-socials { display: flex; gap: 10px; }
  .cl-social {
    width: 38px; height: 38px; border-radius: 10px;
    background: var(--slate-100); display: flex; align-items: center; justify-content: center;
    color: var(--slate-600); font-size: 0.9rem; text-decoration: none; transition: all 0.2s;
  }
  .cl-social:hover { background: var(--primary-dim); color: var(--primary); }
  .cl-footer-col h5 { font-family: var(--font-display); font-size: 0.95rem; font-weight: 700; margin-bottom: 1.25rem; color: var(--slate-900); }
  .cl-footer-col ul { list-style: none; display: flex; flex-direction: column; gap: 0.75rem; }
  .cl-footer-col a { font-size: 0.9rem; color: var(--slate-500); text-decoration: none; transition: color 0.2s; }
  .cl-footer-col a:hover { color: var(--primary); }
  .cl-footer-bottom {
    border-top: 1px solid var(--slate-200); padding-top: 1.5rem;
    display: flex; justify-content: space-between; align-items: center; flex-wrap: gap;
    font-size: 0.85rem; color: var(--slate-500);
  }
  .cl-footer-status { display: flex; align-items: center; gap: 6px; }
  .cl-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--primary); }

  @media (max-width: 900px) {
    .cl-hero-inner, .cl-dashboard-inner { grid-template-columns: 1fr; }
    .cl-cards, .cl-steps-grid, .cl-plans { grid-template-columns: 1fr; }
    .cl-footer-grid { grid-template-columns: 1fr 1fr; }
    .cl-mock-body { grid-template-columns: 1fr; }
    .cl-nav-links { display: none; }
  }
`;

export default function CreditoLibre() {
  return (
    <>
      <style>{styles}</style>
      <div className="cl-root">
      
        <Hero />
        <About />
        <Steps />
        <DashboardSection />
        <Pricing />
        <CTA />
   
      </div>
    </>
  );
}


function Hero() {
  return (
    <section className="cl-hero">
      <div className="cl-hero-inner">
        <div>
          <div className="cl-hero-badge">
            <span className="cl-ping" />
            SaaS Fintech de Nueva Generación
          </div>
          <h1>
            Crédito inteligente para quienes{" "}
            <span className="accent">sí pueden pagar</span>
          </h1>
          <p>
            Evaluamos el riesgo financiero real con IA y datos alternativos.
            Brinda acceso a capital a millones de personas sub-bancarizadas de
            forma segura.
          </p>
          <div className="cl-hero-btns">
            <button className="cl-btn-hero-primary">Agendar Demo Gratis</button>
            <button className="cl-btn-hero-secondary">Ver Documentación</button>
          </div>
        </div>
        <div className="cl-hero-visual">
          <div className="cl-hero-glow" />
          <div className="cl-hero-mockup">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCknRjH477uJL7VtFpf40YsPVjqLPz25Zn5PGwEleOcUE0CXl9daZm129TaoWuKlKmrJfN7BMDZZU8Tjl_f5_4a6mUgbnHIf9XDKrWCnTysFP_mbhv7dffk6QQrksgKUay82r51ChMqe1BJjUmI2nUfwqo5xrc7CWJfwF0TYuEBzteGEM9nmeHDwC-fRraAEQr-ZcSwWoWEw-RJbGLFNOng6d_n_5NwM5ZoeZh8cEg-rqgo6NHhPjB5k8Z2DZ00NP2XPamLG5FifZSN"
              alt="Dashboard Mockup"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  const cards = [
    { icon: "📊", title: "Análisis Profundo", text: '"Más allá de un simple buró de crédito."' },
    { icon: "⚡", title: "Decisiones en Segundos", text: '"Respuestas instantáneas para tus clientes."' },
    { icon: "🔒", title: "Seguridad Bancaria", text: '"Encriptación de grado militar en cada dato."' },
  ];
  return (
    <section className="cl-about">
      <div className="cl-about-inner">
        <div className="cl-about-header">
          <div className="cl-section-label">Sobre Nosotros</div>
          <h2 className="cl-section-title">Rompiendo el modelo de scoring tradicional</h2>
          <p className="cl-section-sub">
            El historial crediticio tradicional está roto. En Crédito Libre, utilizamos conexiones
            bancarias directas, comportamiento transaccional y aprendizaje automático para predecir
            la capacidad de pago real.
          </p>
        </div>
        <div className="cl-cards">
          {cards.map(c => (
            <div key={c.title} className="cl-card">
              <div className="cl-card-icon">{c.icon}</div>
              <h4>{c.title}</h4>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Steps() {
  const steps = [
    { n: "1", title: "Conexión de Datos", text: "El usuario vincula su banca en línea o fuentes alternativas de forma segura a través de nuestro SDK.", filled: false },
    { n: "2", title: "Análisis de IA", text: "Nuestros modelos analizan miles de puntos de datos para generar un scoring dinámico y preciso.", filled: false },
    { n: "3", title: "Aprobación Instantánea", text: "Recibe una decisión de crédito respaldada por datos en menos de 30 segundos.", filled: true },
  ];
  return (
    <section className="cl-steps">
      <div className="cl-steps-inner">
        <div className="cl-steps-header">
          <h2 className="cl-section-title">Proceso en 3 Pasos</h2>
        </div>
        <div className="cl-steps-grid">
          {steps.map(s => (
            <div key={s.n} className="cl-step">
              <div className={`cl-step-num ${s.filled ? "filled" : "outline"}`}>{s.n}</div>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DashboardSection() {
  return (
    <section className="cl-dashboard">
      <div className="cl-dashboard-inner">
        <div>
          <h2>Visualiza el riesgo con total claridad</h2>
          <div className="cl-dash-features">
            {[
              { icon: "🥧", title: "Métricas en Tiempo Real", text: "Monitorea la salud de tu portafolio de préstamos al instante." },
              { icon: "🔌", title: "API de Fácil Integración", text: "Conecta nuestro motor de riesgo a tus flujos actuales en horas, no semanas." },
              { icon: "🤝", title: "Inclusión Financiera", text: "Incrementa tu base de clientes aprobando a perfiles ignorados por la banca." },
            ].map(f => (
              <div key={f.title} className="cl-dash-feature">
                <div className="cl-dash-icon">{f.icon}</div>
                <div>
                  <h5>{f.title}</h5>
                  <p>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="cl-mock-panel">
          <div className="cl-mock-header">
            <h4>Alternative Score Engine</h4>
            <div className="cl-mock-dots">
              <span style={{ background: "#ef4444" }} />
              <span style={{ background: "#f59e0b" }} />
              <span style={{ background: "#22c55e" }} />
            </div>
          </div>
          <div className="cl-mock-body">
            <div className="cl-score-ring">
              <div className="cl-ring-wrap">
                <svg viewBox="0 0 128 128">
                  <circle cx="64" cy="64" r="56" fill="transparent" stroke="#334155" strokeWidth="8" />
                  <circle
                    cx="64" cy="64" r="56" fill="transparent"
                    stroke={PRIMARY} strokeWidth="8"
                    strokeDasharray="351.85" strokeDashoffset="70"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="cl-ring-num">842</span>
              </div>
              <span className="cl-score-label">Credit Score</span>
            </div>
            <div className="cl-bars">
              {[
                { label: "Probabilidad Default", val: "1.2%", pct: "12%" },
                { label: "Verificación Identidad", val: "99%", pct: "99%" },
              ].map(b => (
                <div key={b.label} className="cl-bar-card">
                  <div className="cl-bar-row">
                    <span>{b.label}</span>
                    <span>{b.val}</span>
                  </div>
                  <div className="cl-bar-bg">
                    <div className="cl-bar-fill" style={{ width: b.pct }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="cl-mock-table">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Puntaje</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Ana Martínez", score: 790 },
                  { name: "Carlos Ruiz", score: 855 },
                ].map(r => (
                  <tr key={r.name}>
                    <td>{r.name}</td>
                    <td style={{ fontFamily: "monospace" }}>{r.score}</td>
                    <td><span className="cl-badge">Aprobado</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const plans = [
    {
      name: "Starter", sub: "Para pequeñas financieras.", price: "$499", period: "/mes",
      features: ["Hasta 500 scorings/mes", "API Básica", "Soporte vía email"],
      btn: "Empezar ahora", btnStyle: "outline", featured: false,
    },
    {
      name: "Growth", sub: "Para fintechs en crecimiento.", price: "$1,299", period: "/mes",
      features: ["Hasta 2,500 scorings/mes", "Full API Access", "Dashboard de Analítica", "Soporte Prioritario"],
      btn: "Contactar Ventas", btnStyle: "solid", featured: true,
    },
    {
      name: "Enterprise", sub: "Para grandes bancos.", price: "Custom", period: "",
      features: ["Scorings ilimitados", "On-premise opcional", "Customer Success Manager"],
      btn: "Hablar con Expertos", btnStyle: "muted", featured: false,
    },
  ];
  return (
    <section className="cl-pricing">
      <div className="cl-pricing-inner">
        <div className="cl-pricing-header">
          <div className="cl-section-label">Planes SaaS</div>
          <h2 className="cl-section-title">Escala según tus necesidades</h2>
        </div>
        <div className="cl-plans">
          {plans.map(p => (
            <div key={p.name} className={`cl-plan${p.featured ? " featured" : ""}`} style={{ position: "relative" }}>
              {p.featured && <div className="cl-plan-badge">Recomendado</div>}
              <h4>{p.name}</h4>
              <p className="sub">{p.sub}</p>
              <div className="cl-plan-price">
                <span className="amount">{p.price}</span>
                <span className="period">{p.period}</span>
              </div>
              <ul className="cl-plan-features">
                {p.features.map(f => <li key={f}>{f}</li>)}
              </ul>
              <button className={`cl-plan-btn ${p.btnStyle}`}>{p.btn}</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="cl-cta">
      <div className="cl-cta-inner">
        <div className="cl-cta-box">
          <h2>¿Listo para transformar tus decisiones de crédito?</h2>
          <p>Únete a las más de 50 fintechs que ya están escalando sus portafolios con nuestra tecnología.</p>
          <div className="cl-cta-btns">
            <button className="cl-cta-btn-dark">Empezar Prueba Gratis</button>
            <button className="cl-cta-btn-glass">Ver Casos de Uso</button>
          </div>
        </div>
      </div>
    </section>
  );
}


