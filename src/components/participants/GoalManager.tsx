import React, { useState } from 'react';
import { Plus, Edit2, Trash2, CheckCircle, Clock, PauseCircle, Sparkles, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export type Comment = {
  id: string;
  text: string;
  timestamp: string;
};

export type Goal = {
  id: string;
  title: string;
  description: string;
  status: 'In Progress' | 'Achieved' | 'On Hold';
  comments: Comment[];
};

interface GoalManagerProps {
  participantContext?: string;
}

export const GoalManager: React.FC<GoalManagerProps> = ({ participantContext }) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [newGoal, setNewGoal] = useState<Omit<Goal, 'id' | 'comments'>>({ title: '', description: '', status: 'In Progress' });
  const [aiInput, setAiInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [nextSteps, setNextSteps] = useState<string[]>([]);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const addOrUpdateGoal = () => {
    if (!newGoal.title) return;
    setGoals([...goals, { ...newGoal, id: Date.now().toString(), comments: [] }]);
    setNewGoal({ title: '', description: '', status: 'In Progress' });
    setIsAdding(false);
    setNextSteps([]); // Reset next steps
  };

  const generateNextSteps = async (goal: Omit<Goal, 'id' | 'comments'>) => {
    setIsGenerating(true);
    try {
      const contextStr = participantContext ? `\nParticipant Context: ${participantContext}` : '';
      const prompt = `Given the goal "${goal.title}" with description "${goal.description}", suggest 3 concrete, actionable next steps for the participant. Return as a JSON array of strings.${contextStr}`;
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      setNextSteps(JSON.parse(response.text || '[]'));
    } catch (error) {
      console.error('Next steps generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const startEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setNewGoal({ title: goal.title, description: goal.description, status: goal.status });
    setIsAdding(true);
  };

  const addComment = (goalId: string) => {
    const text = commentInputs[goalId];
    if (!text) return;
    setGoals(goals.map(g => g.id === goalId ? {
      ...g,
      comments: [...g.comments, { id: Date.now().toString(), text, timestamp: new Date().toLocaleString() }]
    } : g));
    setCommentInputs({ ...commentInputs, [goalId]: '' });
  };

  const handleGenerateGoal = async () => {
    if (!aiInput) return;
    setIsGenerating(true);
    try {
      const contextStr = participantContext ? `\nParticipant Context: ${participantContext}` : '';
      const prompt = `Refine the following goal into a SMART goal (Specific, Measurable, Achievable, Relevant, Time-bound). Return ONLY a JSON object with fields: title, description, status (one of 'In Progress', 'Achieved', 'On Hold'). Goal input: ${aiInput}${contextStr}`;
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      const suggestedGoal = JSON.parse(response.text || '{}');
      if (suggestedGoal.title) {
        setNewGoal({
          title: suggestedGoal.title,
          description: suggestedGoal.description || '',
          status: suggestedGoal.status || 'In Progress'
        });
        setAiInput('');
      }
    } catch (error) {
      console.error('AI goal generation failed:', error);
      alert('Failed to generate SMART goal.');
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleComplete = (goalId: string) => {
    setGoals(goals.map(g => g.id === goalId ? {
      ...g,
      status: g.status === 'Achieved' ? 'In Progress' : 'Achieved'
    } : g));
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter(g => g.id !== id));
  };

  const getStatusStyles = (status: Goal['status']) => {
    switch (status) {
      case 'In Progress': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Achieved': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'On Hold': return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusIcon = (status: Goal['status']) => {
    switch (status) {
      case 'In Progress': return <Clock className="w-3 h-3" />;
      case 'Achieved': return <CheckCircle className="w-3 h-3" />;
      case 'On Hold': return <PauseCircle className="w-3 h-3" />;
    }
  };

  return (
    <div className="card-3d p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-900">Participant Goals</h2>
        <button 
          onClick={() => { setIsAdding(true); setEditingGoal(null); setNewGoal({ title: '', description: '', status: 'In Progress' }); }} 
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-bold hover:bg-slate-800 transition shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]"
        >
          <Plus className="w-4 h-4" /> Add Goal
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-5 rounded-xl border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] space-y-4">
          <h3 className="font-bold text-lg">{editingGoal ? 'Edit Goal' : 'Add New Goal'}</h3>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2">
            <h4 className="font-bold text-sm text-slate-700 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" /> AI Goal Assistant
            </h4>
            <div className="flex gap-2">
              <input 
                placeholder="Describe your goal..." 
                className="flex-grow p-2 rounded border border-slate-300 outline-none"
                value={aiInput}
                onChange={e => setAiInput(e.target.value)}
              />
              <button 
                onClick={handleGenerateGoal}
                disabled={isGenerating}
                className="bg-indigo-600 text-white px-4 py-2 rounded font-bold hover:bg-indigo-700 transition flex items-center gap-2"
              >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Suggest
              </button>
            </div>
          </div>
          <input 
            placeholder="Goal Title" 
            className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none"
            value={newGoal.title}
            onChange={e => setNewGoal({...newGoal, title: e.target.value})}
          />
          <textarea 
            placeholder="Description" 
            className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none"
            value={newGoal.description}
            onChange={e => setNewGoal({...newGoal, description: e.target.value})}
          />
          <select 
            className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none"
            value={newGoal.status}
            onChange={e => setNewGoal({...newGoal, status: e.target.value as Goal['status']})}
          >
            <option value="In Progress">In Progress</option>
            <option value="Achieved">Achieved</option>
            <option value="On Hold">On Hold</option>
          </select>
          <div className="flex gap-3">
            <button onClick={addOrUpdateGoal} className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-emerald-700 transition">{editingGoal ? 'Update Goal' : 'Save Goal'}</button>
            <button onClick={() => { setIsAdding(false); setEditingGoal(null); }} className="bg-slate-200 px-6 py-2 rounded-lg font-bold hover:bg-slate-300 transition">Cancel</button>
            <button onClick={() => generateNextSteps(newGoal)} className="bg-indigo-100 text-indigo-700 px-6 py-2 rounded-lg font-bold hover:bg-indigo-200 transition flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Generate Next Steps
            </button>
          </div>
          {nextSteps.length > 0 && (
            <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 space-y-2">
              <h4 className="font-bold text-sm text-indigo-900">Suggested Next Steps:</h4>
              <ul className="list-disc list-inside text-sm text-indigo-800 space-y-1">
                {nextSteps.map((step, i) => <li key={i}>{step}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        {goals.length === 0 && (
          <p className="text-center text-slate-500 py-8 border-2 border-dashed border-slate-200 rounded-xl">No goals added yet.</p>
        )}
        {goals.map(goal => (
          <div key={goal.id} className={`bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col gap-4 ${goal.status === 'Achieved' ? 'opacity-75' : ''}`}>
            <div className="flex justify-between items-start gap-4">
              <div className="space-y-1">
                <h3 className={`font-bold text-slate-900 text-lg ${goal.status === 'Achieved' ? 'line-through text-slate-500' : ''}`}>{goal.title}</h3>
                <p className="text-sm text-slate-600">{goal.description}</p>
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusStyles(goal.status)}`}>
                  {getStatusIcon(goal.status)} {goal.status}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => toggleComplete(goal.id)} className={`p-2 rounded-full transition ${goal.status === 'Achieved' ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'}`}>
                  <CheckCircle className="w-4 h-4" />
                </button>
                <button onClick={() => startEdit(goal)} className="text-slate-400 hover:text-slate-900 transition p-2 rounded-full hover:bg-slate-100">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => deleteGoal(goal.id)} className="text-slate-400 hover:text-red-600 transition p-2 rounded-full hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="font-bold text-sm text-slate-900">Comments</h4>
              {goal.comments.map(comment => (
                <div key={comment.id} className="bg-slate-50 p-3 rounded-lg text-sm">
                  <p className="text-slate-800">{comment.text}</p>
                  <p className="text-xs text-slate-400 mt-1">{comment.timestamp}</p>
                </div>
              ))}
              <div className="flex gap-2">
                <input 
                  placeholder="Add a comment..." 
                  className="flex-grow p-2 text-sm rounded border border-slate-300 outline-none"
                  value={commentInputs[goal.id] || ''}
                  onChange={e => setCommentInputs({...commentInputs, [goal.id]: e.target.value})}
                />
                <button 
                  onClick={() => addComment(goal.id)}
                  className="bg-slate-900 text-white px-3 py-1 rounded text-sm font-bold hover:bg-slate-800 transition"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
