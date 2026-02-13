import axios from 'axios';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generatePDF = (invoice, businessSettings) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPos = 10;

  // Header
  doc.setFontSize(16);
  doc.text(businessSettings?.businessName || 'Gowtham Looms', pageWidth / 2, yPos, { align: 'center' });
  yPos += 8;

  doc.setFontSize(10);
  if (businessSettings?.address) doc.text(`${businessSettings.address}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 5;
  if (businessSettings?.mobileNumber) doc.text(`Ph: ${businessSettings.mobileNumber}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 5;
  if (businessSettings?.gstin) doc.text(`GSTIN: ${businessSettings.gstin}`, pageWidth / 2, yPos, { align: 'center' });
  yPos += 8;

  // Invoice Number & Date
  doc.setFontSize(11);
  doc.text(`Invoice: ${invoice.invoiceNumber}`, 10, yPos);
  doc.text(`Date: ${new Date(invoice.invoiceDate).toLocaleDateString()}`, pageWidth - 60, yPos);
  yPos += 8;

  // Customer Details
  doc.setFontSize(10);
  doc.text('Bill To:', 10, yPos);
  yPos += 5;
  const customer = invoice.customerSnapshot || invoice.customer || {};
  doc.text(`${customer.name || 'Walk-in Customer'}`, 10, yPos);
  yPos += 4;
  if (customer.mobile) doc.text(`Mobile: ${customer.mobile}`, 10, yPos, { maxWidth: 100 });
  yPos += 4;
  if (customer.address) doc.text(`Address: ${customer.address}`, 10, yPos, { maxWidth: 100 });
  yPos += 4;
  if (customer.gstin) doc.text(`GSTIN: ${customer.gstin}`, 10, yPos);
  yPos += 8;

  // Items Table
  const tableData = invoice.items.map(it => [
    it.description || 'Item',
    it.quantity,
    `₹${it.unitPrice?.toFixed(2) || 0}`,
    `₹${(it.quantity * it.unitPrice - (it.discount || 0)).toFixed(2)}`,
    `${it.gstPercent || 0}%`,
    `₹${((it.quantity * it.unitPrice - (it.discount || 0)) * (it.gstPercent || 0) / 100).toFixed(2)}`
  ]);

  doc.autoTable({
    head: [['Description', 'Qty', 'Unit Price', 'Amount', 'GST%', 'Tax']],
    body: tableData,
    startY: yPos,
    theme: 'grid',
    
    styles: { fontSize: 9 }
  });

  yPos = doc.lastAutoTable.finalY + 10;

  // Totals
  doc.setFontSize(10);
  doc.text(`Subtotal: ₹${invoice.subTotal?.toFixed(2) || 0}`, pageWidth - 60, yPos);
  yPos += 5;
  if (invoice.totalDiscount) doc.text(`Discount: ₹${invoice.totalDiscount.toFixed(2)}`, pageWidth - 60, yPos);
  yPos += 5;
  if (invoice.cgst) doc.text(`CGST: ₹${invoice.cgst.toFixed(2)}`, pageWidth - 60, yPos);
  yPos += 5;
  if (invoice.sgst) doc.text(`SGST: ₹${invoice.sgst.toFixed(2)}`, pageWidth - 60, yPos);
  yPos += 5;
  if (invoice.igst) doc.text(`IGST: ₹${invoice.igst.toFixed(2)}`, pageWidth - 60, yPos);
  yPos += 5;
  doc.setFontSize(11);
  doc.text(`Grand Total: ₹${invoice.grandTotal?.toFixed(2) || 0}`, pageWidth - 60, yPos);
  yPos += 10;

  // Footer
  doc.setFontSize(8);
  doc.text('Amount for Accounting Purpose Only', pageWidth / 2, pageHeight - 10, { align: 'center' });

  doc.save(`${invoice.invoiceNumber}.pdf`);
};

export const exportToExcel = (data, fileName) => {
  const ws_data = [Object.keys(data[0] || {})];
  data.forEach(row => {
    ws_data.push(Object.values(row));
  });
  const ws = typeof window !== 'undefined' && window.XLSX ? window.XLSX.utils.aoa_to_sheet(ws_data) : null;
  if (!ws) {
    alert('Please install xlsx library for Excel export');
    return;
  }
  const wb = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  window.XLSX.writeFile(wb, `${fileName}.xlsx`);
};
