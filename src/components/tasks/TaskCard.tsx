import { Calendar, User, Trash2, Edit2 } from 'lucide-react';
import React from 'react';
import { cn } from '@/lib/utils';

export type Task = {
  id: string;
  title: string;
  assigneeRole: 'admin' | 'coordinator' | 'provider' | 'participant' | 'support_worker';
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  priority: 'High' | 'Medium' | 'Low';
  reminderDate?: string;
  tenantId: string;
};

export interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onDelete }) => {
  const [showConfirm, setShowConfirm] = React.useState(false);

  const priorityColors = {
    High: 'bg-rose-100 text-rose-800 border-rose-300 shadow-[2px_2px_10px_rgba(225,29,72,0.1)]',
    Medium: 'bg-amber-50 text-amber-800 border-amber-200',
    Low: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  };

  const isHighPriority = task.priority === 'High';

  return (
    <div 
      onClick={() => {
        const event = new CustomEvent('openTaskModal', { detail: task });
        window.dispatchEvent(event);
      }}
      className={cn(
        "cursor-pointer bg-white p-6 rounded-2xl border-2 transition-all duration-300 ease-out group relative overflow-hidden",
        isHighPriority 
          ? "border-rose-400 shadow-[4px_4px_0px_0px_rgba(225,29,72,1)] hover:shadow-[8px_8px_0px_0px_rgba(225,29,72,1)] hover:scale-[1.02]" 
          : "border-slate-200 shadow-sm hover:border-slate-900 hover:shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] hover:scale-[1.01]"
      )}
    >
      {isHighPriority && (
        <div className="absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 bg-rose-500/5 rounded-full blur-2xl animate-pulse pointer-events-none" />
      )}
      <div className="flex-1 relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <h3 className={cn("font-bold text-lg", isHighPriority ? "text-rose-950" : "text-slate-950")}>
            {task.title}
          </h3>
          <span className={`text-[10px] uppercase tracking-wider font-extrabold px-3 py-1 rounded-full border ${priorityColors[task.priority]} flex items-center gap-1.5`}>
            <span className={cn(
              "w-1.5 h-1.5 rounded-full",
              task.priority === 'High' ? 'bg-rose-600 animate-pulse' : task.priority === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
            )} />
            {isHighPriority ? 'URGENT' : task.priority}
          </span>
        </div>
        <div className="flex gap-4 text-sm text-slate-600 mt-2">
          <span className="flex items-center gap-1.5 font-medium bg-slate-100 px-3 py-1 rounded-lg capitalize">
            <User size={16} className="text-slate-400" /> {task.assigneeRole.replace('_', ' ')}
          </span>
          <span className="flex items-center gap-1.5 font-medium bg-slate-100 px-3 py-1 rounded-lg">
            <Calendar size={16} className="text-slate-400" /> {task.dueDate}
          </span>
        </div>
      </div>
      <div className="flex gap-2 ml-4">
        <button className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors">
          <Edit2 size={18} />
        </button>
        {showConfirm ? (
          <div className="flex gap-1 items-center">
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(task.id); setShowConfirm(false); }}
              className="px-3 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
            >
              Confirm
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setShowConfirm(false); }}
              className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button 
            onClick={(e) => { e.stopPropagation(); setShowConfirm(true); }} 
            className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
