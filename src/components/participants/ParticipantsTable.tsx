import { useState, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Eye } from 'lucide-react';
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

interface ParticipantsTableProps {
  participants: Participant[];
  onViewDetails: (participant: Participant) => void;
}

export function ParticipantsTable({ participants, onViewDetails }: ParticipantsTableProps) {
  const [sortConfig, setSortConfig] = useState<{ key: keyof Participant; direction: 'asc' | 'desc' } | null>(null);

  const sortedParticipants = useMemo(() => {
    if (!sortConfig) return participants;
    return [...participants].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      if (sortConfig.key === 'ndisNumber') {
        aValue = aValue || '430 123 456';
        bValue = bValue || '430 123 456';
      }

      const safeA = aValue ?? '';
      const safeB = bValue ?? '';

      if (safeA < safeB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (safeA > safeB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [participants, sortConfig]);

  const requestSort = (key: keyof Participant) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {['name', 'email', 'phone', 'plan_number', 'ndisNumber', 'status'].map((key) => (
              <th
                key={key}
                onClick={() => requestSort(key as keyof Participant)}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              >
                <div className="flex items-center gap-1">
                  {key === 'ndisNumber' ? 'NDIS NUMBER' : key.replace('_', ' ')}
                  {sortConfig?.key === key ? (
                    sortConfig.direction === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                  ) : (
                    <ArrowUpDown size={14} className="opacity-50" />
                  )}
                </div>
              </th>
            ))}
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {sortedParticipants.map((participant) => (
            <tr key={participant.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{participant.name}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{participant.email}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{participant.phone}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{participant.plan_number}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{participant.ndisNumber || '430 123 456'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm">
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                  participant.status === 'Active' ? 'bg-green-100 text-green-700' :
                  participant.status === 'Inactive' ? 'bg-red-100 text-red-700' :
                  'bg-amber-100 text-amber-700'
                }`}>
                  {participant.status}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <Button variant="ghost" size="sm" onClick={() => onViewDetails(participant)}>
                  <Eye size={16} className="mr-2" />
                  View
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
