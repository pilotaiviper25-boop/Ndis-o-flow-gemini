import { useState } from 'react';
import { DocumentVersion } from '../../services/documentService';
import { ArrowUpDown } from 'lucide-react';

export function DocumentHistory({ versions, onRevert }: { versions: DocumentVersion[], onRevert: (id: string) => void }) {
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const sortedVersions = [...versions].sort((a, b) => {
    return sortOrder === 'desc' 
      ? b.version_number - a.version_number 
      : a.version_number - b.version_number;
  });

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm mt-4">
      <h3 className="text-lg font-bold text-slate-900 mb-4">Version History</h3>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500 text-sm">
            <th className="p-2 cursor-pointer flex items-center gap-1" onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}>
              Version <ArrowUpDown className="w-4 h-4" />
            </th>
            <th className="p-2">Created At</th>
            <th className="p-2">Uploader</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedVersions.map((v) => (
            <tr key={v.id} className="border-b border-slate-100 text-slate-700 hover:bg-slate-50">
              <td className="p-2 font-medium">v{v.version_number}</td>
              <td className="p-2 text-sm">{new Date(v.created_at).toLocaleString()}</td>
              <td className="p-2 text-sm">{v.uploader_name}</td>
              <td className="p-2">
                <button 
                  onClick={() => onRevert(v.id)}
                  className="text-cyan-600 hover:text-cyan-800 text-sm font-semibold"
                >
                  Revert
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
