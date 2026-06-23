import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RechnungFox — Kostenlose Rechnungen für Kleinunternehmer",
  description:
    "Erstelle professionelle Rechnungen als Kleinunternehmer. Kostenlos, ohne Anmeldung, sofort als PDF. DSGVO-konform.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className="min-h-screen flex flex-col">
        <header className="border-b">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-2">
            <span className="text-xl font-bold text-fox-600">RechnungFox</span>
            <span className="text-sm text-muted-foreground ml-auto">
              Rechnungen für Kleinunternehmer
            </span>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t py-8 mt-12">
          <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-muted-foreground">
            <div>
              <h3 className="font-semibold text-foreground mb-2">
                RechnungFox
              </h3>
              <p>
                Kostenloser Rechnungsgenerator für Kleinunternehmer und
                Freiberufler im deutschsprachigen Raum.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">Rechtliches</h3>
              <ul className="space-y-1">
                <li>
                  <a
                    href="/impressum"
                    className="hover:text-foreground underline underline-offset-2"
                  >
                    Impressum
                  </a>
                </li>
                <li>
                  <a
                    href="/datenschutz"
                    className="hover:text-foreground underline underline-offset-2"
                  >
                    Datenschutzerklärung
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-2">
                Hinweis
              </h3>
              <p>
                Alle Angaben ohne Gewähr. Bitte prüfe deine Rechnungen vor dem
                Versand auf Vollständigkeit und Korrektheit.
              </p>
            </div>
          </div>
          <div className="max-w-5xl mx-auto px-4 mt-8 pt-6 border-t text-center text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} RechnungFox. Alle Rechte
            vorbehalten.
          </div>
        </footer>
      </body>
    </html>
  );
}
