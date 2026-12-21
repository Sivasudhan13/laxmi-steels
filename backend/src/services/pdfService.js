import PDFDocument from 'pdfkit';

const formatCurrency = (amount, symbol = 'INR ') => {
  const num = Number(amount || 0);
  return `${symbol}${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const generateQuotationPDF = (quotation, company) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 45, size: 'A4' });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const companyName = company?.companyName || 'LEXMI STEELS';
    const currency = company?.quotationDefaults?.currencySymbol === '₹' ? 'Rs. ' : (company?.quotationDefaults?.currencySymbol || 'Rs. ');

    // Header Band
    doc.rect(0, 0, doc.page.width, 95).fill('#242424');
    doc.fillColor('#F7F6F2').fontSize(22).font('Helvetica-Bold').text(companyName, 45, 28);
    doc
      .fillColor('#B49A70')
      .fontSize(9)
      .font('Helvetica')
      .text(company?.tagline || 'ARCHITECTURAL INTERIOR & EXTERIOR STEEL SOLUTIONS', 45, 56);

    doc
      .fillColor('#EAE5DC')
      .fontSize(9)
      .text(`QUOTATION: ${quotation.quotationNumber}`, 340, 30, { align: 'right', width: 210 })
      .text(`Date: ${new Date(quotation.createdAt).toLocaleDateString('en-IN')}`, 340, 45, { align: 'right', width: 210 })
      .text(`Valid Until: ${new Date(quotation.validityDate).toLocaleDateString('en-IN')}`, 340, 60, { align: 'right', width: 210 });

    // Company & Customer Info
    let y = 115;
    doc.fillColor('#242424').fontSize(10).font('Helvetica-Bold').text('PREPARED FOR:', 45, y);
    doc.font('Helvetica').fontSize(9.5).fillColor('#444444');
    doc.text(quotation.customerSnapshot?.name || '', 45, y + 16);
    doc.text(`Phone: ${quotation.customerSnapshot?.phone || ''}`, 45, y + 30);
    if (quotation.customerSnapshot?.email) {
      doc.text(`Email: ${quotation.customerSnapshot.email}`, 45, y + 44);
    }
    if (quotation.customerSnapshot?.address) {
      doc.text(quotation.customerSnapshot.address, 45, y + 58, { width: 240 });
    }

    doc.fillColor('#242424').fontSize(10).font('Helvetica-Bold').text('FROM:', 330, y);
    doc.font('Helvetica').fontSize(9.5).fillColor('#444444');
    doc.text(companyName, 330, y + 16);
    if (company?.phone) doc.text(`Phone: ${company.phone}`, 330, y + 30);
    if (company?.email) doc.text(`Email: ${company.email}`, 330, y + 44);
    if (company?.address) doc.text(company.address, 330, y + 58, { width: 220 });

    // Items Table Header
    y = 215;
    doc.rect(45, y, 505, 24).fill('#EAE5DC');
    doc.fillColor('#242424').font('Helvetica-Bold').fontSize(9);
    doc.text('#', 52, y + 7, { width: 20 });
    doc.text('PRODUCT / SPECIFICATION', 75, y + 7, { width: 195 });
    doc.text('AREA (SQ.FT)', 275, y + 7, { width: 65, align: 'right' });
    doc.text('QTY', 345, y + 7, { width: 35, align: 'right' });
    doc.text('RATE', 385, y + 7, { width: 70, align: 'right' });
    doc.text('TOTAL', 460, y + 7, { width: 82, align: 'right' });

    y += 30;
    doc.font('Helvetica').fontSize(9);

    quotation.items.forEach((item, idx) => {
      if (y > 680) {
        doc.addPage();
        y = 50;
      }
      doc.fillColor('#242424').font('Helvetica-Bold').text(String(idx + 1), 52, y, { width: 20 });
      doc.text(item.productName, 75, y, { width: 195 });
      const metaParts = [item.material, item.finish, item.description].filter(Boolean);
      const metaText = metaParts.join(' | ');
      if (metaText) {
        doc.font('Helvetica').fontSize(8).fillColor('#666666').text(metaText, 75, y + 12, { width: 195 });
      }
      doc.font('Helvetica').fontSize(9).fillColor('#242424');
      doc.text(item.areaSqft ? item.areaSqft.toFixed(2) : '-', 275, y, { width: 65, align: 'right' });
      doc.text(String(item.quantity || 1), 345, y, { width: 35, align: 'right' });
      const rate = item.ratePerSqft || item.unitPrice || 0;
      doc.text(formatCurrency(rate, currency), 385, y, { width: 70, align: 'right' });
      doc.font('Helvetica-Bold').text(formatCurrency(item.lineTotal, currency), 460, y, { width: 82, align: 'right' });

      y += metaText ? 34 : 22;
      doc.moveTo(45, y - 4).lineTo(550, y - 4).strokeColor('#EAE5DC').lineWidth(0.75).stroke();
    });

    // Summary Box
    y += 12;
    if (y > 620) {
      doc.addPage();
      y = 50;
    }

    const summaryX = 330;
    const summaryRows = [
      ['Subtotal', quotation.charges.subtotal],
      ['Design Charges', quotation.charges.designCharges],
      ['Installation Charges', quotation.charges.installationCharges],
      ['Transport Charges', quotation.charges.transportCharges],
      ['Additional Charges', quotation.charges.additionalCharges],
      ['Discount', -(quotation.charges.discount || 0)],
    ];

    if (quotation.charges.taxRate > 0) {
      summaryRows.push([`Tax (${quotation.charges.taxRate}%)`, quotation.charges.taxAmount]);
    }

    doc.fontSize(9).font('Helvetica');
    summaryRows.forEach(([label, val]) => {
      if (val !== 0 || label === 'Subtotal') {
        doc.fillColor('#555555').text(label, summaryX, y, { width: 120 });
        doc.fillColor('#242424').text(formatCurrency(val, currency), 455, y, { width: 90, align: 'right' });
        y += 16;
      }
    });

    doc.rect(summaryX - 5, y + 2, 225, 26).fill('#242424');
    doc.fillColor('#F7F6F2').font('Helvetica-Bold').fontSize(10.5).text('FINAL AMOUNT', summaryX + 4, y + 9, { width: 115 });
    doc.fillColor('#B49A70').text(formatCurrency(quotation.charges.finalAmount, currency), 455, y + 9, { width: 88, align: 'right' });

    // Terms & Conditions
    y += 45;
    if (quotation.termsAndConditions) {
      if (y > 680) {
        doc.addPage();
        y = 50;
      }
      doc.fillColor('#242424').font('Helvetica-Bold').fontSize(9.5).text('TERMS & CONDITIONS', 45, y);
      doc.font('Helvetica').fontSize(8.5).fillColor('#555555').text(quotation.termsAndConditions, 45, y + 15, { width: 505 });
    }

    doc.end();
  });
};

export const generateEnquiryPDF = (enquiry, company) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 45, size: 'A4' });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const companyName = company?.companyName || 'LEXMI STEELS';
    const currency = company?.quotationDefaults?.currencySymbol === '₹' ? 'Rs. ' : (company?.quotationDefaults?.currencySymbol || 'Rs. ');

    doc.rect(0, 0, doc.page.width, 85).fill('#242424');
    doc.fillColor('#F7F6F2').fontSize(20).font('Helvetica-Bold').text(companyName, 45, 24);
    doc.fillColor('#B49A70').fontSize(9).font('Helvetica').text('CUSTOMER ENQUIRY DOSSIER', 45, 50);
    doc
      .fillColor('#EAE5DC')
      .fontSize(9.5)
      .text(`Ref: ${enquiry.enquiryId}`, 350, 26, { align: 'right', width: 200 })
      .text(`Status: ${enquiry.status}`, 350, 42, { align: 'right', width: 200 })
      .text(`Date: ${new Date(enquiry.createdAt).toLocaleDateString('en-IN')}`, 350, 58, { align: 'right', width: 200 });

    let y = 108;
    doc.fillColor('#242424').font('Helvetica-Bold').fontSize(10).text('CUSTOMER DETAILS', 45, y);
    y += 16;
    doc.font('Helvetica').fontSize(9.5).fillColor('#444444');
    doc.text(`Name: ${enquiry.customerSnapshot?.name || ''}`, 45, y);
    doc.text(`Phone: ${enquiry.customerSnapshot?.phone || ''}`, 45, y + 15);
    doc.text(`WhatsApp: ${enquiry.customerSnapshot?.whatsapp || 'N/A'}`, 45, y + 30);
    doc.text(`Email: ${enquiry.customerSnapshot?.email || 'N/A'}`, 300, y);
    doc.text(`Location: ${enquiry.customerSnapshot?.installationLocation || 'N/A'}`, 300, y + 15);
    doc.text(`Address: ${enquiry.customerSnapshot?.address || 'N/A'}`, 300, y + 30, { width: 250 });

    y += 65;
    doc.fillColor('#242424').font('Helvetica-Bold').fontSize(10).text('ENQUIRED ITEMS', 45, y);
    y += 18;

    enquiry.items.forEach((item, idx) => {
      if (y > 690) {
        doc.addPage();
        y = 50;
      }
      doc.rect(45, y, 505, 58).fill('#F7F6F2');
      doc.fillColor('#242424').font('Helvetica-Bold').fontSize(9.5).text(`${idx + 1}. ${item.productSnapshot?.name || 'Custom Product'}`, 55, y + 8);
      doc.font('Helvetica').fontSize(8.5).fillColor('#555555');
      doc.text(
        `Dimensions: ${item.widthFeet || 0}ft ${item.widthInches || 0}in x ${item.heightFeet || 0}ft ${item.heightInches || 0}in | Area: ${(item.areaSqft || 0).toFixed(2)} Sq.ft | Qty: ${item.quantity || 1}`,
        55,
        y + 24
      );
      doc.text(
        `Material: ${item.materialPreference || 'Any'} | Finish: ${item.finishPreference || 'Any'} | Est: ${formatCurrency(item.estimatedAmount || 0, currency)}`,
        55,
        y + 39
      );
      y += 68;
    });

    if (enquiry.additionalRequirements) {
      y += 10;
      doc.fillColor('#242424').font('Helvetica-Bold').fontSize(9.5).text('ADDITIONAL REQUIREMENTS', 45, y);
      doc.font('Helvetica').fontSize(9).fillColor('#444444').text(enquiry.additionalRequirements, 45, y + 14, { width: 505 });
    }

    doc.end();
  });
};

export const generateInvoicePDF = (invoice, company) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 45, size: 'A4' });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const companyName = company?.companyName || 'LEXMI STEELS';
    const currency =
      company?.quotationDefaults?.currencySymbol === '₹'
        ? 'Rs. '
        : company?.quotationDefaults?.currencySymbol || 'Rs. ';

    // Header Band
    doc.rect(0, 0, doc.page.width, 95).fill('#242424');
    doc.fillColor('#F7F6F2').fontSize(22).font('Helvetica-Bold').text(companyName, 45, 28);
    doc
      .fillColor('#B49A70')
      .fontSize(9)
      .font('Helvetica')
      .text(company?.tagline || 'TAX INVOICE / ARCHITECTURAL STEEL BILLING', 45, 56);

    doc
      .fillColor('#EAE5DC')
      .fontSize(9)
      .text(`INVOICE: ${invoice.invoiceNumber}`, 340, 26, { align: 'right', width: 210 })
      .text(`Date: ${new Date(invoice.invoiceDate || invoice.createdAt).toLocaleDateString('en-IN')}`, 340, 41, {
        align: 'right',
        width: 210,
      })
      .text(`Status: ${invoice.payment?.paymentStatus || 'Unpaid'}`, 340, 56, {
        align: 'right',
        width: 210,
      });

    // Billed To & From
    let y = 115;
    doc.fillColor('#242424').fontSize(10).font('Helvetica-Bold').text('BILLED TO:', 45, y);
    doc.font('Helvetica').fontSize(9.5).fillColor('#444444');
    doc.text(invoice.customerSnapshot?.name || '', 45, y + 16);
    doc.text(`Phone: ${invoice.customerSnapshot?.phone || ''}`, 45, y + 30);
    if (invoice.customerSnapshot?.gstin) {
      doc.text(`GSTIN: ${invoice.customerSnapshot.gstin}`, 45, y + 44);
    }
    if (invoice.customerSnapshot?.address) {
      doc.text(invoice.customerSnapshot.address, 45, y + 58, { width: 240 });
    }

    doc.fillColor('#242424').fontSize(10).font('Helvetica-Bold').text('FROM:', 330, y);
    doc.font('Helvetica').fontSize(9.5).fillColor('#444444');
    doc.text(companyName, 330, y + 16);
    if (company?.phone) doc.text(`Phone: ${company.phone}`, 330, y + 30);
    if (company?.email) doc.text(`Email: ${company.email}`, 330, y + 44);
    if (company?.address) doc.text(company.address, 330, y + 58, { width: 220 });

    // Items Table
    y = 215;
    doc.rect(45, y, 505, 24).fill('#EAE5DC');
    doc.fillColor('#242424').font('Helvetica-Bold').fontSize(9);
    doc.text('#', 52, y + 7, { width: 20 });
    doc.text('DESCRIPTION', 75, y + 7, { width: 175 });
    doc.text('HSN', 252, y + 7, { width: 35 });
    doc.text('SQ.FT', 290, y + 7, { width: 55, align: 'right' });
    doc.text('QTY', 350, y + 7, { width: 30, align: 'right' });
    doc.text('RATE', 385, y + 7, { width: 70, align: 'right' });
    doc.text('TOTAL', 460, y + 7, { width: 82, align: 'right' });

    y += 30;
    doc.font('Helvetica').fontSize(9);

    invoice.items.forEach((item, idx) => {
      if (y > 680) {
        doc.addPage();
        y = 50;
      }
      doc.fillColor('#242424').font('Helvetica-Bold').text(String(idx + 1), 52, y, { width: 20 });
      doc.text(item.productName, 75, y, { width: 175 });
      doc.font('Helvetica').fontSize(8.5).fillColor('#555555').text(item.hsnCode || '7308', 252, y, { width: 35 });
      doc.fillColor('#242424').fontSize(9);
      doc.text(item.areaSqft ? item.areaSqft.toFixed(2) : '-', 290, y, { width: 55, align: 'right' });
      doc.text(String(item.quantity || 1), 350, y, { width: 30, align: 'right' });
      const rate = item.ratePerSqft || item.unitPrice || 0;
      doc.text(formatCurrency(rate, currency), 385, y, { width: 70, align: 'right' });
      doc.font('Helvetica-Bold').text(formatCurrency(item.lineTotal, currency), 460, y, { width: 82, align: 'right' });
      y += 24;
      doc.moveTo(45, y - 4).lineTo(550, y - 4).strokeColor('#EAE5DC').lineWidth(0.75).stroke();
    });

    // Summary
    y += 14;
    if (y > 610) {
      doc.addPage();
      y = 50;
    }

    const summaryX = 330;
    const rows = [
      ['Subtotal', invoice.charges.subtotal],
      ['Design Charges', invoice.charges.designCharges],
      ['Installation Charges', invoice.charges.installationCharges],
      ['Transport Charges', invoice.charges.transportCharges],
      ['Additional Charges', invoice.charges.additionalCharges],
      ['Discount', -(invoice.charges.discount || 0)],
    ];
    if (invoice.charges.taxRate > 0) {
      rows.push([`GST (${invoice.charges.taxRate}%)`, invoice.charges.taxAmount]);
    }

    doc.fontSize(9).font('Helvetica');
    rows.forEach(([label, val]) => {
      if (val !== 0 || label === 'Subtotal') {
        doc.fillColor('#555555').text(label, summaryX, y, { width: 120 });
        doc.fillColor('#242424').text(formatCurrency(val, currency), 455, y, { width: 90, align: 'right' });
        y += 16;
      }
    });

    doc.rect(summaryX - 5, y + 2, 225, 26).fill('#242424');
    doc.fillColor('#F7F6F2').font('Helvetica-Bold').fontSize(10.5).text('GRAND TOTAL', summaryX + 4, y + 9, { width: 115 });
    doc.fillColor('#B49A70').text(formatCurrency(invoice.charges.grandTotal, currency), 455, y + 9, { width: 88, align: 'right' });

    y += 38;
    doc.font('Helvetica').fontSize(9).fillColor('#242424');
    doc.text(`Paid Amount: ${formatCurrency(invoice.payment?.paidAmount || 0, currency)}`, summaryX, y);
    doc.font('Helvetica-Bold').text(`Balance Due: ${formatCurrency(invoice.payment?.balanceDue || 0, currency)}`, summaryX, y + 15);

    if (invoice.termsAndConditions) {
      y += 45;
      doc.fillColor('#242424').font('Helvetica-Bold').fontSize(9.5).text('TERMS & CONDITIONS', 45, y);
      doc.font('Helvetica').fontSize(8.5).fillColor('#555555').text(invoice.termsAndConditions, 45, y + 14, { width: 505 });
    }

    doc.end();
  });
};
