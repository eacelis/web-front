import type { Metadata } from "next";
import { AuthProvider } from "@/modules/auth/hooks/useAuth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Credito Libre",
  description: "Plataforma de creditos financieros",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    
    <html lang="es" suppressHydrationWarning>
      <body className="antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
