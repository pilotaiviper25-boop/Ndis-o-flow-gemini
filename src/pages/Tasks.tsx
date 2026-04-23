import { useState, useEffect } from 'react';
import { TaskCard, Task } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { prioritizeTasks } from '../services/taskService';
import { Sparkles, Loader2, Plus } from 'lucide-react';
import { dbService } from '../services/db';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Button } from '../components/ui/button';

export function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState({ 
    title: '', 
    assigneeRole: 'support_worker' as Task['assigneeRole'], 
    dueDate: '', 
    priority: 'Medium' as Task['priority'] 
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'default'>('default');
  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [isPrioritized, setIsPrioritized] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = dbService.subscribeToCollection('tasks', (data) => {
      setTasks(data as Task[]);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredAndSortedTasks = tasks
    .filter(task => 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.dueDate.includes(searchQuery)
    )
    .sort((a, b) => {
      if (sortBy === 'dueDate') {
        const dateA = new Date(a.dueDate).getTime();
        const dateB = new Date(b.dueDate).getTime();
        return dateA - dateB;
      }
      if (sortBy === 'priority') {
        const weight = { High: 0, Medium: 1, Low: 2 };
        return weight[a.priority] - weight[b.priority];
      }
      return 0; // Default order
    });

  useEffect(() => {
    const handleOpenModal = (e: any) => setSelectedTask(e.detail);
    window.addEventListener('openTaskModal', handleOpenModal);
    return () => window.removeEventListener('openTaskModal', handleOpenModal);
  }, []);

  const addTask = async () => {
    if (newTask.title && newTask.dueDate) {
      await dbService.add('tasks', { 
        ...newTask, 
        status: 'Pending' 
      });
      setNewTask({ 
        title: '', 
        assigneeRole: 'support_worker', 
        dueDate: '', 
        priority: 'Medium' 
      });
      setIsDialogOpen(false);
    }
  };

  const deleteTask = async (id: string) => {
    await dbService.remove('tasks', id);
  };

  const handlePrioritize = async () => {
    setIsPrioritizing(true);
    try {
      const prioritized = await prioritizeTasks(tasks);
      // In a real app, you might want to save the new order to the DB
      setTasks(prioritized);
      setIsPrioritized(true);
    } catch (error) {
      console.error('Prioritization failed:', error);
    } finally {
      setIsPrioritizing(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Task Management</h1>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sort:</label>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="p-3 rounded-lg border-2 border-slate-900 bg-white font-bold text-xs"
            >
              <option value="default">Default</option>
              <option value="dueDate">Due Date (Soonest)</option>
              <option value="priority">Priority (Highest)</option>
            </select>
          </div>
          <input 
            placeholder="Search tasks..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="p-3 rounded-lg border-2 border-slate-900 bg-slate-50 text-slate-900 focus:bg-white transition-colors font-medium"
          />
          <button 
            onClick={handlePrioritize}
            disabled={isPrioritizing}
            className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-slate-800 transition border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] disabled:opacity-50"
          >
            <Sparkles className="w-5 h-5" />
            {isPrioritizing ? 'Prioritizing...' : 'AI Prioritize'}
          </button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={<button className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]" />}>
                <Plus className="w-5 h-5" />
                Add Task
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Task</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Task Title</label>
                  <input 
                    placeholder="Enter task title..." 
                    value={newTask.title} 
                    onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                    className="w-full p-4 rounded-lg border-2 border-slate-900 bg-white font-medium focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Assignee Role</label>
                  <select 
                    value={newTask.assigneeRole} 
                    onChange={(e) => setNewTask({...newTask, assigneeRole: e.target.value as any})}
                    className="w-full p-4 rounded-lg border-2 border-slate-900 bg-white font-medium focus:ring-2 focus:ring-indigo-500 transition-all"
                  >
                    <option value="admin">Admin</option>
                    <option value="coordinator">Coordinator</option>
                    <option value="provider">Provider</option>
                    <option value="participant">Participant</option>
                    <option value="support_worker">Support Worker</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Priority</label>
                    <select 
                      value={newTask.priority} 
                      onChange={(e) => setNewTask({...newTask, priority: e.target.value as any})}
                      className="w-full p-4 rounded-lg border-2 border-slate-900 bg-white font-medium focus:ring-2 focus:ring-indigo-500 transition-all"
                    >
                      <option>High</option>
                      <option>Medium</option>
                      <option>Low</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Due Date</label>
                    <input 
                      type="date" 
                      value={newTask.dueDate} 
                      onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                      className="w-full p-4 rounded-lg border-2 border-slate-900 bg-white font-medium focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                </div>

                <button 
                  onClick={addTask} 
                  className="w-full mt-4 bg-indigo-600 text-white py-4 rounded-lg font-bold hover:bg-indigo-700 transition border-2 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  Create Task
                </button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="space-y-6">
        {isPrioritized && (
          <div className="flex items-center gap-2 text-blue-600 font-bold bg-blue-50 p-4 rounded-lg border border-blue-200">
            <Sparkles className="w-5 h-5" />
            Prioritized by AI based on due date, role, and participant outcomes.
          </div>
        )}
        {loading ? (
          <div className="flex justify-center items-center p-12">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
          </div>
        ) : filteredAndSortedTasks.length === 0 ? (
          <div className="text-center p-12 text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
            No tasks found.
          </div>
        ) : (
          filteredAndSortedTasks.map(task => (
            <TaskCard key={task.id} task={task} onDelete={deleteTask} />
          ))
        )}
      </div>

      {selectedTask && (
        <TaskModal 
          task={selectedTask} 
          isOpen={!!selectedTask} 
          onClose={() => setSelectedTask(null)}
          onEdit={(task) => console.log('Edit', task)}
          onDelete={deleteTask}
        />
      )}
    </div>
  );
}
