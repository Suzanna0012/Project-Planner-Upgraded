import React, { useState, useEffect, useMemo } from 'react';
import { 
  Layout, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Play, 
  Pause, 
  Send, 
  Bot, 
  LayoutDashboard, 
  Settings, 
  Calendar, 
  BarChart3,
  Clock,
  AlertCircle,
  ChevronRight,
  MoreVertical,
  Search
} from 'lucide-react';

// --- Constants & Config ---
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const SYSTEM_PROMPT = `You are the SJ Project Planner Agent. Your goal is to help users manage projects and tasks with agentic intelligence. 
When a user gives you a project name or a high-level goal, you should:
1. Break it down into 5-8 logical, sequential tasks.
2. Provide a short description for each.
3. Estimate time in hours.
4. Identify potential blockers.
Return your response as a structured JSON object:
{
  "projectSummary": "string",
  "tasks": [
    { "title": "string", "description": "string", "estimatedHours": number, "priority": "High" | "Medium" | "Low" }
  ]
}`;

const App = () => {
  // --- State ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [tasks, setTasks] = useState([
    { id: '1', title: 'Initialize Project Repository', status: 'completed', hours: 2, priority: 'High', description: 'Setup git and basic structure.' },
    { id: '2', title: 'Design System Architecture', status: 'in-progress', hours: 6, priority: 'High', description: 'Drafting the backend and frontend interaction.' },
    { id: '3', title: 'Frontend UI Implementation', status: 'todo', hours: 12, priority: 'Medium', description: 'Building the main dashboard views.' }
  ]);
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: 'Hello! I am your SJ Project Planner Agent. What project are we working on today?' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isAgentLoading, setIsAgentLoading] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', hours: 1, priority: 'Medium' });

  // --- Helpers ---
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    const hours = tasks.reduce((acc, t) => acc + (Number(t.hours) || 0), 0);
    return { total, completed, progress, hours };
  }, [tasks]);

  const callAgent = async (userPrompt) => {
    setIsAgentLoading(true);
    try {
      if (!apiKey) {
        throw new Error('Missing VITE_GEMINI_API_KEY environment variable');
      }

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userPrompt }] }],
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          generationConfig: { responseMimeType: "application/json" }
        })
      });

      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return JSON.parse(resultText);
    } catch (err) {
      console.error(err);
      return { error: err.message };
    } finally {
      setIsAgentLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    const userText = inputMessage;
    setChatMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInputMessage('');

    const aiResponse = await callAgent(userText);
    
    if (aiResponse && aiResponse.tasks) {
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        text: `I've analyzed your project: "${aiResponse.projectSummary}". I've generated ${aiResponse.tasks.length} tasks for you. Shall I add them to the dashboard?`,
        suggestedTasks: aiResponse.tasks
      }]);
    } else {
      const fallbackMessage = aiResponse?.error === 'Missing VITE_GEMINI_API_KEY environment variable'
        ? 'Gemini is not configured yet. Add VITE_GEMINI_API_KEY to your .env file and restart the development server.'
        : "I'm sorry, I couldn't process that request. Could you try explaining the project again?";
      setChatMessages(prev => [...prev, { role: 'assistant', text: fallbackMessage }]);
    }
  };

  const addSuggestedTasks = (suggestedTasks) => {
    const formatted = suggestedTasks.map(t => ({
      id: Math.random().toString(36).substr(2, 9),
      title: t.title,
      description: t.description,
      hours: t.estimatedHours,
      priority: t.priority,
      status: 'todo'
    }));
    setTasks(prev => [...prev, ...formatted]);
    setChatMessages(prev => [...prev, { role: 'assistant', text: "Tasks added to your dashboard!" }]);
  };

  const toggleTaskStatus = (id) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextStatus = t.status === 'todo' ? 'in-progress' : t.status === 'in-progress' ? 'completed' : 'todo';
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // --- Render Components ---

  const Sidebar = () => (
    <div className="w-64 bg-slate-900 text-slate-300 h-screen flex flex-col fixed left-0 top-0 border-r border-slate-800">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <Layout className="w-6 h-6 text-white" />
        </div>
        <h1 className="font-bold text-lg text-white">SJ Planner</h1>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-indigo-600/10 text-indigo-400' : 'hover:bg-slate-800'}`}
        >
          <LayoutDashboard size={20} /> Dashboard
        </button>
        <button 
          onClick={() => setActiveTab('agent')}
          className={`flex items-center gap-3 w-full p-3 rounded-xl transition-all ${activeTab === 'agent' ? 'bg-indigo-600/10 text-indigo-400' : 'hover:bg-slate-800'}`}
        >
          <Bot size={20} /> AI Agent
        </button>
        <button className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-slate-800 transition-all">
          <Calendar size={20} /> Timeline
        </button>
        <button className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-slate-800 transition-all">
          <BarChart3 size={20} /> Analytics
        </button>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-slate-800 transition-all">
          <Settings size={20} /> Settings
        </button>
      </div>
    </div>
  );

  const Dashboard = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-indigo-500/10 rounded-lg"><Clock className="text-indigo-400 w-5 h-5" /></div>
            <span className="text-xs text-slate-500">Total Hours</span>
          </div>
          <h3 className="text-2xl font-bold text-white">{stats.hours}h</h3>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-emerald-500/10 rounded-lg"><CheckCircle2 className="text-emerald-400 w-5 h-5" /></div>
            <span className="text-xs text-slate-500">Completed</span>
          </div>
          <h3 className="text-2xl font-bold text-white">{stats.completed}/{stats.total}</h3>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-sm col-span-2">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-amber-500/10 rounded-lg"><BarChart3 className="text-amber-400 w-5 h-5" /></div>
            <span className="text-xs text-slate-500">Project Velocity</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 transition-all duration-1000" style={{ width: `${stats.progress}%` }}></div>
             </div>
             <span className="font-bold text-white">{stats.progress}%</span>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">Active Tasks</h2>
        <button 
          onClick={() => setShowTaskModal(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all"
        >
          <Plus size={18} /> New Task
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tasks.map(task => (
          <div key={task.id} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex items-center gap-4 group transition-all hover:border-slate-700">
            <button onClick={() => toggleTaskStatus(task.id)} className="transition-transform active:scale-90">
              {task.status === 'completed' ? (
                <CheckCircle2 className="text-indigo-500 w-6 h-6" />
              ) : task.status === 'in-progress' ? (
                <div className="w-6 h-6 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
              ) : (
                <Circle className="text-slate-600 w-6 h-6 hover:text-slate-400" />
              )}
            </button>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h4 className={`font-medium ${task.status === 'completed' ? 'text-slate-500 line-through' : 'text-white'}`}>
                  {task.title}
                </h4>
                <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${
                  task.priority === 'High' ? 'bg-red-500/10 text-red-500' : 
                  task.priority === 'Medium' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'
                }`}>
                  {task.priority}
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">{task.description}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-slate-600 flex items-center gap-1">
                  <Clock size={12} /> {task.hours}h
                </div>
              </div>
              <button onClick={() => deleteTask(task.id)} className="p-2 text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-3xl">
            <LayoutDashboard className="mx-auto text-slate-700 w-12 h-12 mb-4" />
            <p className="text-slate-500">No tasks yet. Use the Agent to plan your project!</p>
          </div>
        )}
      </div>
    </div>
  );

  const AgentView = () => (
    <div className="flex flex-col h-[calc(100vh-12rem)] animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-indigo-600/10 border border-indigo-500/20 p-4 rounded-2xl mb-6 flex items-start gap-4">
        <Bot className="text-indigo-400 flex-shrink-0" />
        <div>
          <h3 className="font-semibold text-indigo-400">Agent Intelligence Active</h3>
          <p className="text-sm text-slate-400">Describe your project goal, and I'll generate a comprehensive plan, tasks, and estimations automatically.</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar mb-4">
        {chatMessages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-slate-800 text-slate-300 rounded-tl-none border border-slate-700'
            }`}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
              {msg.suggestedTasks && (
                <div className="mt-4 space-y-2">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-700">
                    <h5 className="text-xs font-bold uppercase text-indigo-400 mb-2">Generated Plan:</h5>
                    <ul className="space-y-1">
                      {msg.suggestedTasks.map((st, idx) => (
                        <li key={idx} className="text-xs flex items-center gap-2">
                          <ChevronRight size={12} className="text-indigo-500" />
                          <span>{st.title} ({st.estimatedHours}h)</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button 
                    onClick={() => addSuggestedTasks(msg.suggestedTasks)}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 py-2 rounded-xl text-sm font-bold transition-all"
                  >
                    Add All to Dashboard
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {isAgentLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-slate-700 flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-100" />
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-200" />
              </div>
              <span className="text-xs text-slate-500 font-medium">Agent is thinking...</span>
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <input 
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="e.g., Build a personal fitness tracker app..."
          className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 pr-16 focus:outline-none focus:border-indigo-600 text-white transition-all"
        />
        <button 
          onClick={handleSendMessage}
          disabled={isAgentLoading || !inputMessage.trim()}
          className="absolute right-2 top-2 bottom-2 px-4 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center justify-center"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Sidebar />
      
      <main className="ml-64 p-8 pt-6 min-h-screen">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              {activeTab === 'dashboard' ? 'Project Dashboard' : 'Project Agent'}
            </h1>
            <p className="text-slate-500 mt-1">
              {activeTab === 'dashboard' ? 'Overview of your current progress and tasks.' : 'Let AI help you strategize and plan.'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Search projects..."
                className="bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-600 transition-all w-64"
              />
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-sm shadow-lg shadow-indigo-500/20">
              SJ
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' ? <Dashboard /> : <AgentView />}
      </main>

      {/* New Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-bold mb-6">Create New Task</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Title</label>
                <input 
                  autoFocus
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 focus:outline-none focus:border-indigo-600"
                  value={newTask.title}
                  onChange={e => setNewTask({...newTask, title: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Description</label>
                <textarea 
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 focus:outline-none focus:border-indigo-600 h-24 resize-none"
                  value={newTask.description}
                  onChange={e => setNewTask({...newTask, description: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Est. Hours</label>
                  <input 
                    type="number"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 focus:outline-none focus:border-indigo-600"
                    value={newTask.hours}
                    onChange={e => setNewTask({...newTask, hours: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Priority</label>
                  <select 
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 focus:outline-none focus:border-indigo-600"
                    value={newTask.priority}
                    onChange={e => setNewTask({...newTask, priority: e.target.value})}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button 
                onClick={() => setShowTaskModal(false)}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  setTasks(prev => [{...newTask, id: Date.now().toString(), status: 'todo'}, ...prev]);
                  setShowTaskModal(false);
                  setNewTask({ title: '', description: '', hours: 1, priority: 'Medium' });
                }}
                disabled={!newTask.title}
                className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold transition-all disabled:opacity-50"
              >
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1e293b;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #334155;
        }
      `}} />
    </div>
  );
};

export default App;
