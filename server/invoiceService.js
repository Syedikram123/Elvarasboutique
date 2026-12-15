import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import nodemailer from 'nodemailer';
import { config } from './config.js';

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

export async function generateInvoicePdf(order) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([612, 792]);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);

  const drawText = (text, x, y, size = 10, font = regular, color = rgb(0.12, 0.12, 0.11)) => {
    page.drawText(String(text), { x, y, size, font, color });
  };

  drawText("Elvara's Boutique", 48, 738, 24, bold);
  drawText('TAX INVOICE', 48, 710, 14, bold);
  drawText(order.confirmation?.invoice?.invoiceNumber || `INV-${order.orderNumber}`, 48, 690, 12, bold);
  drawText(`Order: ${order.orderNumber}`, 48, 670);
  drawText(`Issued: ${new Date(order.createdAt).toLocaleString()}`, 48, 654);

  drawText('BILL TO', 48, 618, 10, bold);
  drawText(order.customerName || 'Customer', 48, 600);
  drawText(order.customerEmail || '', 48, 584);
  drawText(order.deliveryDetails?.address || '', 48, 568);
  drawText(`${order.deliveryDetails?.city || ''} ${order.deliveryDetails?.postalCode || ''}`.trim(), 48, 552);

  drawText('Item', 48, 508, 10, bold);
  drawText('Qty', 420, 508, 10, bold);
  drawText('Amount', 500, 508, 10, bold);
  page.drawLine({ start: { x: 48, y: 496 }, end: { x: 564, y: 496 }, thickness: 1, color: rgb(0.75, 0.72, 0.68) });

  let y = 476;
  for (const item of order.items || []) {
    const name = `${item.name}${item.size ? ` — ${item.size}` : ''}`;
    drawText(name.length > 52 ? `${name.slice(0, 49)}...` : name, 48, y, 9);
    drawText(String(item.quantity), 420, y, 9);
    drawText(money(Number(item.price || 0) * Number(item.quantity || 0)), 500, y, 9);
    y -= 24;
  }

  page.drawLine({ start: { x: 48, y: y - 8 }, end: { x: 564, y: y - 8 }, thickness: 1, color: rgb(0.75, 0.72, 0.68) });
  y -= 32;
  drawText('Subtotal', 420, y);
  drawText(money(order.subtotal), 500, y);
  y -= 22;
  drawText('Shipping', 420, y);
  drawText(money(order.shippingFee), 500, y);
  y -= 22;
  drawText('Tax', 420, y);
  drawText(money(order.tax), 500, y);
  y -= 30;
  drawText('TOTAL', 420, y, 12, bold);
  drawText(money(order.total), 500, y, 12, bold);

  y -= 70;
  drawText(`Payment: ${order.paymentMethod}`, 48, y);
  y -= 18;
  drawText(`Status: ${order.paymentStatus}`, 48, y);
  y -= 45;
  drawText('Thank you for shopping with Elvara Boutique.', 48, y, 11, bold);

  return pdf.save();
}

export async function sendInvoiceEmail(order) {
  const recipient = order.customerEmail || order.deliveryDetails?.email;
  if (!recipient) {
    return { sent: false, reason: 'No recipient email address.' };
  }

  const pdfBytes = await generateInvoicePdf(order);
  const invoiceNumber = order.confirmation?.invoice?.invoiceNumber || `INV-${order.orderNumber}`;

  if (!config.smtpHost || !config.smtpUser || !config.smtpPass) {
    return {
      sent: false,
      simulated: true,
      to: recipient,
      subject: `Your Elvara Boutique invoice ${invoiceNumber}`,
      reason: 'SMTP is not configured.',
      attachmentName: `elvara_invoice_${order.orderNumber}.pdf`,
      pdfBytes,
    };
  }

  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure,
    auth: {
      user: config.smtpUser,
      pass: config.smtpPass,
    },
  });

  await transporter.sendMail({
    from: config.smtpFrom,
    to: recipient,
    subject: `Your Elvara Boutique invoice ${invoiceNumber}`,
    text: `Thank you for your order ${order.orderNumber}. Your invoice ${invoiceNumber} is attached.`,
    attachments: [{
      filename: `elvara_invoice_${order.orderNumber}.pdf`,
      content: Buffer.from(pdfBytes),
      contentType: 'application/pdf',
    }],
  });

  return { sent: true, to: recipient, invoiceNumber, attachmentName: `elvara_invoice_${order.orderNumber}.pdf` };
}
