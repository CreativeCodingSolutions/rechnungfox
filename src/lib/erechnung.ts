export interface InvoiceData {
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
  items: {
    id: string;
    description: string;
    quantity: number;
    unit: string;
    price: number;
    taxRate: number;
  }[];
  notes: string;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toISOString().split("T")[0];
}

function sanitizeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function calcNet(item: InvoiceData["items"][0]): number {
  return item.quantity * item.price;
}

function calcTax(item: InvoiceData["items"][0]): number {
  return calcNet(item) * (item.taxRate / 100);
}

function calcGross(item: InvoiceData["items"][0]): number {
  return calcNet(item) + calcTax(item);
}

function totalNet(invoice: InvoiceData): number {
  return invoice.items.reduce((sum, item) => sum + calcNet(item), 0);
}

function totalTax(invoice: InvoiceData): number {
  return invoice.items.reduce((sum, item) => sum + calcTax(item), 0);
}

function totalGross(invoice: InvoiceData): number {
  return invoice.items.reduce((sum, item) => sum + calcGross(item), 0);
}

export function generateXRechnung(invoice: InvoiceData): string {
  const issueDate = formatDate(invoice.date);
  const netTotal = totalNet(invoice);
  const taxTotal = totalTax(invoice);
  const grossTotal = totalGross(invoice);
  const docType = netTotal >= 0 ? "380" : "381";

  const taxBreakdown = invoice.items.reduce(
    (acc, item) => {
      const rate = item.taxRate;
      if (!acc[rate]) acc[rate] = { rate, net: 0, tax: 0 };
      acc[rate].net += calcNet(item);
      acc[rate].tax += calcTax(item);
      return acc;
    },
    {} as Record<number, { rate: number; net: number; tax: number }>
  );

  const lines = invoice.items
    .map(
      (item, i) => `      <ram:IncludedSupplyChainTradeLineItem>
        <ram:AssociatedDocumentLineDocument>
          <ram:LineID>${i + 1}</ram:LineID>
        </ram:AssociatedDocumentLineDocument>
        <ram:SpecifiedTradeProduct>
          <ram:Name>${sanitizeXml(item.description || "Produkt / Dienstleistung")}</ram:Name>
        </ram:SpecifiedTradeProduct>
        <ram:SpecifiedLineTradeAgreement>
          <ram:NetPriceProductTradePrice>
            <ram:ChargeAmount>${item.price.toFixed(2)}</ram:ChargeAmount>
            <ram:BasisQuantity unitCode="${item.unit === "Stk." ? "C62" : "H87"}">1</ram:BasisQuantity>
          </ram:NetPriceProductTradePrice>
        </ram:SpecifiedLineTradeAgreement>
        <ram:SpecifiedLineTradeDelivery>
          <ram:BilledQuantity unitCode="${item.unit === "Stk." ? "C62" : "H87"}">${item.quantity}</ram:BilledQuantity>
        </ram:SpecifiedLineTradeDelivery>
        <ram:SpecifiedLineTradeSettlement>
          <ram:ApplicableTradeTax>
            <ram:TypeCode>VAT</ram:TypeCode>
            <ram:CategoryCode>${item.taxRate === 0 ? "Z" : item.taxRate === 7 ? "S" : "S"}</ram:CategoryCode>
            <ram:RateApplicablePercent>${item.taxRate.toFixed(2)}</ram:RateApplicablePercent>
          </ram:ApplicableTradeTax>
          <ram:SpecifiedTradeSettlementLineMonetarySummation>
            <ram:LineTotalAmount>${calcGross(item).toFixed(2)}</ram:LineTotalAmount>
          </ram:SpecifiedTradeSettlementLineMonetarySummation>
        </ram:SpecifiedLineTradeSettlement>
      </ram:IncludedSupplyChainTradeLineItem>`
    )
    .join("\n");

  const taxSections = Object.values(taxBreakdown)
    .map(
      (tb) => `      <ram:ApplicableTradeTax>
        <ram:CalculatedAmount>${tb.tax.toFixed(2)}</ram:CalculatedAmount>
        <ram:TypeCode>VAT</ram:TypeCode>
        <ram:CategoryCode>${tb.rate === 0 ? "Z" : tb.rate === 7 ? "S" : "S"}</ram:CategoryCode>
        <ram:RateApplicablePercent>${tb.rate.toFixed(2)}</ram:RateApplicablePercent>
        <ram:TaxableAmount>${tb.net.toFixed(2)}</ram:TaxableAmount>
      </ram:ApplicableTradeTax>`
    )
    .join("\n");

  const isKleinunternehmer =
    !invoice.sellerTaxId || invoice.sellerTaxId.trim() === "";

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100"
  xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100"
  xmlns:qdt="urn:un:unece:uncefact:data:standard:QualifiedDataType:100"
  xmlns:udt="urn:un:unece:uncefact:data:standard:UnqualifiedDataType:100"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <rsm:ExchangedDocumentContext>
    <ram:TestIndicator>false</ram:TestIndicator>
    <ram:BusinessProcessSpecifiedDocumentContextParameter>
      <ram:ID>DE-ERP</ram:ID>
    </ram:BusinessProcessSpecifiedDocumentContextParameter>
    <ram:GuidelineSpecifiedDocumentContextParameter>
      <ram:ID>urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0</ram:ID>
    </ram:GuidelineSpecifiedDocumentContextParameter>
  </rsm:ExchangedDocumentContext>
  <rsm:ExchangedDocument>
    <ram:ID>${sanitizeXml(invoice.invoiceNumber)}</ram:ID>
    <ram:TypeCode>${docType}</ram:TypeCode>
    <ram:IssueDateTime>
      <udt:DateTimeString format="102">${issueDate}</udt:DateTimeString>
    </ram:IssueDateTime>
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
    <ram:IncludedSupplyChainTradeLineItem>
${lines}
    </ram:IncludedSupplyChainTradeLineItem>
    <ram:ApplicableHeaderTradeAgreement>
      <ram:SellerTradeParty>
        <ram:Name>${sanitizeXml(invoice.sellerName)}</ram:Name>
        <ram:PostalTradeAddress>
          <ram:StreetName>${sanitizeXml(invoice.sellerStreet.split(",")[0].split("\n")[0])}</ram:StreetName>
          <ram:CityName>${sanitizeXml(invoice.sellerCity.split(" ").slice(1).join(" ") || invoice.sellerCity)}</ram:CityName>
          <ram:PostcodeCode>${sanitizeXml(invoice.sellerCity.split(" ")[0] || "")}</ram:PostcodeCode>
          <ram:CountryID>DE</ram:CountryID>
        </ram:PostalTradeAddress>
        <ram:URIUniversalCommunication>
          <ram:URIID>${sanitizeXml(invoice.sellerEmail)}</ram:URIID>
        </ram:URIUniversalCommunication>
        ${
          invoice.sellerTaxId
            ? `<ram:SpecifiedTaxRegistration>
          <ram:ID schemeID="VA">${sanitizeXml(invoice.sellerTaxId)}</ram:ID>
        </ram:SpecifiedTaxRegistration>`
            : ""
        }
      </ram:SellerTradeParty>
      <ram:BuyerTradeParty>
        <ram:Name>${sanitizeXml(invoice.buyerName)}</ram:Name>
        <ram:PostalTradeAddress>
          <ram:StreetName>${sanitizeXml(invoice.buyerStreet.split(",")[0].split("\n")[0])}</ram:StreetName>
          <ram:CityName>${sanitizeXml(invoice.buyerCity.split(" ").slice(1).join(" ") || invoice.buyerCity)}</ram:CityName>
          <ram:PostcodeCode>${sanitizeXml(invoice.buyerCity.split(" ")[0] || "")}</ram:PostcodeCode>
          <ram:CountryID>DE</ram:CountryID>
        </ram:PostalTradeAddress>
      </ram:BuyerTradeParty>
    </ram:ApplicableHeaderTradeAgreement>
    <ram:ApplicableHeaderTradeDelivery>
      <ram:ActualDeliverySupplyChainEvent>
        <ram:OccurrenceDateTime>
          <udt:DateTimeString format="102">${issueDate}</udt:DateTimeString>
        </ram:OccurrenceDateTime>
      </ram:ActualDeliverySupplyChainEvent>
    </ram:ApplicableHeaderTradeDelivery>
    <ram:ApplicableHeaderTradeSettlement>
      <ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode>
${taxSections}
      <ram:SpecifiedTradeSettlementHeaderMonetarySummation>
        <ram:LineTotalAmount>${netTotal.toFixed(2)}</ram:LineTotalAmount>
        <ram:TaxBasisTotalAmount>${netTotal.toFixed(2)}</ram:TaxBasisTotalAmount>
        <ram:TaxTotalAmount currencyID="EUR">${taxTotal.toFixed(2)}</ram:TaxTotalAmount>
        <ram:GrandTotalAmount>${grossTotal.toFixed(2)}</ram:GrandTotalAmount>
        <ram:DuePayableAmount>${grossTotal.toFixed(2)}</ram:DuePayableAmount>
      </ram:SpecifiedTradeSettlementHeaderMonetarySummation>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>`;

  return xml;
}

export function downloadXRechnung(xml: string, filename: string) {
  const blob = new Blob([xml], { type: "application/xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
