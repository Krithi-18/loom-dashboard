import React from 'react';
import './InvoiceView.css';

const InvoiceView = ({ invoice, businessSettings, onClose }) => {
  const calculateItemTotal = (item) => {
    const baseAmount = (item.quantity * item.unitPrice) - (item.discount || 0);
    const cgstAmount = (baseAmount * (item.cgstPercent || 0)) / 100;
    const sgstAmount = (baseAmount * (item.sgstPercent || 0)) / 100;
    return baseAmount + cgstAmount + sgstAmount;
  };

  const numberToWords = (num) => {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

    if (num === 0) return 'Zero';

    const convertLessThanThousand = (n) => {
      if (n === 0) return '';
      if (n < 10) return ones[n];
      if (n < 20) return teens[n - 10];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
      return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convertLessThanThousand(n % 100) : '');
    };

    const convert = (n) => {
      if (n < 1000) return convertLessThanThousand(n);
      if (n < 100000) return convertLessThanThousand(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + convertLessThanThousand(n % 1000) : '');
      if (n < 10000000) return convertLessThanThousand(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + convert(n % 100000) : '');
      return convertLessThanThousand(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + convert(n % 10000000) : '');
    };

    const rupees = Math.floor(num);
    const paise = Math.round((num - rupees) * 100);
    
    let result = convert(rupees) + ' Rupees';
    if (paise > 0) result += ' and ' + convert(paise) + ' Paise';
    return result + ' Only';
  };

  const handlePrint = () => {
    window.print();
  };

  const customer = invoice.customerSnapshot || invoice.customer || {};
  
  return (
    <div className="invoice-container">
      <div className="invoice-actions no-print">
        <button onClick={handlePrint} className="btn-print">🖨️ Print Invoice</button>
        <button onClick={onClose} className="btn-close">✕ Close</button>
      </div>

      <div className="invoice-page">
        {/* Header Section */}
        <div className="invoice-header">
          <div className="header-left">
            <div className="company-logo">
              {businessSettings.logo ? (
                <img src={businessSettings.logo} alt="Company Logo" />
              ) : (
                <div className="logo-placeholder">LOGO</div>
              )}
            </div>
            <div className="company-info">
              <h1 className="company-name">{businessSettings.businessName || 'Your Business Name'}</h1>
              <p className="company-address">
                {businessSettings.address || 'Company Address Line 1'}<br />
                {businessSettings.city && businessSettings.state 
                  ? `${businessSettings.city}, ${businessSettings.state} ${businessSettings.pincode || ''}`
                  : 'City, State - Pincode'}
              </p>
              <p className="company-contact">
                {businessSettings.mobileNumber && `Phone: ${businessSettings.mobileNumber}`}
                {businessSettings.email && ` | Email: ${businessSettings.email}`}
              </p>
            </div>
          </div>
          
          <div className="header-right">
            <h2 className="invoice-title">TAX INVOICE</h2>
            <div className="invoice-meta">
              <div className="meta-row">
                <span className="meta-label">Invoice No:</span>
                <span className="meta-value">{invoice.invoiceNumber}</span>
              </div>
              <div className="meta-row">
                <span className="meta-label">Invoice Date:</span>
                <span className="meta-value">{new Date(invoice.invoiceDate).toLocaleDateString('en-IN')}</span>
              </div>
              {businessSettings.gstin && (
                <div className="meta-row">
                  <span className="meta-label">GSTIN:</span>
                  <span className="meta-value">{businessSettings.gstin}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Company & Customer Details Section */}
        <div className="details-section">
          <div className="seller-details">
            <h3 className="section-title">Seller Details</h3>
            <div className="detail-content">
              <p><strong>{businessSettings.businessName || 'Your Business Name'}</strong></p>
              <p>{businessSettings.address || 'Address not provided'}</p>
              {businessSettings.city && <p>{businessSettings.city}, {businessSettings.state} {businessSettings.pincode}</p>}
              {businessSettings.gstin && <p><strong>GSTIN:</strong> {businessSettings.gstin}</p>}
              {businessSettings.mobileNumber && <p><strong>Phone:</strong> {businessSettings.mobileNumber}</p>}
              {businessSettings.email && <p><strong>Email:</strong> {businessSettings.email}</p>}
            </div>
          </div>
          
          <div className="buyer-details">
            <h3 className="section-title">Buyer Details</h3>
            <div className="detail-content">
              <p><strong>{customer.name || 'Walk-in Customer'}</strong></p>
              {customer.address && <p>{customer.address}</p>}
              {customer.city && <p>{customer.city}, {customer.state} {customer.pincode}</p>}
              {customer.gstin && <p><strong>GSTIN:</strong> {customer.gstin}</p>}
              {customer.mobile && <p><strong>Phone:</strong> {customer.mobile}</p>}
              {customer.email && <p><strong>Email:</strong> {customer.email}</p>}
            </div>
          </div>
        </div>

        {/* Itemized Invoice Table */}
        <table className="invoice-table">
          <thead>
            <tr>
              <th className="col-sno">S.No</th>
              <th className="col-description">Product / Service Description</th>
              <th className="col-hsn">HSN/SAC</th>
              <th className="col-qty">Qty</th>
              <th className="col-rate">Rate</th>
              <th className="col-taxable">Taxable Value</th>
              <th className="col-cgst">CGST %</th>
              <th className="col-cgst-amt">CGST Amt</th>
              <th className="col-sgst">SGST %</th>
              <th className="col-sgst-amt">SGST Amt</th>
              <th className="col-total">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items && invoice.items.map((item, index) => {
              const taxableValue = (item.quantity * item.unitPrice) - (item.discount || 0);
              const cgstPercent = item.cgstPercent || (item.gstPercent ? item.gstPercent / 2 : 0);
              const sgstPercent = item.sgstPercent || (item.gstPercent ? item.gstPercent / 2 : 0);
              const cgstAmount = (taxableValue * cgstPercent) / 100;
              const sgstAmount = (taxableValue * sgstPercent) / 100;
              const lineTotal = taxableValue + cgstAmount + sgstAmount;

              return (
                <tr key={index}>
                  <td className="text-center">{index + 1}</td>
                  <td>{item.description || item.partName || 'Item'}</td>
                  <td className="text-center">{item.hsnCode || item.hsn || '-'}</td>
                  <td className="text-right">{item.quantity}</td>
                  <td className="text-right">₹{item.unitPrice.toFixed(2)}</td>
                  <td className="text-right">₹{taxableValue.toFixed(2)}</td>
                  <td className="text-center">{cgstPercent}%</td>
                  <td className="text-right">₹{cgstAmount.toFixed(2)}</td>
                  <td className="text-center">{sgstPercent}%</td>
                  <td className="text-right">₹{sgstAmount.toFixed(2)}</td>
                  <td className="text-right"><strong>₹{lineTotal.toFixed(2)}</strong></td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Tax & Amount Summary */}
        <div className="summary-section">
          <div className="summary-left">
            <div className="amount-words">
              <strong>Amount in Words:</strong><br />
              <span className="words-text">{numberToWords(invoice.grandTotal || 0)}</span>
            </div>
          </div>
          
          <div className="summary-right">
            <div className="summary-row">
              <span className="summary-label">Subtotal:</span>
              <span className="summary-value">₹{(invoice.subTotal || 0).toFixed(2)}</span>
            </div>
            {invoice.totalDiscount > 0 && (
              <div className="summary-row">
                <span className="summary-label">Discount:</span>
                <span className="summary-value">- ₹{invoice.totalDiscount.toFixed(2)}</span>
              </div>
            )}
            {invoice.cgst > 0 && (
              <div className="summary-row">
                <span className="summary-label">CGST:</span>
                <span className="summary-value">₹{invoice.cgst.toFixed(2)}</span>
              </div>
            )}
            {invoice.sgst > 0 && (
              <div className="summary-row">
                <span className="summary-label">SGST:</span>
                <span className="summary-value">₹{invoice.sgst.toFixed(2)}</span>
              </div>
            )}
            {invoice.igst > 0 && (
              <div className="summary-row">
                <span className="summary-label">IGST:</span>
                <span className="summary-value">₹{invoice.igst.toFixed(2)}</span>
              </div>
            )}
            <div className="summary-row grand-total">
              <span className="summary-label">Grand Total:</span>
              <span className="summary-value">₹{(invoice.grandTotal || 0).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer Section */}
        <div className="invoice-footer">
          <div className="footer-left">
            <h4>Terms & Conditions:</h4>
            <ul className="terms-list">
              <li>{businessSettings.terms1 || 'Goods once sold will not be taken back.'}</li>
              <li>{businessSettings.terms2 || 'Payment is due within 30 days.'}</li>
              <li>{businessSettings.terms3 || 'All disputes subject to local jurisdiction.'}</li>
            </ul>
          </div>
          
          <div className="footer-right">
            <div className="signature-section">
              <p className="signature-label">For {businessSettings.businessName || 'Your Business Name'}</p>
              <div className="signature-space">
                {businessSettings.seal && (
                  <img src={businessSettings.seal} alt="Company Seal" className="company-seal" />
                )}
              </div>
              <div className="signature-line">Authorized Signature</div>
            </div>
          </div>
        </div>

        <div className="thank-you">
          <p>Thank you for your business!</p>
        </div>
      </div>
    </div>
  );
};

export default InvoiceView;
