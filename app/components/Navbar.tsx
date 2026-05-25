"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  const links = [
    { label: "Producto", href: "/product-page" },
    { label: "Cómo Funciona", href: "#" },
    { label: "Precios", href: "#" },
    { label: "Casos de Éxito", href: "#" },
  ];

  return (
    <nav className="cl-nav">
      <div className="cl-nav-inner">
        <Link href="/" className="cl-logo">
          <div className="cl-logo-icon">⚡</div>
          <span className="cl-logo-text">Crédito Libre</span>
        </Link>
        <ul className="cl-nav-links">
          {links.map(l => (
            <li key={l.label}>
              <Link
                href={l.href}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="cl-nav-actions">
          <button className="cl-btn-ghost" onClick={() => router.push("/login")}>
            Login
          </button>
          <button className="cl-btn-primary">Request Demo</button>
        </div>
      </div>
    </nav>
  );
}