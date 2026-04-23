export function WelcomeWidget() {
  return (
    <div className="flex items-center justify-between p-8">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 bg-cyan-50 px-3 py-1 rounded-full">
            NDIS FlowOS
          </span>
        </div>
        <h1 className="text-3xl font-bold text-slate-950 mb-2">Welcome back.</h1>
        <p className="text-slate-500 text-base">Here's your NDIS operations overview for today.</p>
      </div>
      <div className="w-14 h-14 bg-cyan-100 rounded-xl flex items-center justify-center text-cyan-700 font-bold text-xl">
        N
      </div>
    </div>
  );
}
