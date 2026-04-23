export function QuickActionsWidget() {
  const actions = [
    { name: "Participants", color: "bg-blue-50 text-blue-700" },
    { name: "Rostering", color: "bg-teal-50 text-teal-700" },
    { name: "Timesheets", color: "bg-orange-50 text-orange-700" },
    { name: "Invoices", color: "bg-purple-50 text-purple-700" },
    { name: "Budgets", color: "bg-emerald-50 text-emerald-700" },
    { name: "Approvals", color: "bg-amber-50 text-amber-700" },
    { name: "Documents", color: "bg-indigo-50 text-indigo-700" },
    { name: "Reports", color: "bg-rose-50 text-rose-700" },
  ];

  return (
    <div className="bg-slate-50/80 p-6 rounded-2xl border-2 border-slate-900 mb-6">
      <div className="flex flex-wrap gap-3">
        {actions.map((action) => (
          <button
            key={action.name}
            className={`px-4 py-2 rounded-lg text-sm font-bold ${action.color} hover:opacity-80 transition border-2 border-slate-900`}
          >
            {action.name}
          </button>
        ))}
      </div>
    </div>
  );
}
