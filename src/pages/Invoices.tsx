import React, { useState, useEffect } from 'react';
import { InvoiceHeader } from '../components/invoices/InvoiceHeader';
import { InvoiceFilters } from '../components/invoices/InvoiceFilters';
import { InvoiceTable, Invoice } from '../components/invoices/InvoiceTable';
import { CreateInvoiceForm } from '../components/invoices/CreateInvoiceForm';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Plus, Download, Loader2, Sparkles } from 'lucide-react';
import { dbService } from '../services/db';
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export function Invoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('invoices', (data) => {
      setInvoices(data as Invoice[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredInvoices = invoices.filter(invoice => 
    invoice.participant.toLowerCase().includes(searchQuery.toLowerCase()) ||
    invoice.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveInvoice = async (newInvoiceData: any) => {
    const totalAmount = newInvoiceData.lineItems.reduce((sum: number, item: any) => sum + item.total, 0);
    const newInvoice = {
      id: `INV-${Math.floor(Math.random() * 10000)}`,
      participant: newInvoiceData.participant,
      ndis: 'Pending',
      date: new Date().toISOString().split('T')[0],
      claim: 'NDIA',
      category: 'General',
      status: 'Draft',
      amount: `$${totalAmount.toLocaleString()}`,
      lineItems: newInvoiceData.lineItems.map((item: any) => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: `$${item.unitPrice}`,
        total: `$${item.total}`
      }))
    };
    
    await dbService.add('invoices', newInvoice);
    setIsDialogOpen(false);
  };

  const generateFromTimesheets = async () => {
    setIsGenerating(true);
    try {
      // Fetch completed timesheets
      const timesheets = await dbService.getAll('timesheets');
      const pendingTimesheets = timesheets.filter((t: any) => t.status === 'Approved' && !t.invoiced);

      if (pendingTimesheets.length === 0) {
        alert("No approved, uninvoiced timesheets found to generate invoices.");
        setIsGenerating(false);
        return;
      }

      // Group timesheets by participant id/name
      // For semantic simulation, we use AI to summarize them into formatted invoices
      const combinedData = pendingTimesheets.map((t: any) => `Worker: ${t.workerName || 'Unknown'}, Participant: ${t.participantName || 'Unknown Participant'}, Hours: ${t.hours}, Rate: $${t.rate || 65}, Total: ${t.total}, Date: ${t.date}`).join("\n");

      const prompt = `You are an automated invoice billing generator. Analyze these approved timesheets and output a JSON array of grouped invoices per participant. Consolidate their respective line items.

Timesheets Data:
${combinedData}

Output JSON format strictly:
[
  {
    "participant": "Name of Participant",
    "lineItems": [
      {
        "description": "Support work provided on [date]",
        "quantity": h,
        "unitPrice": 65,
        "total": r
      }
    ]
  }
]`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const generatedData = JSON.parse(response.text || '[]');

      // Emulate saving to DB and marking timesheets as invoiced
      for (const inv of generatedData) {
        await handleSaveInvoice({
          participant: inv.participant,
          lineItems: inv.lineItems
        });
      }

      // Mark as invoiced
      for (const t of pendingTimesheets) {
        await dbService.update('timesheets', (t as any).id, { invoiced: true });
      }

      alert(`Successfully generated ${generatedData.length} draft invoices from completed timesheets!`);
    } catch (error) {
      console.error("Auto generation failed", error);
      alert("Auto generation failed, ensure timesheets are available.");
    } finally {
      setIsGenerating(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['Invoice Number', 'Participant', 'NDIS ID', 'Date', 'Claim', 'Category', 'Status', 'Amount'];
    const csvContent = [
      headers.join(','),
      ...invoices.map(inv => [inv.id, inv.participant, inv.ndis, inv.date, inv.claim, inv.category, inv.status, inv.amount].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'invoices.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto bg-slate-50 min-h-screen">
      <InvoiceHeader>
        <Button variant="secondary" onClick={generateFromTimesheets} disabled={isGenerating} className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
          {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
          <span className="hidden sm:inline">Auto-Generate from Timesheets</span>
        </Button>
        <Button variant="outline" className="bg-white" onClick={exportToCSV}>
          <Download className="w-4 h-4 sm:mr-2" /> 
          <span className="hidden sm:inline">Export CSV</span>
        </Button>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger render={
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
              <Plus className="w-4 h-4 sm:mr-2" /> 
              <span className="hidden sm:inline">Create Invoice</span>
            </Button>
          } />
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Create New Invoice</DialogTitle>
            </DialogHeader>
            <CreateInvoiceForm onSave={handleSaveInvoice} />
          </DialogContent>
        </Dialog>
      </InvoiceHeader>

      <InvoiceFilters searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      {loading ? (
        <div className="flex flex-col justify-center items-center p-20 gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          <p className="text-slate-500 font-medium text-sm">Loading invoices...</p>
        </div>
      ) : (
        <InvoiceTable invoices={filteredInvoices} />
      )}
    </div>
  );
}
