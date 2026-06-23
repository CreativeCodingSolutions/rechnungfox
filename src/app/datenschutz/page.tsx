import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Datenschutzerklärung — RechnungFox",
  description: "Datenschutzerklärung gemäß DSGVO",
};

export default function Datenschutz() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">Datenschutzerklärung</h1>

      <section className="space-y-6 text-sm leading-relaxed">
        <div>
          <h2 className="text-lg font-semibold mb-2">
            1. Datenschutz auf einen Blick
          </h2>
          <h3 className="font-medium mt-3">Allgemeine Hinweise</h3>
          <p>
            Die folgenden Hinweise geben einen einfachen Überblick dar&uuml;ber,
            was mit Ihren personenbezogenen Daten passiert, wenn Sie diese
            Website besuchen. Personenbezogene Daten sind alle Daten, mit
            denen Sie personenbezogen identifiziert werden k&ouml;nnen.
            Ausf&uuml;hrliche Informationen zum Thema Datenschutz entnehmen
            Sie unserer unter diesem Text aufgef&uuml;hrten
            Datenschutzerkl&auml;rung.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">
            2. Datenerfassung auf dieser Website
          </h2>
          <h3 className="font-medium mt-3">
            Wer ist verantwortlich f&uuml;r die Datenerfassung?
          </h3>
          <p>
            Die Datenverarbeitung auf dieser Website erfolgt durch den
            Websitebetreiber. Dessen Kontaktdaten k&ouml;nnen Sie dem
            Impressum dieser Website entnehmen.
          </p>
          <h3 className="font-medium mt-3">
            Wie erfassen wir Ihre Daten?
          </h3>
          <p>
            Ihre Daten werden dadurch erhoben, dass Sie uns diese mitteilen.
            Hierbei kann es sich z. B. um Daten handeln, die Sie in das
            Rechnungsformular eingeben. Andere Daten werden automatisch oder
            nach Ihrer Einwilligung beim Besuch der Website durch unsere
            IT-Systeme erfasst. Das sind vor allem technische Daten (z. B.
            Internetbrowser, Betriebssystem oder Uhrzeit des Seitenaufrufs).
            Die Erfassung dieser Daten erfolgt automatisch, sobald Sie diese
            Website betreten.
          </p>
          <h3 className="font-medium mt-3">
            Wofür nutzen wir Ihre Daten?
          </h3>
          <p>
            Ein Teil der Daten wird erhoben, um eine fehlerfreie
            Bereitstellung der Website zu gew&auml;hrleisten. Andere Daten
            k&ouml;nnen zur Analyse Ihres Nutzerverhaltens verwendet werden.
          </p>
          <h3 className="font-medium mt-3">
            Welche Rechte haben Sie bez&uuml;glich Ihrer Daten?
          </h3>
          <p>
            Sie haben jederzeit das Recht, unentgeltlich Auskunft &uuml;ber
            Herkunft, Empf&auml;nger und Zweck Ihrer gespeicherten
            personenbezogenen Daten zu erhalten. Sie haben au&szlig;erdem ein
            Recht, die Berichtigung oder L&ouml;schung dieser Daten zu
            verlangen. Wenn Sie eine Einwilligung zur Datenverarbeitung
            erteilt haben, k&ouml;nnen Sie diese Einwilligung jederzeit f&uuml;r
            die Zukunft widerrufen. Au&szlig;erdem haben Sie das Recht, unter
            bestimmten Umst&auml;nden die Einschr&auml;nkung der Verarbeitung
            Ihrer personenbezogenen Daten zu verlangen. Des Weiteren steht
            Ihnen ein Beschwerderecht bei der zust&auml;ndigen
            Aufsichtsbeh&ouml;rde zu.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">
            3. Hosting
          </h2>
          <p>
            Diese Website wird bei Vercel Inc. gehostet. Der Anbieter ist
            die Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA.
            Personenbezogene Daten, die auf dieser Website erfasst werden,
            werden auf den Servern von Vercel verarbeitet. Die
            Daten&uuml;bertragung in die USA wird auf
            Standardvertragsklauseln der EU-Kommission gest&uuml;tzt.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">
            4. Datenverarbeitung im Rechnungstool
          </h2>
          <p>
            S&auml;mtliche Daten, die Sie in das Rechnungsformular eingeben
            (Name, Adresse, E-Mail, Steuernummer, Rechnungspositionen),
            werden <strong>ausschlie&szlig;lich lokal in Ihrem Browser</strong>{" "}
            verarbeitet. Es findet keine &Uuml;bertragung dieser Daten an
            unsere Server statt. Die Rechnungserstellung erfolgt
            clientseitig, und die Daten verlassen Ihren Browser nur, wenn
            Sie die Rechnung selbst&auml;ndig ausdrucken oder speichern.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">
            5. Cookies
          </h2>
          <p>
            Diese Website verwendet keine Cookies f&uuml;r Tracking- oder
            Analysezwecke. Es werden ausschlie&szlig;lich technisch
            notwendige Cookies gesetzt, die f&uuml;r den Betrieb der Website
            erforderlich sind. F&uuml;r diese ist keine Einwilligung nach
            TTDSG erforderlich.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-2">
            6. Ihre Rechte als betroffene Person
          </h2>
          <p>
            Ihnen stehen bei Vorliegen der gesetzlichen Voraussetzungen die
            folgenden Rechte nach der DSGVO zu:
          </p>
          <ul className="list-disc pl-6 space-y-1 mt-2">
            <li>Recht auf Auskunft (Art. 15 DSGVO)</li>
            <li>Recht auf Berichtigung (Art. 16 DSGVO)</li>
            <li>Recht auf L&ouml;schung (Art. 17 DSGVO)</li>
            <li>Recht auf Einschr&auml;nkung der Verarbeitung (Art. 18 DSGVO)</li>
            <li>Recht auf Daten&uuml;bertragbarkeit (Art. 20 DSGVO)</li>
            <li>Widerspruchsrecht (Art. 21 DSGVO)</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
