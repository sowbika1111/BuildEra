
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { FloorPlanEditor } from './components/FloorPlanEditor';
import { CostEstimator } from './components/CostEstimator';
import { Templates } from './components/Templates';
import { AppTab, Project, PlanElement } from './types';

const STORAGE_KEY = 'buildera_current_project';

const INITIAL_PROJECT: Project = {
  id: 'p1',
  title: 'Grand Palace Estate',
  description: 'A luxurious multi-zone estate featuring premium appliances, central AC, and designer furniture.',
  lastModified: Date.now(),
  elements: [
    { id: 'r1', name: 'Grand Living', type: 'Living', x: 200, y: 200, width: 400, height: 300, rotation: 0, color: '#6366f1' },
    { id: 'ac1', name: 'Master AC', type: 'AC', x: 210, y: 210, width: 60, height: 15, rotation: 0, color: '#f8fafc' },
    { id: 't1', name: 'Dining Table', type: 'Table', x: 250, y: 350, width: 120, height: 80, rotation: 0, color: '#78350f' },
    { id: 'ch1', name: 'Chair 1', type: 'Chair', x: 220, y: 375, width: 30, height: 30, rotation: 0, color: '#92400e' },
    { id: 'ch2', name: 'Chair 2', type: 'Chair', x: 370, y: 375, width: 30, height: 30, rotation: 0, color: '#92400e' },
    { id: 'r2', name: 'Master Suite', type: 'Bedroom', x: 610, y: 200, width: 220, height: 250, rotation: 0, color: '#ec4899' },
    { id: 'ac2', name: 'Suite AC', type: 'AC', x: 620, y: 210, width: 60, height: 15, rotation: 0, color: '#f8fafc' },
    { id: 'g1', name: 'Royal Garden', type: 'Garden', x: 50, y: 50, width: 800, height: 140, rotation: 0, color: '#22c55e' },
    { id: 'p1', name: 'Executive Parking', type: 'Parking', x: 50, y: 200, width: 140, height: 350, rotation: 0, color: '#94a3b8' },
    { id: 'pool1', name: 'Infinity Pool', type: 'Pool', x: 840, y: 200, width: 150, height: 300, rotation: 0, color: '#0ea5e9' },
  ]
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DESIGN);
  const [project, setProject] = useState<Project>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_PROJECT;
      }
    }
    return INITIAL_PROJECT;
  });

  // Automatically save to "Local Backend" (LocalStorage) whenever project changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  }, [project]);

  const updateElements = (newElements: PlanElement[]) => {
    setProject(prev => ({ 
      ...prev, 
      elements: newElements, 
      lastModified: Date.now() 
    }));
  };

  const handleNewProject = () => {
    if (window.confirm("Start a new design? Current work will be cleared.")) {
      setProject({
        ...INITIAL_PROJECT,
        id: `p-${Date.now()}`,
        lastModified: Date.now(),
        elements: []
      });
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Header project={project} onNew={handleNewProject} />
        
        <main className="flex-1 relative overflow-auto p-0">
          {activeTab === AppTab.DESIGN && (
            <FloorPlanEditor project={project} onUpdateElements={updateElements} />
          )}
          
          {activeTab === AppTab.ESTIMATION && (
            <div className="p-6 h-full bg-slate-50 text-slate-900 overflow-auto">
               <CostEstimator project={project} />
            </div>
          )}
          
          {activeTab === AppTab.TEMPLATES && (
            <div className="p-6 h-full bg-slate-50 text-slate-900 overflow-auto">
               <Templates />
            </div>
          )}

          {activeTab === AppTab.SETTINGS && (
            <div className="p-6 h-full bg-slate-50 text-slate-900">
              <div className="max-w-2xl mx-auto bg-white p-10 rounded-3xl shadow-2xl border border-slate-100 mt-8">
                <h2 className="text-3xl font-black mb-6 text-slate-900">App Preferences</h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 uppercase tracking-widest mb-2">Currency Symbol</label>
                    <input type="text" defaultValue="₹" className="w-full bg-slate-50 rounded-2xl border-slate-200 shadow-sm p-4 border focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 uppercase tracking-widest mb-2">Storage Status</label>
                    <div className="p-4 bg-slate-100 rounded-xl flex items-center justify-between">
                       <span className="text-xs font-bold text-slate-600">Local Browser Storage</span>
                       <span className="text-xs font-black text-green-600">ACTIVE</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => { localStorage.removeItem(STORAGE_KEY); window.location.reload(); }}
                    className="w-full py-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors"
                  >
                    Clear All Saved Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
