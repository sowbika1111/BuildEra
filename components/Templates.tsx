
import React from 'react';

const TEMPLATES = [
  { id: 1, title: 'Compact Studio', desc: '450 sq ft modern studio apartment.', img: 'https://picsum.photos/seed/h1/400/300', tag: 'Apartment' },
  { id: 2, title: 'Family Bungalow', desc: '1800 sq ft 3BHK with backyard.', img: 'https://picsum.photos/seed/h2/400/300', tag: 'Residential' },
  { id: 3, title: 'Penthouse Suite', desc: '3200 sq ft luxury duplex penthouse.', img: 'https://picsum.photos/seed/h3/400/300', tag: 'Luxury' },
  { id: 4, title: 'Eco Retreat', desc: 'Sustainable cabin design for hills.', img: 'https://picsum.photos/seed/h4/400/300', tag: 'Vacation' },
  { id: 5, title: 'Minimalist Office', desc: 'Productive open floor office space.', img: 'https://picsum.photos/seed/h5/400/300', tag: 'Commercial' },
  { id: 6, title: 'Classic Mansion', desc: 'Traditional 5-bedroom grand estate.', img: 'https://picsum.photos/seed/h6/400/300', tag: 'Estate' },
];

export const Templates: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Design Library</h2>
          <p className="text-slate-500">Start with a professional template or browse for inspiration.</p>
        </div>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50">Filter</button>
          <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm">New Design</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {TEMPLATES.map((template) => (
          <div key={template.id} className="group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="relative h-48 overflow-hidden">
              <img src={template.img} alt={template.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider text-slate-900 shadow-sm">{template.tag}</div>
            </div>
            <div className="p-6">
              <h3 className="font-bold text-slate-900 mb-2">{template.title}</h3>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">{template.desc}</p>
              <button className="w-full py-2.5 bg-slate-50 hover:bg-indigo-600 hover:text-white rounded-xl text-sm font-bold text-slate-600 transition-all border border-slate-100 group-hover:border-indigo-600">
                Use Template
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
