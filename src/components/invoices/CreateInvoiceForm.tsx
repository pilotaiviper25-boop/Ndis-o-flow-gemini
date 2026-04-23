import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { GoogleGenAI } from "@google/genai";
import { Plus, Sparkles, Check } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

interface LineItem {
  supportCode: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export function CreateInvoiceForm({ onSave }: { onSave: (invoice: any) => void }) {
  const [participant, setParticipant] = useState('');
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [suggestions, setSuggestions] = useState<LineItem[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);

  const addLineItem = (item?: LineItem) => {
    setLineItems([...lineItems, item || { supportCode: '', description: '', quantity: 1, unitPrice: 0, total: 0 }]);
  };

  const suggestItems = async () => {
    if (!participant) return;
    setIsSuggesting(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Suggest 3 relevant NDIS support items for participant ${participant} based on their care needs and past support usage. Return ONLY a JSON array of objects with supportCode, description, unitPrice, and quantity.`,
      });
      const text = response.text || '[]';
      const jsonStart = text.indexOf('[');
      const jsonEnd = text.lastIndexOf(']') + 1;
      const jsonStr = text.substring(jsonStart, jsonEnd);
      const suggestedItems: LineItem[] = JSON.parse(jsonStr).map((item: any) => ({
        ...item,
        total: item.quantity * item.unitPrice
      }));
      setSuggestions(suggestedItems);
    } catch (error) {
      console.error('AI suggestion failed', error);
    } finally {
      setIsSuggesting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Select onValueChange={setParticipant}>
        <SelectTrigger>
          <SelectValue placeholder="Select Participant" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="John Doe">John Doe</SelectItem>
          <SelectItem value="Jane Smith">Jane Smith</SelectItem>
        </SelectContent>
      </Select>

      <Button onClick={suggestItems} disabled={isSuggesting || !participant}>
        <Sparkles className="w-4 h-4 mr-2" /> {isSuggesting ? 'Suggesting...' : 'AI Suggest Support Items'}
      </Button>

      {suggestions.length > 0 && (
        <div className="bg-slate-50 p-4 rounded-lg border space-y-2">
          <h3 className="font-semibold text-sm">AI Suggestions:</h3>
          {suggestions.map((item, i) => (
            <div key={i} className="flex justify-between items-center text-sm p-2 bg-white rounded border">
              <span>{item.description} ({item.supportCode}) - ${item.unitPrice}</span>
              <Button size="sm" onClick={() => addLineItem(item)}><Check className="w-4 h-4 mr-1" /> Add</Button>
            </div>
          ))}
        </div>
      )}

      {lineItems.map((item, index) => (
        <div key={index} className="grid grid-cols-4 gap-2">
          <Input placeholder="Support Code" value={item.supportCode} onChange={e => {
            const newItems = [...lineItems];
            newItems[index].supportCode = e.target.value;
            setLineItems(newItems);
          }} />
          <Input placeholder="Description" value={item.description} onChange={e => {
            const newItems = [...lineItems];
            newItems[index].description = e.target.value;
            setLineItems(newItems);
          }} />
          <Input type="number" placeholder="Qty" value={item.quantity} onChange={e => {
            const newItems = [...lineItems];
            newItems[index].quantity = parseFloat(e.target.value);
            newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
            setLineItems(newItems);
          }} />
          <Input type="number" placeholder="Price" value={item.unitPrice} onChange={e => {
            const newItems = [...lineItems];
            newItems[index].unitPrice = parseFloat(e.target.value);
            newItems[index].total = newItems[index].quantity * newItems[index].unitPrice;
            setLineItems(newItems);
          }} />
        </div>
      ))}

      <Button onClick={() => addLineItem()} variant="outline"><Plus className="w-4 h-4 mr-2" /> Add Line Item</Button>
      <Button onClick={() => onSave({ participant, lineItems })}>Save Invoice</Button>
    </div>
  );
}
