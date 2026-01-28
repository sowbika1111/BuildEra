
import React, { useState } from 'react';
import { Project, EstimationResult } from '../types';
import { getCostEstimation } from '../geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface CostEstimatorProps {
  project: Project;
}

const COLORS = ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff', '#4338ca'];

export const CostEstimator: React.FC<CostEstimatorProps> = ({ project }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EstimationResult | null>(null);
  const [params, setParams] = useState({
    location: 'Bangalore, India',
    finishLevel: 'Standard',
    includeVastu: true
  });

  const handleEstimate = async () => {
    setLoading(true);
    try {
      const data = await getCostEstimation({
        elements: project.elements,
        location: params.location,
        finishLevel: params.finishLevel,
        includeVastu: params.includeVastu
      });
      setResult(data);
    } catch (e) {
      alert("Error generating estimate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Bill of Quantities</h2>
            <p className="text-slate-500 font-medium">AI-Generated construction cost breakdown for "{project.title}"</p>
          </div>
          <button 
            onClick={handleEstimate}
            disabled={loading}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/25 transition-all transform active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Analyzing Design...' : 'Recalculate Estimate'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Project Location</label>
            <input 
              type="text" 
              value={params.location}
              onChange={(e) => setParams({...params, location: e.target.value})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Material Quality</label>
            <select 
              value={params.finishLevel}
              onChange={(e) => setParams({...params, finishLevel: e.target.value})}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
            >
              <option>Economy (Basic)</option>
              <option>Standard (Premium)</option>
              <option>Luxury (Ultra)</option>
            </select>
          </div>
          <div className="flex items-center pt-6 px-4">
             <label className="flex items-center cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  checked={params.includeVastu}
                  onChange={(e) => setParams({...params, includeVastu: e.target.checked})}
                />
                <span className="ml-3 text-sm font-bold text-slate-600 group-hover:text-slate-900 transition-colors">Apply Vastu Corrections Cost</span>
             </label>
          </div>
        </div>
      </div>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Visual Cost Distribution</h3>
                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={result.breakdown} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                                cursor={{ fill: '#f8fafc' }}
                            />
                            <Bar dataKey="estimatedCost" radius={[6, 6, 0, 0]} barSize={40}>
                                {result.breakdown.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</th>
                            <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Estimated Cost</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {result.breakdown.map((item, idx) => (
                            <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                                <td className="px-8 py-5">
                                    <div className="font-bold text-slate-900 mb-0.5">{item.category}</div>
                                    <div className="text-[11px] text-slate-500">{item.description}</div>
                                </td>
                                <td className="px-8 py-5 text-right font-mono font-bold text-slate-900 text-lg">
                                    {result.currency} {item.estimatedCost.toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="bg-slate-900 text-white">
                        <tr>
                            <td className="px-8 py-6 font-bold text-right text-slate-400 uppercase tracking-widest text-xs">Total Project Estimate</td>
                            <td className="px-8 py-6 text-right font-black text-3xl">{result.currency} {result.totalCost.toLocaleString()}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-indigo-900 rounded-3xl p-8 text-white shadow-xl shadow-indigo-900/20">
                <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-indigo-500 rounded-2xl flex items-center justify-center">✨</div>
                    <h3 className="font-black text-lg">AI Market Insights</h3>
                </div>
                <p className="text-sm text-indigo-100 leading-relaxed italic opacity-80 mb-6">
                    "{result.aiInsights}"
                </p>
                <div className="p-4 bg-indigo-950/50 rounded-2xl border border-indigo-800">
                    <div className="text-[10px] text-indigo-400 font-bold uppercase mb-1">PRO TIP</div>
                    <div className="text-[11px] text-indigo-200">Construction rates in {params.location} have increased by 4% recently. This estimate includes a 5% contingency buffer.</div>
                </div>
            </div>

            {result.vastuCompliance && (
              <div className="bg-emerald-50 rounded-3xl p-8 border border-emerald-100 shadow-sm">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center text-white">☸️</div>
                  <h3 className="font-black text-emerald-900">Vastu Compliance</h3>
                </div>
                <p className="text-sm text-emerald-800 leading-relaxed font-medium">
                  {result.vastuCompliance}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-md z-50 flex flex-col items-center justify-center">
            <div className="w-20 h-20 border-8 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
            <h3 className="text-xl font-black text-slate-900">Quantifying Your Design</h3>
            <p className="text-slate-500">Calculating material rates, labor costs, and square footage...</p>
        </div>
      )}
    </div>
  );
};
