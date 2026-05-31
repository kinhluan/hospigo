import React, { useState } from 'react';
import type { PatientFlow as PatientFlowType } from '../data/types';

interface PatientFlowProps {
  flows: PatientFlowType[];
  onNavigateToStep: (nodeId: string, floor: number) => void;
}

export const PatientFlowPanel: React.FC<PatientFlowProps> = ({ flows, onNavigateToStep }) => {
  const [selectedFlow, setSelectedFlow] = useState<string>(flows[0]?.id || '');
  const [currentStep, setCurrentStep] = useState(0);

  const flow = flows.find(f => f.id === selectedFlow);
  if (!flow) return null;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl">🏥</span>
          <h3 className="text-white font-bold text-sm">Quy trình khám bệnh</h3>
        </div>

        {/* Flow selector */}
        <div className="flex gap-2">
          {flows.map(f => (
            <button
              key={f.id}
              onClick={() => { setSelectedFlow(f.id); setCurrentStep(0); }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors
                ${f.id === selectedFlow
                  ? 'bg-white text-emerald-700'
                  : 'bg-white/20 text-white hover:bg-white/30'
                }`}
            >
              {f.name}
            </button>
          ))}
        </div>
      </div>

      {/* Flow description */}
      <div className="px-4 py-2 bg-emerald-50 border-b border-emerald-100">
        <p className="text-xs text-emerald-700">{flow.description}</p>
      </div>

      {/* Steps */}
      <div className="p-3 max-h-96 overflow-y-auto">
        {flow.steps.map((step, i) => {
          const isActive = i === currentStep;
          const isDone = i < currentStep;
          const isOptional = step.optional;

          return (
            <div key={step.id} className="flex gap-3">
              {/* Timeline */}
              <div className="flex flex-col items-center">
                <button
                  onClick={() => setCurrentStep(i)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
                    ${isDone ? 'bg-emerald-500 text-white' : ''}
                    ${isActive ? 'bg-emerald-600 text-white ring-4 ring-emerald-200' : ''}
                    ${!isDone && !isActive ? 'bg-gray-100 text-gray-400 border-2 border-gray-200' : ''}
                  `}
                >
                  {isDone ? '✓' : i + 1}
                </button>
                {i < flow.steps.length - 1 && (
                  <div className={`w-0.5 h-8 my-1 ${isDone ? 'bg-emerald-400' : 'bg-gray-200'}`} />
                )}
              </div>

              {/* Content */}
              <div className={`flex-1 pb-2 ${isActive ? '' : 'opacity-70'}`}>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{step.icon}</span>
                  <h4 className={`text-sm font-semibold ${isActive ? 'text-emerald-700' : 'text-gray-700'}`}>
                    {step.title}
                  </h4>
                  {isOptional && (
                    <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                      Nếu cần
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5 ml-8">{step.description}</p>

                {/* Navigate button */}
                {step.location && (
                  <button
                    onClick={() => onNavigateToStep(step.location!, step.floor || 1)}
                    className="ml-8 mt-1 text-xs text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
                  >
                    📍 Chỉ đường đến đây
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation buttons */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex gap-2">
        <button
          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
          disabled={currentStep === 0}
          className="flex-1 px-3 py-2 text-xs font-medium rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ← Bước trước
        </button>
        <button
          onClick={() => setCurrentStep(Math.min(flow.steps.length - 1, currentStep + 1))}
          disabled={currentStep === flow.steps.length - 1}
          className="flex-1 px-3 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Bước tiếp →
        </button>
      </div>
    </div>
  );
};
