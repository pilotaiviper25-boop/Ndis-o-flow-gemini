import { Eye, FileText, Phone, Mail } from 'lucide-react';
import { Button } from '../ui/button';

interface Participant {
  id: string;
  name: string;
  email: string;
  phone: string;
  plan_number: string;
  ndisNumber?: string;
  status: 'Active' | 'Inactive' | 'On Hold';
}

interface ParticipantsGridProps {
  participants: Participant[];
  onViewDetails: (participant: Participant) => void;
}

export function ParticipantsGrid({ participants, onViewDetails }: ParticipantsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {participants.map((participant) => (
        <div key={participant.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">{participant.name}</h3>
              <div className="mt-1 flex items-center text-sm text-slate-500 gap-1">
                <FileText className="w-4 h-4" />
                <span>NDIS: {participant.ndisNumber || '430 123 456'}</span>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              participant.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
              participant.status === 'Inactive' ? 'bg-rose-100 text-rose-700' :
              'bg-amber-100 text-amber-700'
            }`}>
              {participant.status}
            </span>
          </div>
          
          <div className="space-y-2 mb-6 flex-1">
            <div className="flex items-center text-sm text-slate-600">
              <Mail className="w-4 h-4 mr-2" />
              {participant.email}
            </div>
            <div className="flex items-center text-sm text-slate-600">
              <Phone className="w-4 h-4 mr-2" />
              {participant.phone}
            </div>
          </div>
          
          <Button onClick={() => onViewDetails(participant)} className="w-full bg-slate-900 hover:bg-slate-800 text-white">
            <Eye className="w-4 h-4 mr-2" />
            View Full Profile
          </Button>
        </div>
      ))}
    </div>
  );
}
