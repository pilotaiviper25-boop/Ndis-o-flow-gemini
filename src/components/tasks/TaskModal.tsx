import React, { useState } from 'react';
import { Task } from './TaskCard';
import { X, Calendar, User, CheckCircle2, AlertCircle, Send } from 'lucide-react';

interface TaskModalProps {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({ task, isOpen, onClose, onEdit, onDelete }) => {
  const [comments, setComments] = useState<{ text: string; timestamp: Date }[]>([]);
  const [newComment, setNewComment] = useState('');
  const MAX_CHARS = 280;

  if (!isOpen) return null;

  const addComment = () => {
    if (newComment.trim()) {
      setComments([...comments, { text: newComment, timestamp: new Date() }]);
      setNewComment('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] w-full max-w-lg p-8 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-900">
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{task.title}</h2>
        
        <div className="space-y-4 mb-8">
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <User className="text-slate-500" />
            <span className="font-medium text-gray-700 capitalize">Role: {task.assigneeRole.replace('_', ' ')}</span>
          </div>
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <Calendar className="text-slate-500" />
            <span className="font-medium text-gray-700">Due Date: {task.dueDate}</span>
          </div>
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
            {task.status === 'Completed' ? <CheckCircle2 className="text-green-500" /> : <AlertCircle className="text-amber-500" />}
            <span className="font-medium text-gray-700">Status: {task.status}</span>
          </div>
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <AlertCircle className="text-slate-500" />
            <span className="font-medium text-gray-700">Priority: {task.priority}</span>
          </div>
          <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <Calendar className="text-slate-500" />
            <div className="flex flex-col">
              <span className="text-xs text-slate-500">Reminder:</span>
              <input 
                type="datetime-local" 
                value={task.reminderDate || ''} 
                onChange={(e) => onEdit({...task, reminderDate: e.target.value})}
                className="bg-transparent font-medium text-gray-700"
              />
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="mb-8 border-t pt-6">
          <h3 className="font-bold text-gray-900 mb-4">Comments</h3>
          <div className="space-y-3 mb-4 max-h-40 overflow-y-auto">
            {comments.map((comment, i) => (
              <div key={i} className="bg-slate-50 p-3 rounded-lg text-sm">
                <p className="text-gray-800">{comment.text}</p>
                <span className="text-xs text-slate-400">{comment.timestamp.toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value.slice(0, MAX_CHARS))}
              placeholder="Add a comment..."
              className="w-full p-3 border rounded-lg text-sm"
              rows={2}
            />
            <div className="flex justify-between items-center text-xs text-slate-500">
              <span>{newComment.length}/{MAX_CHARS}</span>
              <button 
                onClick={addComment}
                className="flex items-center gap-1 bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800"
              >
                <Send size={14} /> Post
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => onEdit(task)}
            className="flex-1 bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition"
          >
            Edit Task
          </button>
          <button 
            onClick={() => { onDelete(task.id); onClose(); }}
            className="flex-1 bg-red-50 text-red-600 py-3 rounded-lg font-bold hover:bg-red-100 transition border-2 border-red-200"
          >
            Delete Task
          </button>
        </div>
      </div>
    </div>
  );
};
