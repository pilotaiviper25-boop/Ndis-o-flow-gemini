export function AdminChecklistWidget() {
  return (
    <div className="bg-slate-50/80 p-6 rounded-2xl border-2 border-slate-900">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-900">Admin Setup Checklist</h2>
        <span className="text-sm font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded border-2 border-slate-900">6 of 7</span>
      </div>
      <div className="space-y-3">
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border-2 border-slate-900">
          <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center font-bold">✓</div>
          <span className="text-sm font-bold text-gray-700">Complete organisation profile</span>
        </div>
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border-2 border-slate-900">
          <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center font-bold">✓</div>
          <span className="text-sm font-bold text-gray-700">Add your first participant</span>
        </div>
      </div>
    </div>
  );
}
