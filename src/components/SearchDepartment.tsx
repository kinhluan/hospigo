import React, { useState, useMemo } from 'react';
import type { Department } from '../data/types';

interface SearchDepartmentProps {
  departments: Department[];
  onSelect: (dept: Department) => void;
}

export const SearchDepartment: React.FC<SearchDepartmentProps> = ({ departments, onSelect }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return departments;
    const q = query.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return departments.filter(d =>
      d.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q) ||
      d.description.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q)
    );
  }, [query, departments]);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Search input */}
      <div className="p-3 border-b border-gray-100">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Tìm khoa, phòng ban..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              placeholder:text-gray-400"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
        {filtered.length === 0 && (
          <div className="p-4 text-center text-sm text-gray-400">
            Không tìm thấy "{query}"
          </div>
        )}
        {filtered.map(dept => (
          <button
            key={dept.id}
            onClick={() => onSelect(dept)}
            className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors flex items-start gap-3"
          >
            <span className="text-2xl mt-0.5">{dept.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-gray-800 truncate">{dept.name}</h4>
                <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full shrink-0">
                  Tầng {dept.floor}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{dept.description}</p>
            </div>
            <span className="text-gray-300 mt-1">→</span>
          </button>
        ))}
      </div>
    </div>
  );
};
