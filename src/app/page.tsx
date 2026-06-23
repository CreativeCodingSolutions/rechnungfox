"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { generateXRechnung, downloadXRechnung } from "@/lib/erechnung";
import {
  formatCurrency,
  generateInvoiceNumber,
  formatDate,
  formatDateInput,
} from "@/lib/utils";

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  price: number;
  taxRate: number;
}

interface InvoiceData {
  invoiceNumber: string;
  date: string;
  sellerName: string;
  sellerStreet: string;
  sellerCity: string;
  sellerEmail: string;
  sellerTaxId: string;
  buyerName: string;
  buyerStreet: string;
  buyerCity: string;
  buyerEmail: string;
  items: LineItem[];
  notes: string;
}

function defaultInvoice(): InvoiceData {
  const today = formatDateInput(new Date());
  const saved = typeof window !== "undefined" ? localStorage.getItem("rf-seller") : null;
  let seller: Partial<InvoiceData> = {};
  if (saved) {
    try { seller = JSON.parse(saved); } catch {}
  }
  return {
    invoiceNumber: generateInvoiceNumber(),
    date: today,
    sellerName: seller.sellerName || "",
    sellerStreet: seller.sellerStreet || "",
    sellerCity: seller.sellerCity || "",
    sellerEmail: seller.sellerEmail || "",
    sellerTaxId: seller.sellerTaxId || "",
    buyerName: "",
    buyerStreet: "",
    buyerCity: "",
    buyerEmail: "",
    items: [
      {
        id: crypto.randomUUID(),
        description: "",
        quantity: 1,
        unit: "Stk.",
        price: 0,
        taxRate: 19,
      },
    ],
    notes: "",
  };
}

export default function Home() {
  const [invoice, setInvoice] = useState<InvoiceData>(defaultInvoice);
  const [preview, setPreview] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    const seller = {
      sellerName: invoice.sellerName,
      sellerStreet: invoice.sellerStreet,
      sellerCity: invoice.sellerCity,
      sellerEmail: invoice.sellerEmail,
      sellerTaxId: invoice.sellerTaxId,
    };
    if (seller.sellerName) {
      localStorage.setItem("rf-seller", JSON.stringify(seller));
    }
  }, [invoice.sellerName, invoice.sellerStreet, invoice.sellerCity, invoice.sellerEmail, invoice.sellerTaxId]);

  function updateField<K extends keyof InvoiceData>(
    key: K,
    value: InvoiceData[K]
  ) {
    setInvoice((prev) => ({ ...prev, [key]: value }));
  }

  function updateItem(id: string, field: keyof LineItem, value: string | number) {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  }

  function addItem() {
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: crypto.randomUUID(),
          description: "",
          quantity: 1,
          unit: "Stk.",
          price: 0,
          taxRate: 19,
        },
      ],
    }));
  }

  function removeItem(id: string) {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== id),
    }));
  }

  function calcNet(item: LineItem): number {
    return item.quantity * item.price;
  }

  function calcTax(item: LineItem): number {
    return calcNet(item) * (item.taxRate / 100);
  }

  function calcGross(item: LineItem): number {
    return calcNet(item) + calcTax(item);
  }

  function totalNet(): number {
    return invoice.items.reduce((sum, item) => sum + calcNet(item), 0);
  }

  function totalTax(): number {
    return invoice.items.reduce((sum, item) => sum + calcTax(item), 0);
  }

  function totalGross(): number {
    return invoice.items.reduce((sum, item) => sum + calcGross(item), 0);
  }

  async function handlePrint() {
    const el = document.getElementById("invoice-preview");
    if (!el) return;
    setPdfLoading(true);
    try {
      const canvas = await html2canvas(el, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = pageWidth - 20;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 10;
      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pdf.internal.pageSize.getHeight() - 20;
      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pdf.internal.pageSize.getHeight() - 20;
      }
      pdf.save(`Rechnung_${invoice.invoiceNumber}.pdf`);
    } finally {
      setPdfLoading(false);
    }
  }

  function handleNew() {
    setInvoice(defaultInvoice());
    setPreview(false);
  }

  if (preview) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6 flex gap-2 no-print">
          <Button onClick={handlePrint} disabled={pdfLoading}>
            {pdfLoading ? "PDF wird erstellt..." : "PDF herunterladen"}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              const xml = generateXRechnung(invoice);
              downloadXRechnung(xml, `Rechnung_${invoice.invoiceNumber}.xml`);
            }}
          >
            E-Rechnung (XML)
          </Button>
          <Button variant="outline" onClick={() => setPreview(false)}>
            Zurück zum Bearbeiten
          </Button>
          <Button variant="ghost" onClick={handleNew}>
            Neue Rechnung
          </Button>
        </div>

        <div
          id="invoice-preview"
          className="bg-white border rounded-lg p-8 print:border-0 print:shadow-none print:p-0"
        >
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-2xl font-bold">RECHNUNG</h1>
              <p className="text-muted-foreground">
                Nr. {invoice.invoiceNumber}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Datum</p>
              <p className="font-medium">
                {formatDate(new Date(invoice.date))}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-1">
                Leistungserbringer
              </h3>
              <p className="font-medium">{invoice.sellerName}</p>
              <p>{invoice.sellerStreet}</p>
              <p>{invoice.sellerCity}</p>
              <p className="text-sm">{invoice.sellerEmail}</p>
              {invoice.sellerTaxId && (
                <p className="text-sm mt-2">
                  Steuernummer: {invoice.sellerTaxId}
                </p>
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-1">
                Empfänger
              </h3>
              <p className="font-medium">{invoice.buyerName}</p>
              <p>{invoice.buyerStreet}</p>
              <p>{invoice.buyerCity}</p>
              {invoice.buyerEmail && (
                <p className="text-sm">{invoice.buyerEmail}</p>
              )}
            </div>
          </div>

          <table className="w-full mb-8">
            <thead>
              <tr className="border-b text-sm text-muted-foreground">
                <th className="text-left pb-2">Position</th>
                <th className="text-right pb-2">Anzahl</th>
                <th className="text-right pb-2">Einzelpreis</th>
                <th className="text-right pb-2">MwSt.</th>
                <th className="text-right pb-2">Gesamt</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="py-3">{item.description}</td>
                  <td className="text-right py-3">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="text-right py-3">
                    {formatCurrency(item.price)}
                  </td>
                  <td className="text-right py-3">{item.taxRate}%</td>
                  <td className="text-right py-3 font-medium">
                    {formatCurrency(calcGross(item))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="ml-auto w-72 space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Nettobetrag:</span>
              <span>{formatCurrency(totalNet())}</span>
            </div>
            <div className="flex justify-between">
              <span>Umsatzsteuer:</span>
              <span>{formatCurrency(totalTax())}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t">
              <span>Gesamtbetrag:</span>
              <span>{formatCurrency(totalGross())}</span>
            </div>
            {invoice.sellerTaxId && (
              <p className="text-xs text-muted-foreground pt-2">
                Enthaltene Umsatzsteuer gemäß §14 UStG
              </p>
            )}
          </div>

          {invoice.notes && (
            <div className="mt-8 pt-4 border-t text-sm">
              <h3 className="font-semibold mb-1">Hinweise</h3>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {invoice.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Rechnung erstellen</h1>
        <p className="text-muted-foreground mt-1">
          Gib deine Daten ein und erstelle eine professionelle Rechnung als PDF.
        </p>
      </div>

      <div className="space-y-8">
        <section className="border rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold">Rechnungsdetails</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="invoiceNumber">Rechnungsnummer</Label>
              <Input
                id="invoiceNumber"
                value={invoice.invoiceNumber}
                onChange={(e) =>
                  updateField("invoiceNumber", e.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Datum</Label>
              <Input
                id="date"
                type="date"
                value={invoice.date}
                onChange={(e) => updateField("date", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="border rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold">Leistungserbringer (Du)</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sellerName">Name / Firma</Label>
              <Input
                id="sellerName"
                value={invoice.sellerName}
                onChange={(e) => updateField("sellerName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sellerEmail">E-Mail</Label>
              <Input
                id="sellerEmail"
                type="email"
                value={invoice.sellerEmail}
                onChange={(e) => updateField("sellerEmail", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sellerStreet">Straße und Hausnummer</Label>
              <Input
                id="sellerStreet"
                value={invoice.sellerStreet}
                onChange={(e) => updateField("sellerStreet", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sellerCity">PLZ und Ort</Label>
              <Input
                id="sellerCity"
                value={invoice.sellerCity}
                onChange={(e) => updateField("sellerCity", e.target.value)}
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="sellerTaxId">
                Steuernummer (falls vorhanden)
              </Label>
              <Input
                id="sellerTaxId"
                value={invoice.sellerTaxId}
                onChange={(e) => updateField("sellerTaxId", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Für Kleinunternehmer nach §19 UStG leer lassen.
              </p>
            </div>
          </div>
        </section>

        <section className="border rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold">Empfänger (Kunde)</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="buyerName">Name / Firma</Label>
              <Input
                id="buyerName"
                value={invoice.buyerName}
                onChange={(e) => updateField("buyerName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="buyerEmail">E-Mail</Label>
              <Input
                id="buyerEmail"
                type="email"
                value={invoice.buyerEmail}
                onChange={(e) => updateField("buyerEmail", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="buyerStreet">Straße und Hausnummer</Label>
              <Input
                id="buyerStreet"
                value={invoice.buyerStreet}
                onChange={(e) => updateField("buyerStreet", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="buyerCity">PLZ und Ort</Label>
              <Input
                id="buyerCity"
                value={invoice.buyerCity}
                onChange={(e) => updateField("buyerCity", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="border rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-semibold">Positionen</h2>
          {invoice.items.map((item, index) => (
            <div
              key={item.id}
              className="border rounded p-4 space-y-3"
            >
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">
                  Position {index + 1}
                </span>
                {invoice.items.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeItem(item.id)}
                  >
                    Entfernen
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                <Label>Beschreibung</Label>
                <Input
                  value={item.description}
                  onChange={(e) =>
                    updateItem(item.id, "description", e.target.value)
                  }
                />
              </div>
              <div className="grid grid-cols-4 gap-3">
                <div className="space-y-2">
                  <Label>Anzahl</Label>
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(
                        item.id,
                        "quantity",
                        Math.max(1, parseInt(e.target.value) || 1)
                      )
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Einheit</Label>
                  <Input
                    value={item.unit}
                    onChange={(e) =>
                      updateItem(item.id, "unit", e.target.value)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Einzelpreis (€)</Label>
                  <Input
                    type="number"
                    min={0}
                    step={0.01}
                    value={item.price}
                    onChange={(e) =>
                      updateItem(
                        item.id,
                        "price",
                        Math.max(0, parseFloat(e.target.value) || 0)
                      )
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>MwSt. (%)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={19}
                    value={item.taxRate}
                    onChange={(e) =>
                      updateItem(
                        item.id,
                        "taxRate",
                        Math.max(0, parseInt(e.target.value) || 0)
                      )
                    }
                  />
                </div>
              </div>
              <div className="text-sm text-muted-foreground text-right">
                Zwischensumme: {formatCurrency(calcGross(item))}
              </div>
            </div>
          ))}
          <Button variant="outline" onClick={addItem}>
            + Position hinzufügen
          </Button>
        </section>

        <section className="border rounded-lg p-6 space-y-2">
          <Label htmlFor="notes">Hinweise / Zahlungsbedingungen</Label>
          <Textarea
            id="notes"
            placeholder="Zahlbar innerhalb von 14 Tagen ohne Abzug."
            value={invoice.notes}
            onChange={(e) => updateField("notes", e.target.value)}
          />
        </section>

        <div className="flex gap-3">
          <Button size="lg" onClick={() => setPreview(true)}>
            Vorschau anzeigen
          </Button>
          <Button variant="outline" size="lg" onClick={handleNew}>
            Zurücksetzen
          </Button>
        </div>
      </div>
    </div>
  );
}
