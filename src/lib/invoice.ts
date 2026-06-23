export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  sellerName: string;
  sellerAddress: string;
  sellerEmail: string;
  sellerTaxId: string;
  clientName: string;
  clientAddress: string;
  clientEmail: string;
  items: InvoiceItem[];
  taxRate: number;
  notes: string;
}

export function calculateSubtotal(items: InvoiceItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
}

export function calculateTax(subtotal: number, taxRate: number): number {
  return subtotal * (taxRate / 100);
}

export function calculateTotal(subtotal: number, tax: number): number {
  return subtotal + tax;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export function generateInvoiceNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const random = Math.floor(Math.random() * 9999)
    .toString()
    .padStart(4, "0");
  return `RE-${year}${month}${day}-${random}`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatDateInput(date: Date): string {
  return date.toISOString().split("T")[0];
}

export function createEmptyInvoice(): InvoiceData {
  return {
    invoiceNumber: generateInvoiceNumber(),
    date: formatDateInput(new Date()),
    sellerName: "",
    sellerAddress: "",
    sellerEmail: "",
    sellerTaxId: "",
    clientName: "",
    clientAddress: "",
    clientEmail: "",
    items: [{ id: "1", description: "", quantity: 1, unitPrice: 0 }],
    taxRate: 19,
    notes: "",
  };
}
