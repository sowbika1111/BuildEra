
import React from 'react';
import { Project } from '../types';

interface HeaderProps {
  project: Project;
  onNew?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ project, onNew }) => {
  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm z-10">
      <div className="flex items-center space-x-4">
        <div className="md:hidden w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">B</div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 leading-tight">{project.title}</h1>
          <div className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Auto-Saved: {new Date(project.lastModified).toLocaleTimeString()}</p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center space-x-3">
        <button 
          onClick={onNew}
          className="flex items-center space-x-2 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 rounded-lg transition-colors border border-slate-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          <span className="hidden sm:inline uppercase">New Design</span>
        </button>
        <button className="flex items-center space-x-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
          <span className="uppercase tracking-widest">Export Project</span>
        </button>
      </div>
    </header>
  );
};
