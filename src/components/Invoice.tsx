import React from 'react';
import { X, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';

interface InvoiceProps {
  order: any;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceProps> = ({ order, onClose }) => {
  // Safe calculation helpers
  const subtotal = order.subtotal || order.items?.reduce((acc: number, item: any) => acc + (item.watch?.price || item.price || 0) * (item.quantity || 1), 0) || 0;
  // Let's assume the subtotal already includes tax for simplicity, but we need to break it down. 
  // Let's say items have 18% GST (9% CGST, 9% SGST). 
  // Taxable Value = Subtotal / 1.18
  const taxableValue = subtotal / 1.18;
  const taxAmount = subtotal - taxableValue;
  const cgst = taxAmount / 2;
  const sgst = taxAmount / 2;
  const delivery = order.deliveryCost || 0;
  const total = subtotal + delivery;

  const formatCurrency = (val: number) => {
    return `₹${val.toFixed(2)}`;
  };

  const downloadPDF = async () => {
    try {
      const input = document.getElementById('invoice-content');
      if (!input) throw new Error('Invoice content not found');

      // Ensure all fonts are loaded before capturing
      if (document.fonts) {
        await document.fonts.ready;
      }

      // Add a small delay to ensure transitions/layouts are settled
      await new Promise(resolve => setTimeout(resolve, 500));

      // Use a higher pixel ratio for better quality
      const imgData = await toPng(input, { 
        quality: 1, 
        pixelRatio: 3, // Balanced for high resolution and reliability
        backgroundColor: '#ffffff',
        cacheBust: true,
        // Safety filter to ignore inaccessible stylesheets (CORS)
        filter: (node) => {
          if (node.tagName === 'LINK' && (node as HTMLLinkElement).rel === 'stylesheet') {
            try {
              // Test access to cssRules
              const sheet = (node as HTMLLinkElement).sheet;
              if (sheet) {
                const rules = sheet.cssRules;
                return true;
              }
            } catch (e) {
              console.warn("Skipping inaccessible stylesheet during PDF export:", (node as HTMLLinkElement).href);
              return false;
            }
          }
          return true;
        },
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
          width: '900px',
        },
        width: 900,
        height: input.scrollHeight
      });
      
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const imgWidth = 210; // A4 width in mm
      const imgHeight = (input.scrollHeight * imgWidth) / 900;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight, undefined, 'FAST');
      const customerName = (order.customerName || 'Customer').replace(/\s+/g, '_');
      const orderId = order.id || order.orderId || 'ORD';
      pdf.save(`Invoice_${customerName}_${orderId}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again or use the Print button.");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-start justify-center overflow-y-auto p-4 sm:p-8 no-print">
      <div className="bg-white rounded-lg w-full max-w-[900px] shadow-2xl relative my-auto animate-in fade-in zoom-in duration-300 font-sans text-sm pb-8">
        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors z-10 no-print"
        >
          <X className="w-5 h-5 text-slate-500" />
        </button>

        {/* Invoice Printable Area Wrapper for Mobile Scroll */}
        <div className="w-full overflow-x-auto custom-scrollbar bg-slate-50 rounded-t-lg">
          <div className="p-8 sm:p-10 bg-white mx-auto min-w-[800px] max-w-[900px] text-slate-800 shadow-sm" id="invoice-content">
            
            {/* Header Section */}
            <div className="flex flex-row justify-between items-start mb-6 border-b border-slate-300 pb-4">
            <div className="flex flex-row items-center gap-3">
               <div className="w-12 h-12 bg-slate-900 text-white flex items-center justify-center font-bold text-2xl rounded shrink-0">C</div>
               <div className="shrink-0">
                  <h1 className="text-xl font-bold text-slate-900 tracking-tight">CHRONOS STORE</h1>
                  <p className="text-xs text-slate-500">The Luxury Watch Platform</p>
               </div>
            </div>
            <div className="text-right shrink-0">
              <h2 className="text-2xl font-bold text-slate-900 uppercase">Tax Invoice</h2>
            </div>
          </div>

          <div className="flex flex-row justify-between text-xs mb-8">
             <div className="shrink-0">
                <p><span className="font-semibold">Invoice No:</span> INV-{Math.floor(100000 + Math.random() * 900000)}</p>
                <p><span className="font-semibold">Invoice Date:</span> {new Date().toLocaleDateString('en-IN')}</p>
             </div>
             <div className="text-right shrink-0">
                <p><span className="font-semibold">Order ID:</span> {order.id || order.orderId || `ORD${Math.floor(10000 + Math.random()*90000)}`}</p>
                <p><span className="font-semibold">Order Date:</span> {new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN')}</p>
                <p className="text-emerald-600 font-bold"><span className="font-semibold text-slate-500">Delivery By:</span> {order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString('en-IN') : 'Within 3-5 Days'}</p>
             </div>
          </div>

          {/* Seller & Buyer Details */}
          <div className="flex flex-row gap-8 mb-8 text-sm border border-slate-300 p-6">
            <div className="flex-1 border-r border-slate-300 pr-6">
              <h3 className="font-bold uppercase mb-2 text-slate-500 border-b border-slate-200 pb-1 text-xs">Sold By:</h3>
              <p className="font-extrabold text-sm text-slate-900">Chronos Retail Pvt. Ltd.</p>
              <div className="text-slate-600 space-y-0.5 mt-1">
                <p>Unit 4B, Luxury Tech Park,</p>
                <p>Andheri East, Mumbai, MH 400069</p>
                <p className="mt-2 text-xs"><span className="font-bold text-slate-700">GSTIN:</span> 27AABCC1234D1Z5</p>
                <p className="text-xs"><span className="font-bold text-slate-700">PAN:</span> AABCC1234D</p>
              </div>
            </div>
            <div className="flex-1 pl-2">
              <h3 className="font-bold uppercase mb-2 text-slate-500 border-b border-slate-200 pb-1 text-xs">Billing & Shipping Address:</h3>
              <p className="font-extrabold text-base text-slate-900 mb-1">{order.customerName || 'Valued Customer'}</p>
              <p className="whitespace-pre-wrap text-slate-600 leading-relaxed font-medium">{order.address || order.customerAddress || 'Delivery Address Not Provided'}</p>
              <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-1">
                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">Contact Number</span>
                <p className="text-xl font-black text-slate-900 break-all leading-tight">
                  {(order.phone || order.phoneNumber || order.customerPhone || '').trim() || '+91 - XXXXXXXXXX'}
                </p>
                {order.email && <p className="text-xs font-bold text-slate-400 mt-1">{order.email}</p>}
                
                <div className="mt-4 bg-slate-50 p-3 rounded-lg border border-slate-200 break-inside-avoid">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Payment Details</p>
                  <p className="font-bold text-sm text-slate-900">{order.paymentMethod || 'Credit/Debit Card'}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Status: <span className="font-bold">{order.paymentStatus || 'Completed'}</span></p>
                  {order.paymentId && <p className="text-[9px] text-slate-400 mt-1 font-mono">Ref: {order.paymentId}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Product Table */}
          <div className="mb-6">
            <table className="w-full text-xs text-left border-collapse border border-slate-300">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-300 py-2 px-2 text-center w-10">Sr</th>
                  <th className="border border-slate-300 py-2 px-2">Description</th>
                  <th className="border border-slate-300 py-2 px-2 text-center">HSN/SAC</th>
                  <th className="border border-slate-300 py-2 px-2 text-right">Qty</th>
                  <th className="border border-slate-300 py-2 px-2 text-right">Unit Price</th>
                  <th className="border border-slate-300 py-2 px-2 text-right">Taxable Val</th>
                  <th className="border border-slate-300 py-2 px-2 text-center">CGST(9%)</th>
                  <th className="border border-slate-300 py-2 px-2 text-center">SGST(9%)</th>
                  <th className="border border-slate-300 py-2 px-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item: any, index: number) => {
                  const itemTotalWithTax = (item.watch?.price || item.price || 0) * (item.quantity || 1);
                  const itemTaxableValue = itemTotalWithTax / 1.18;
                  const itemCgst = (itemTotalWithTax - itemTaxableValue) / 2;
                  
                  return (
                    <tr key={index}>
                      <td className="border border-slate-300 py-2 px-2 text-center">{index + 1}</td>
                      <td className="border border-slate-300 py-2 px-2 font-medium text-slate-900">
                        {item.watch?.name || item.name}
                        <div className="text-[10px] text-slate-500 font-normal mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">
                          {item.watch?.brand || item.brand || 'Luxury Watch'}
                        </div>
                      </td>
                      <td className="border border-slate-300 py-2 px-2 text-center">9102</td>
                      <td className="border border-slate-300 py-2 px-2 text-right">{item.quantity}</td>
                      <td className="border border-slate-300 py-2 px-2 text-right">{formatCurrency(itemTaxableValue / item.quantity)}</td>
                      <td className="border border-slate-300 py-2 px-2 text-right">{formatCurrency(itemTaxableValue)}</td>
                      <td className="border border-slate-300 py-2 px-2 text-right">{formatCurrency(itemCgst)}</td>
                      <td className="border border-slate-300 py-2 px-2 text-right">{formatCurrency(itemCgst)}</td>
                      <td className="border border-slate-300 py-2 px-2 text-right font-medium">{formatCurrency(itemTotalWithTax)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="flex justify-end mb-8 text-xs">
            <div className="w-[300px] border border-slate-300 border-t-0">
               <div className="flex justify-between py-1.5 px-3 border-t border-slate-300 bg-slate-50">
                 <span>Total Taxable Value</span>
                 <span>{formatCurrency(taxableValue)}</span>
               </div>
               <div className="flex justify-between py-1.5 px-3 border-t border-slate-300 bg-slate-50">
                 <span>Total CGST</span>
                 <span>{formatCurrency(cgst)}</span>
               </div>
               <div className="flex justify-between py-1.5 px-3 border-t border-slate-300 bg-slate-50">
                 <span>Total SGST</span>
                 <span>{formatCurrency(sgst)}</span>
               </div>
               <div className="flex justify-between py-1.5 px-3 border-t border-slate-300 bg-slate-50">
                 <span>Shipping & Handling</span>
                 <span>{delivery === 0 ? 'Free' : formatCurrency(delivery)}</span>
               </div>
               <div className="flex justify-between py-2 px-3 border-t border-slate-300 bg-slate-100 font-bold text-sm text-slate-900 text-lg">
                 <span>Grand Total</span>
                 <span>{formatCurrency(total)}</span>
               </div>
            </div>
          </div>

          {/* Footer & Signature */}
          <div className="flex flex-row justify-between items-end text-xs border-t border-slate-300 pt-4">
             <div className="max-w-md text-slate-500 space-y-1">
                <p className="font-semibold text-slate-700">Important Note:</p>
                <p>1. Please keep this invoice for warranty and return purposes.</p>
                <p>2. Products are covered under standard manufacturer warranty.</p>
                <p>3. To return an item, please initiate request within 15 days of delivery.</p>
             </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <ShieldCheck className="w-3 h-3 text-blue-600" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Authorized Signature</p>
                </div>
                <div className="w-44 h-16 mb-1 border-b border-slate-300 flex items-center justify-center relative bg-slate-50/30 rounded-t-lg">
                  <span className="font-signature text-3xl text-blue-900 select-none rotate-[-4deg] scale-110">
                    Nitesh Kumar
                  </span>
                  <div className="absolute top-0 right-0 p-1 opacity-10">
                    <CheckCircle2 className="w-8 h-8 text-blue-600" />
                  </div>
                </div>
                <p className="font-bold text-slate-800 text-xs">Nitesh Kumar</p>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">Verified Digital Signatory • Chronos Retail</p>
              </div>
          </div>

        </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center gap-4 no-print border-t border-slate-200 pt-6 px-8">
            <button 
              onClick={() => window.print()}
              className="px-6 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-md text-sm font-semibold transition-all shadow-sm"
            >
              Print Invoice
            </button>
            <button 
              onClick={downloadPDF}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-semibold transition-all shadow-sm"
            >
              Download PDF
            </button>
        </div>
      </div>
    </div>
  );
};
