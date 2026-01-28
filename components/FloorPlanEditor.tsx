
import React, { useState, useRef, useEffect } from 'react';
import { Project, PlanElement, ElementType } from '../types';
import { getDesignSuggestions } from '../geminiService';

interface FloorPlanEditorProps {
  project: Project;
  onUpdateElements: (elements: PlanElement[]) => void;
}

const CATEGORIES = [
  { name: 'Rooms', items: ['Living', 'Bedroom', 'Kitchen', 'Bathroom', 'Garage'] },
  { name: 'Outdoor', items: ['Garden', 'Parking', 'Pool'] },
  { name: 'Fixtures', items: ['Door', 'Window', 'Stairs', 'AC'] },
  { name: 'Appliances', items: ['Sofa', 'Bed', 'Dining', 'TV', 'Fridge', 'Washer', 'Stove', 'Chair', 'Table'] },
];

const TYPE_CONFIG: Record<string, { icon: string, color: string, defaultSize: [number, number], height: number }> = {
  'Living': { icon: '🏠', color: '#6366f1', defaultSize: [200, 160], height: 80 },
  'Bedroom': { icon: '🛏️', color: '#ec4899', defaultSize: [140, 140], height: 80 },
  'Kitchen': { icon: '🍳', color: '#f59e0b', defaultSize: [120, 100], height: 80 },
  'Bathroom': { icon: '🚿', color: '#06b6d4', defaultSize: [70, 70], height: 80 },
  'Garage': { icon: '🚗', color: '#475569', defaultSize: [180, 220], height: 80 },
  'Garden': { icon: '🌿', color: '#22c55e', defaultSize: [200, 100], height: 5 },
  'Parking': { icon: '🅿️', color: '#94a3b8', defaultSize: [150, 250], height: 2 },
  'Pool': { icon: '🏊', color: '#3b82f6', defaultSize: [180, 100], height: -10 },
  'Door': { icon: '🚪', color: '#78350f', defaultSize: [10, 40], height: 75 },
  'Window': { icon: '🪟', color: '#bae6fd', defaultSize: [40, 5], height: 40 },
  'Stairs': { icon: '🪜', color: '#94a3b8', defaultSize: [40, 100], height: 80 },
  'Sofa': { icon: '🛋️', color: '#818cf8', defaultSize: [80, 40], height: 25 },
  'Bed': { icon: '🛌', color: '#f472b6', defaultSize: [100, 120], height: 20 },
  'Dining': { icon: '🍽️', color: '#fbbf24', defaultSize: [100, 80], height: 30 },
  'TV': { icon: '📺', color: '#1e293b', defaultSize: [50, 10], height: 45 },
  'Fridge': { icon: '🧊', color: '#f8fafc', defaultSize: [40, 40], height: 60 },
  'Washer': { icon: '🧺', color: '#e2e8f0', defaultSize: [40, 40], height: 35 },
  'Stove': { icon: '🔥', color: '#ef4444', defaultSize: [40, 40], height: 35 },
  'Chair': { icon: '🪑', color: '#92400e', defaultSize: [30, 30], height: 20 },
  'Table': { icon: '🔲', color: '#78350f', defaultSize: [80, 60], height: 28 },
  'AC': { icon: '❄️', color: '#f1f5f9', defaultSize: [50, 15], height: 10 },
};

const PRESET_COLORS = [
  '#6366f1', '#ec4899', '#f59e0b', '#22c55e', '#ef4444', '#06b6d4', '#3b82f6', '#475569', '#1e293b', '#78350f', '#92400e'
];

export const FloorPlanEditor: React.FC<FloorPlanEditorProps> = ({ project, onUpdateElements }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiTips, setAiTips] = useState("");
  const [zoom, setZoom] = useState(0.8);
  const [activeCategory, setActiveCategory] = useState('Rooms');
  const [isResizing, setIsResizing] = useState(false);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const svgRef = useRef<SVGSVGElement>(null);

  const handleAddElement = (type: string) => {
    const config = TYPE_CONFIG[type];
    const newEl: PlanElement = {
      id: `el-${Date.now()}`,
      name: `${type}`,
      type: type as ElementType,
      x: 300,
      y: 300,
      width: config.defaultSize[0],
      height: config.defaultSize[1],
      rotation: 0,
      color: config.color
    };
    onUpdateElements([...project.elements, newEl]);
    setSelectedId(newEl.id);
  };

  const handleDrag = (e: React.MouseEvent, id: string) => {
    if (e.buttons !== 1 || isResizing || viewMode === '3d') return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    
    const snap = 5;
    const rawX = (e.clientX - rect.left) / zoom;
    const rawY = (e.clientY - rect.top) / zoom;
    
    const snappedX = Math.round(rawX / snap) * snap;
    const snappedY = Math.round(rawY / snap) * snap;

    onUpdateElements(project.elements.map(el => 
      el.id === id ? { ...el, x: snappedX - el.width / 2, y: snappedY - el.height / 2 } : el
    ));
  };

  const handleResize = (e: React.MouseEvent, id: string) => {
    if (e.buttons !== 1 || viewMode === '3d') return;
    e.stopPropagation();
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    
    const rawX = (e.clientX - rect.left) / zoom;
    const rawY = (e.clientY - rect.top) / zoom;
    
    const el = project.elements.find(item => item.id === id);
    if (!el) return;

    const newWidth = Math.max(10, Math.round((rawX - el.x) / 5) * 5);
    const newHeight = Math.max(10, Math.round((rawY - el.y) / 5) * 5);

    onUpdateElements(project.elements.map(item => 
      item.id === id ? { ...item, width: newWidth, height: newHeight } : item
    ));
  };

  const selectedElement = project.elements.find(e => e.id === selectedId);

  // 3D Rendering Utils
  const get3DTransform = () => {
    if (viewMode === '2d') return '';
    return 'perspective(1500px) rotateX(55deg) rotateZ(-35deg) translate3d(0, -100px, 0)';
  };

  const render3DElement = (el: PlanElement) => {
    const height = TYPE_CONFIG[el.type]?.height || 50;
    const color = el.color;
    // Darken/Lighten colors for depth
    const sideColor = color + 'CC'; // translucent side
    const frontColor = color + 'AA';

    return (
      <g key={el.id} 
        onClick={(e) => { e.stopPropagation(); setSelectedId(el.id); }}
        onMouseMove={(e) => selectedId === el.id && handleDrag(e, el.id)}
        className="cursor-pointer transition-transform duration-500"
      >
        {/* Bottom Face (Base) */}
        <rect x={el.x} y={el.y} width={el.width} height={el.height} fill="rgba(0,0,0,0.1)" transform={`rotate(${el.rotation}, ${el.x + el.width/2}, ${el.y + el.height/2})`} />
        
        {/* Front Vertical Face */}
        <rect 
          x={el.x} 
          y={el.y + el.height} 
          width={el.width} 
          height={height} 
          fill={frontColor}
          transform={`rotate(${el.rotation}, ${el.x + el.width/2}, ${el.y + el.height/2}) skewX(-45) translate(0, -${height})`}
          style={{ transformOrigin: `${el.x}px ${el.y + el.height}px` }}
          className="transition-all"
        />

        {/* Top Face (Floating) */}
        <rect
          x={el.x}
          y={el.y}
          width={el.width}
          height={el.height}
          fill={color}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1"
          rx={el.type === 'Pool' || el.type === 'Garden' ? 12 : 2}
          transform={`rotate(${el.rotation}, ${el.x + el.width/2}, ${el.y + el.height/2}) translate(0, -${height})`}
          className="transition-all"
        />

        {/* Icon Overlay for 3D */}
        <text 
          x={el.x + el.width/2} 
          y={el.y + el.height/2} 
          textAnchor="middle" 
          dominantBaseline="middle"
          fill="white"
          fontSize="14"
          className="pointer-events-none font-bold drop-shadow-lg"
          transform={`rotate(${el.rotation}, ${el.x + el.width/2}, ${el.y + el.height/2}) translate(0, -${height})`}
        >
          {TYPE_CONFIG[el.type]?.icon}
        </text>
      </g>
    );
  };

  const runVastuCheck = async () => {
    setIsAiLoading(true);
    try {
      const resp = await getDesignSuggestions(`Analyze this grand architectural layout: ${JSON.stringify(project.elements)}. The view is currently in ${viewMode} mode.`);
      setAiTips(resp);
    } catch (err) {
      setAiTips("Could not connect to AI architect.");
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full bg-slate-900 overflow-hidden">
      {/* Tool Library */}
      <div className="w-72 border-r border-slate-800 bg-slate-950 flex flex-col shadow-2xl z-20">
        <div className="p-4 border-b border-slate-800">
           <div className="flex bg-slate-900 p-1 rounded-xl mb-4 overflow-x-auto no-scrollbar">
              {CATEGORIES.map(cat => (
                <button 
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`flex-none px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all ${activeCategory === cat.name ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {cat.name}
                </button>
              ))}
           </div>
           
           <div className="grid grid-cols-2 gap-2 overflow-y-auto max-h-[calc(100vh-250px)] no-scrollbar pb-4">
              {CATEGORIES.find(c => c.name === activeCategory)?.items.map(type => (
                <button
                  key={type}
                  onClick={() => handleAddElement(type)}
                  className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-800 hover:border-indigo-500 hover:bg-slate-900 transition-all group"
                  style={{ borderLeft: `3px solid ${TYPE_CONFIG[type].color}` }}
                >
                  <span className="text-xl mb-1 group-hover:scale-110 transition-transform">{TYPE_CONFIG[type].icon}</span>
                  <span className="text-[10px] text-slate-400 group-hover:text-indigo-300 font-bold uppercase tracking-tight">{type}</span>
                </button>
              ))}
           </div>
        </div>

        <div className="p-4 mt-auto">
           <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Vastu Compass</h4>
              <div className="relative w-full aspect-square bg-slate-950 rounded-full border-2 border-slate-800 flex items-center justify-center shadow-inner">
                 <div className="absolute top-1 text-[8px] font-black text-indigo-500">NORTH</div>
                 <div className="absolute bottom-1 text-[8px] font-black text-slate-600">SOUTH</div>
                 <div className="absolute right-1 text-[8px] font-black text-slate-600">EAST</div>
                 <div className="absolute left-1 text-[8px] font-black text-slate-600">WEST</div>
                 <div className={`w-1 h-2/3 bg-gradient-to-t from-transparent via-indigo-600 to-indigo-400 rounded-full ${viewMode === '3d' ? 'animate-spin-slow' : 'animate-pulse'}`}></div>
              </div>
           </div>
        </div>
      </div>

      {/* Main Canvas Container */}
      <div className="flex-1 relative flex flex-col bg-[#0f172a] overflow-hidden">
        
        {/* Floating View Controls */}
        <div className="absolute top-6 left-6 z-20 flex flex-col space-y-4">
          <div className="flex space-x-2 bg-slate-950/80 backdrop-blur-xl p-2 rounded-2xl border border-slate-800 shadow-2xl">
             <button 
                onClick={() => setViewMode('2d')} 
                className={`px-4 py-2 text-[10px] font-black rounded-xl transition-all ${viewMode === '2d' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
             >
                2D PLAN
             </button>
             <button 
                onClick={() => setViewMode('3d')} 
                className={`px-4 py-2 text-[10px] font-black rounded-xl transition-all ${viewMode === '3d' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}
             >
                3D VIEW
             </button>
          </div>

          <div className="flex space-x-2 bg-slate-950/80 backdrop-blur-xl p-2 rounded-2xl border border-slate-800 shadow-2xl w-fit">
             <button onClick={() => setZoom(z => Math.min(z + 0.1, 2))} className="w-8 h-8 flex items-center justify-center bg-slate-800 rounded-lg hover:bg-indigo-600 transition-colors">＋</button>
             <button onClick={() => setZoom(z => Math.max(z - 0.1, 0.5))} className="w-8 h-8 flex items-center justify-center bg-slate-800 rounded-lg hover:bg-indigo-600 transition-colors">－</button>
             <div className="w-[1px] bg-slate-800 mx-1"></div>
             <button onClick={runVastuCheck} className="px-4 text-[10px] font-black text-indigo-400 hover:text-white transition-colors uppercase tracking-widest">
                {isAiLoading ? 'Analyzing...' : 'AI ANALYSIS'}
             </button>
          </div>
        </div>

        <div className="flex-1 cursor-crosshair overflow-hidden flex items-center justify-center">
          <div 
            className="w-full h-full transition-all duration-1000 ease-in-out transform-gpu"
            style={{ 
              transform: get3DTransform(),
              width: '2000px',
              height: '2000px'
            }}
          >
            <svg 
              ref={svgRef}
              viewBox="0 0 2000 2000"
              className="w-full h-full"
              style={{ transform: viewMode === '2d' ? `scale(${zoom})` : '' }}
              onClick={() => setSelectedId(null)}
            >
              <defs>
                <pattern id="majorGrid" width="100" height="100" patternUnits="userSpaceOnUse">
                  <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#1e293b" strokeWidth="2"/>
                </pattern>
                <pattern id="minorGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0f172a" strokeWidth="1"/>
                </pattern>
              </defs>
              <rect width="2000" height="2000" fill="url(#minorGrid)" />
              <rect width="2000" height="2000" fill="url(#majorGrid)" />

              {project.elements.map(el => {
                if (viewMode === '3d') return render3DElement(el);

                return (
                  <g 
                    key={el.id} 
                    onClick={(e) => { e.stopPropagation(); setSelectedId(el.id); }}
                    onMouseMove={(e) => selectedId === el.id && handleDrag(e, el.id)}
                    className="cursor-move group"
                  >
                    <rect
                      x={el.x}
                      y={el.y}
                      width={el.width}
                      height={el.height}
                      fill={el.color}
                      fillOpacity={selectedId === el.id ? 0.6 : 0.4}
                      stroke={selectedId === el.id ? 'white' : 'rgba(255,255,255,0.1)'}
                      strokeWidth={selectedId === el.id ? 2 : 1}
                      rx={el.type === 'Pool' || el.type === 'Garden' ? 12 : 4}
                      transform={`rotate(${el.rotation}, ${el.x + el.width/2}, ${el.y + el.height/2})`}
                      className="transition-all duration-300"
                    />
                    
                    <text 
                      x={el.x + el.width/2} 
                      y={el.y + el.height/2} 
                      textAnchor="middle" 
                      className="select-none text-[8px] font-black fill-white pointer-events-none"
                      dominantBaseline="middle"
                    >
                      {TYPE_CONFIG[el.type]?.icon}
                    </text>
                    
                    {el.width > 60 && (
                      <text 
                        x={el.x + el.width/2} 
                        y={el.y + el.height/2 + 12} 
                        textAnchor="middle" 
                        className="select-none text-[6px] font-bold fill-white opacity-80 pointer-events-none"
                        dominantBaseline="middle"
                      >
                        {el.name}
                      </text>
                    )}

                    {selectedId === el.id && (
                      <circle
                        cx={el.x + el.width}
                        cy={el.y + el.height}
                        r="5"
                        fill="white"
                        stroke="#6366f1"
                        strokeWidth="2"
                        className="cursor-nwse-resize"
                        onMouseDown={(e) => { e.stopPropagation(); setIsResizing(true); }}
                        onMouseMove={(e) => isResizing && handleResize(e, el.id)}
                        onMouseUp={() => setIsResizing(false)}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Floating Intelligence Panel */}
        <div className="absolute bottom-6 left-6 right-6 flex items-end gap-6 pointer-events-none">
            <div className="flex-1 max-w-xl bg-slate-950/90 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 pointer-events-auto shadow-2xl">
                <div className="flex items-center space-x-3 mb-3">
                    <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-sm">✨</div>
                    <h4 className="text-xs font-black text-slate-100 uppercase tracking-widest">Architectural Insights</h4>
                </div>
                <div className="text-xs text-slate-400 leading-relaxed h-16 overflow-y-auto scrollbar-hide">
                    {aiTips || `Currently in ${viewMode.toUpperCase()} Mode. Switch to 3D View to see volumetric wall extrusions and lighting. Drag elements in 2D to relocate them.`}
                </div>
            </div>

            {selectedElement && viewMode === '2d' && (
                <div className="w-80 bg-slate-950/90 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 pointer-events-auto shadow-2xl animate-in slide-in-from-right-4">
                    <div className="flex items-center justify-between mb-4">
                       <h4 className="text-[10px] font-black text-slate-500 uppercase">Grand Properties</h4>
                       <button 
                          onClick={() => onUpdateElements(project.elements.filter(el => el.id !== selectedId))}
                          className="p-2 bg-red-900/20 text-red-500 rounded-lg hover:bg-red-900/40 transition-colors"
                       >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                       </button>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="text-[9px] font-bold text-slate-600 block mb-1">ELEMENT NAME</label>
                            <input 
                                type="text" 
                                value={selectedElement.name} 
                                onChange={(e) => onUpdateElements(project.elements.map(el => el.id === selectedId ? {...el, name: e.target.value} : el))}
                                className="w-full bg-slate-900 border-none text-xs text-white p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>

                        <div>
                            <label className="text-[9px] font-bold text-slate-600 block mb-2">PICK A COLOUR</label>
                            <div className="flex flex-wrap gap-2">
                               {PRESET_COLORS.map(color => (
                                 <button
                                   key={color}
                                   onClick={() => onUpdateElements(project.elements.map(el => el.id === selectedId ? {...el, color} : el))}
                                   className={`w-6 h-6 rounded-full border-2 transition-all ${selectedElement.color === color ? 'border-white scale-110' : 'border-transparent'}`}
                                   style={{ backgroundColor: color }}
                                 />
                               ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[9px] font-bold text-slate-600 block mb-1">DIMENSION</label>
                                <div className="text-[10px] text-indigo-400 font-mono font-bold bg-indigo-900/20 py-2 px-3 rounded-xl">
                                   {Math.round(selectedElement.width/10)}' x {Math.round(selectedElement.height/10)}'
                                </div>
                            </div>
                            <div>
                                <label className="text-[9px] font-bold text-slate-600 block mb-1">ROTATION</label>
                                <input 
                                    type="number" 
                                    value={selectedElement.rotation} 
                                    onChange={(e) => onUpdateElements(project.elements.map(el => el.id === selectedId ? {...el, rotation: parseInt(e.target.value)} : el))}
                                    className="w-full bg-slate-900 border-none text-xs text-white p-2 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>
      <style>{`
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .transform-gpu {
          transform-style: preserve-3d;
          backface-visibility: hidden;
        }
      `}</style>
    </div>
  );
};
