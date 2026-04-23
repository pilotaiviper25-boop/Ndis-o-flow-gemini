// src/components/invoices/InvoiceTable.tsx
import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { MoreHorizontal, FileText } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';

export interface Invoice {
  id: string;
  participant: string;
  ndis: string;
  date: string;
  claim: string;
  category: string;
  status: string;
  amount: string;
  lineItems: {
    description: string;
    quantity: number;
    unitPrice: string;
    total: string;
  }[];
}

export const InvoiceTable = ({ invoices }: { invoices: Invoice[] }) => {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-w-full overflow-x-auto">
      <div className="min-w-[800px]">
        <Table>
          <TableHeader className="bg-slate-50 border-b border-slate-200">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-bold text-slate-700 py-4 px-6 uppercase text-xs tracking-wider">Invoice Number</TableHead>
              <TableHead className="font-bold text-slate-700 py-4 px-6 uppercase text-xs tracking-wider">Participant</TableHead>
              <TableHead className="font-bold text-slate-700 py-4 px-6 uppercase text-xs tracking-wider">Date</TableHead>
              <TableHead className="font-bold text-slate-700 py-4 px-6 uppercase text-xs tracking-wider">Status</TableHead>
              <TableHead className="font-bold text-slate-700 py-4 px-6 uppercase text-xs tracking-wider text-right">Amount</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500 font-medium">
                  No invoices found matching your criteria.
                </TableCell>
              </TableRow>
            ) : (
              invoices.map((inv) => (
                <TableRow key={inv.id} className="hover:bg-slate-50/80 transition-colors group cursor-pointer border-b border-slate-100 last:border-0" onClick={() => setSelectedInvoice(inv)}>
                  <TableCell className="font-bold text-indigo-600 px-6 py-4 whitespace-nowrap">{inv.id}</TableCell>
                  <TableCell className="text-slate-900 font-medium px-6 py-4 whitespace-nowrap">{inv.participant}</TableCell>
                  <TableCell className="text-slate-500 px-6 py-4 whitespace-nowrap text-sm">{new Date(inv.date).toLocaleDateString()}</TableCell>
                  <TableCell className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
                      inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 
                      inv.status === 'Draft' ? 'bg-slate-100 text-slate-700 border border-slate-200' :
                      'bg-amber-100 text-amber-700 border border-amber-200'
                    }`}>
                      {inv.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-bold text-slate-900 px-6 py-4 whitespace-nowrap">{inv.amount}</TableCell>
                  <TableCell className="text-right px-6 py-4">
                    <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity"><MoreHorizontal className="w-5 h-5 text-slate-400" /></Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
        <DialogContent className="max-w-2xl bg-white p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
          <div className="bg-indigo-600 p-6 text-white flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-xl"><FileText className="w-6 h-6 text-white" /></div>
            <div>
              <DialogTitle className="text-2xl font-bold">Invoice Details</DialogTitle>
              <p className="text-indigo-100 font-medium">{selectedInvoice?.id}</p>
            </div>
          </div>
          
          {selectedInvoice && (
            <div className="p-6 space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Participant</p> 
                  <p className="font-semibold text-slate-900">{selectedInvoice.participant}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">NDIS ID</p> 
                  <p className="font-semibold text-slate-900">{selectedInvoice.ndis}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Date Issued</p> 
                  <p className="font-semibold text-slate-900">{new Date(selectedInvoice.date).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Status</p> 
                  <p className="font-semibold text-slate-900">{selectedInvoice.status}</p>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Line Items</h3>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <Table className="w-full min-w-[500px]">
                    <TableHeader className="bg-slate-50">
                      <TableRow className="hover:bg-slate-50 border-b border-slate-200">
                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider">Description</TableHead>
                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider text-right">Qty</TableHead>
                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider text-right">Unit Price</TableHead>
                        <TableHead className="py-3 px-4 text-xs font-bold text-slate-600 uppercase tracking-wider text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedInvoice.lineItems.map((item, i) => (
                        <TableRow key={i} className="border-b border-slate-100 last:border-0 hover:bg-white">
                          <TableCell className="px-4 py-3 text-sm font-medium text-slate-800">{item.description}</TableCell>
                          <TableCell className="px-4 py-3 text-sm text-slate-600 text-right">{item.quantity}</TableCell>
                          <TableCell className="px-4 py-3 text-sm text-slate-600 text-right">{item.unitPrice}</TableCell>
                          <TableCell className="px-4 py-3 text-sm font-bold text-slate-900 text-right">{item.total}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-slate-50 hover:bg-slate-50">
                        <TableCell colSpan={3} className="px-4 py-4 text-right text-sm font-bold text-slate-600 uppercase tracking-wider">Total Amount</TableCell>
                        <TableCell className="px-4 py-4 text-right text-lg font-black text-indigo-600">{selectedInvoice.amount}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
