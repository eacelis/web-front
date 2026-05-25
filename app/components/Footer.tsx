import Link from "next/link";

export default function Footer() {
  return (
    <footer className="cl-footer">
      <div className="cl-footer-inner">
        <div className="cl-footer-grid">
          <div className="cl-footer-brand">
            <Link href="/" className="cl-logo">
              <div className="cl-logo-icon">⚡</div>
              <span className="cl-logo-text">Crédito Libre</span>
            </Link>
            <p>La infraestructura de riesgo de próxima generación para un sistema financiero más inclusivo.</p>
            <div className="cl-footer-socials">
              <a href="#" className="cl-social">𝕏</a>
              <a href="#" className="cl-social">in</a>
            </div>
          </div>
          {[
            { title: "Producto", links: ["API Scoring", "Dashboard", "Integraciones", "Seguridad"] },
            { title: "Empresa", links: ["Sobre Nosotros", "Blog", "Carreras", "Contacto"] },
            { title: "Legal", links: ["Privacidad", "Términos", "Cookies"] },
          ].map(col => (
            <div key={col.title} className="cl-footer-col">
              <h5>{col.title}</h5>
              <ul>
                {col.links.map(l => <li key={l}><a href="#">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="cl-footer-bottom">
          <p>© 2024 Crédito Libre Inc. Todos los derechos reservados.</p>
          <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
            <span className="cl-footer-status">
              <span className="cl-dot" /> Sistemas Operativos
            </span>
            <span>🌐 Español (LATAM)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}