import React from 'react';
import type { NavigationResult } from '../data/types';

interface NavigationPanelProps {
  result: NavigationResult | null;
  onClose: () => void;
}

export const NavigationPanel: React.FC<NavigationPanelProps> = ({ result, onClose }) => {
  if (!result) return null;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🧭</span>
          <div>
            <h3 className="text-white font-bold text-sm">Chỉ đường</h3>
            <p className="text-blue-100 text-xs">
              {result.distance}m · {result.directions.length} bước
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-white/70 hover:text-white text-xl leading-none"
        >
          ✕
        </button>
      </div>

      {/* Directions list */}
      <div className="p-3 max-h-80 overflow-y-auto">
        {result.directions.map((dir, i) => {
          const isFirst = i === 0;
          const isLast = i === result.directions.length - 1;
          const isActive = false; // could track current step

          return (
            <div key={i} className="flex gap-3">
              {/* Timeline */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm
                    ${isFirst ? 'bg-green-100 text-green-700' : ''}
                    ${isLast ? 'bg-red-100 text-red-700' : ''}
                    ${!isFirst && !isLast ? 'bg-gray-100 text-gray-600' : ''}
                  `}
                >
                  {dir.icon}
                </div>
                {i < result.directions.length - 1 && (
                  <div className="w-0.5 h-6 bg-gray-200 my-1" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 pb-2">
                <p className={`text-sm font-medium ${isLast ? 'text-red-600' : 'text-gray-800'}`}>
                  {dir.instruction}
                </p>
                {dir.distance > 0 && (
                  <p className="text-xs text-gray-400 mt-0.5">~{dir.distance}m</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer hint */}
      <div className="bg-gray-50 px-4 py-2 border-t border-gray-100">
        <p className="text-xs text-gray-500 text-center">
          💡 Nhấp vào phòng trên bản đồ để chọn điểm đến
        </p>
      </div>
    </div>
  );
};
