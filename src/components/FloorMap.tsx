import React, { useMemo } from 'react';
import type { FloorData, MapNode } from '../data/types';

interface FloorMapProps {
  floor: FloorData;
  highlightedPath: string[];
  selectedNode: string | null;
  onNodeClick: (nodeId: string) => void;
  currentFloor: number;
}

export const FloorMap: React.FC<FloorMapProps> = ({
  floor,
  highlightedPath,
  selectedNode,
  onNodeClick,
}) => {
  const pathSet = useMemo(() => new Set(highlightedPath), [highlightedPath]);

  // Separate nodes by type
  const corridorNodes = floor.nodes.filter(n => n.type === 'corridor');
  const roomNodes = floor.nodes.filter(n => n.type === 'room' || n.type === 'counter');
  const specialNodes = floor.nodes.filter(n => ['entrance', 'elevator', 'stairs', 'area'].includes(n.type));

  // ── ROOM BOXES ──
  const roomBoxes = floor.rooms.map(room => {
    const isOnPath = pathSet.has(room.nodeId);
    return (
      <g key={room.id}>
        {/* Room fill */}
        <rect
          x={room.x}
          y={room.y}
          width={room.width}
          height={room.height}
          rx={8}
          fill={isOnPath ? `${room.color}dd` : `${room.color}15`}
          stroke={room.color}
          strokeWidth={isOnPath ? 3 : 2}
        />
        {/* Room icon + name */}
        <text
          x={room.x + room.width / 2}
          y={room.y + room.height / 2 - 8}
          textAnchor="middle"
          fontSize={14}
          fontWeight="bold"
          fill={isOnPath ? '#fff' : '#1e293b'}
        >
          {room.name}
        </text>
        <text
          x={room.x + room.width / 2}
          y={room.y + room.height / 2 + 10}
          textAnchor="middle"
          fontSize={11}
          fill={isOnPath ? '#ffffffcc' : '#64748b'}
        >
          {room.department}
        </text>
      </g>
    );
  });

  // ── CORRIDOR BAND (wide path) ──
  // Group corridor edges and draw them as wide semi-transparent bands
  const corridorBands = floor.edges
    .filter(e => {
      const from = floor.nodes.find(n => n.id === e.from);
      const to = floor.nodes.find(n => n.id === e.to);
      return from && to && (from.type === 'corridor' || to.type === 'corridor');
    })
    .map((edge, i) => {
      const from = floor.nodes.find(n => n.id === edge.from)!;
      const to = floor.nodes.find(n => n.id === edge.to)!;
      const isHighlighted = pathSet.has(edge.from) && pathSet.has(edge.to);
      return (
        <line
          key={`corridor-${i}`}
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke={isHighlighted ? '#3b82f6' : '#94a3b8'}
          strokeWidth={isHighlighted ? 6 : 18}
          strokeLinecap="round"
          opacity={isHighlighted ? 0.9 : 0.12}
        />
      );
    });

  // ── NORMAL EDGES (non-corridor connections) ──
  const normalEdges = floor.edges
    .filter(e => {
      const from = floor.nodes.find(n => n.id === e.from);
      const to = floor.nodes.find(n => n.id === e.to);
      return from && to && from.type !== 'corridor' && to.type !== 'corridor';
    })
    .map((edge, i) => {
      const from = floor.nodes.find(n => n.id === edge.from)!;
      const to = floor.nodes.find(n => n.id === edge.to)!;
      const isHighlighted = pathSet.has(edge.from) && pathSet.has(edge.to);
      return (
        <line
          key={`normal-${i}`}
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke={isHighlighted ? '#3b82f6' : '#94a3b8'}
          strokeWidth={isHighlighted ? 5 : 3}
          strokeLinecap="round"
          opacity={isHighlighted ? 1 : 0.3}
        />
      );
    });

  // ── PATH HIGHLIGHT ──
  const pathLine = highlightedPath.length > 1 ? (() => {
    const points = highlightedPath
      .map(id => floor.nodes.find(n => n.id === id))
      .filter((n): n is MapNode => n !== undefined)
      .map(n => `${n.x},${n.y}`)
      .join(' ');
    if (!points) return null;
    return (
      <>
        <polyline
          points={points}
          fill="none"
          stroke="#3b82f6"
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.1}
        />
        <polyline
          points={points}
          fill="none"
          stroke="#3b82f6"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.85}
          strokeDasharray="12,8"
        >
          <animate attributeName="stroke-dashoffset" from="40" to="0" dur="1.2s" repeatCount="indefinite" />
        </polyline>
      </>
    );
  })() : null;

  // ── SPECIAL NODES (elevator, stairs, entrance, area) ──
  const specialElements = specialNodes.map(node => {
    const isOnPath = pathSet.has(node.id);
    const isSelected = node.id === selectedNode;

    let bg = '#e2e8f0';
    let border = '#94a3b8';
    let textColor = '#475569';
    let r = 22;

    if (node.type === 'entrance') { bg = '#dcfce7'; border = '#22c55e'; textColor = '#15803d'; r = 26; }
    else if (node.type === 'elevator') { bg = '#ede9fe'; border = '#8b5cf6'; textColor = '#6d28d9'; r = 24; }
    else if (node.type === 'stairs') { bg = '#fef3c7'; border = '#f59e0b'; textColor = '#b45309'; r = 24; }
    else if (node.type === 'area') { bg = '#ecfeff'; border = '#06b6d4'; textColor = '#0e7490'; r = 24; }

    if (isOnPath) { bg = '#fef2f2'; border = '#ef4444'; textColor = '#dc2626'; }
    if (isSelected) { bg = '#fef9c3'; border = '#eab308'; textColor = '#a16207'; }

    return (
      <g key={node.id}>
        <rect
          x={node.x - r}
          y={node.y - r * 0.6}
          width={r * 2}
          height={r * 1.2}
          rx={8}
          fill={bg}
          stroke={border}
          strokeWidth={2}
        />
        {node.icon && (
          <text x={node.x} y={node.y - 2} textAnchor="middle" dominantBaseline="middle" fontSize={16}>
            {node.icon}
          </text>
        )}
        <text x={node.x} y={node.y + 14} textAnchor="middle" fontSize={9} fontWeight="600" fill={textColor}>
          {node.name}
        </text>
      </g>
    );
  });

  // ── ROOM DOOR NODES (small dots at room entrances) ──
  const doorNodes = roomNodes.map(node => {
    const isOnPath = pathSet.has(node.id);
    const isSelected = node.id === selectedNode;
    const isClickable = true;

    return (
      <g
        key={node.id}
        onClick={() => isClickable && onNodeClick(node.id)}
        style={{ cursor: 'pointer' }}
      >
        {isOnPath && (
          <circle cx={node.x} cy={node.y} r={12} fill="none" stroke="#ef4444" strokeWidth={2} opacity={0.4}>
            <animate attributeName="r" from="8" to="18" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" from="0.5" to="0" dur="1.5s" repeatCount="indefinite" />
          </circle>
        )}
        <circle
          cx={node.x}
          cy={node.y}
          r={isSelected ? 10 : isOnPath ? 9 : 7}
          fill={isSelected ? '#fbbf24' : isOnPath ? '#ef4444' : '#3b82f6'}
          stroke={isSelected ? '#f59e0b' : isOnPath ? '#dc2626' : '#2563eb'}
          strokeWidth={2}
        />
        {node.icon && (
          <text x={node.x} y={node.y + 1} textAnchor="middle" dominantBaseline="middle" fontSize={10}>
            {node.icon}
          </text>
        )}
      </g>
    );
  });

  return (
    <div className="relative">
      <div className="absolute top-3 left-3 z-10 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-md text-sm font-semibold text-gray-700 border border-gray-200">
        {floor.name}
      </div>

      <svg
        viewBox={`0 0 ${floor.width} ${floor.height}`}
        className="w-full h-auto bg-slate-50 rounded-xl border border-gray-200 shadow-sm"
        style={{ maxHeight: '480px' }}
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e7eb" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Building outline */}
        <rect x="20" y="20" width={floor.width - 40} height={floor.height - 40} rx={12} fill="none" stroke="#94a3b8" strokeWidth={2} strokeDasharray="10,5" />

        {/* Layer 1: Corridor bands (wide background paths) */}
        {corridorBands}

        {/* Layer 2: Normal edges */}
        {normalEdges}

        {/* Layer 3: Path highlight */}
        {pathLine}

        {/* Layer 4: Room boxes */}
        {roomBoxes}

        {/* Layer 5: Special nodes (elevator, stairs, entrance) */}
        {specialElements}

        {/* Layer 6: Door nodes (clickable) */}
        {doorNodes}

        {/* Legend */}
        <g transform="translate(40, 555)">
          <rect x={-5} y={-10} width={680} height={22} rx={4} fill="white" opacity={0.8} />
          <circle cx={0} cy={0} r={5} fill="#22c55e" />
          <text x={10} y={4} fontSize={10} fill="#64748b">Cổng</text>
          <circle cx={50} cy={0} r={5} fill="#8b5cf6" />
          <text x={60} y={4} fontSize={10} fill="#64748b">Thang máy</text>
          <circle cx={120} cy={0} r={5} fill="#f59e0b" />
          <text x={130} y={4} fontSize={10} fill="#64748b">Cầu thang</text>
          <circle cx={190} cy={0} r={5} fill="#3b82f6" />
          <text x={200} y={4} fontSize={10} fill="#64748b">Phòng</text>
          <line x1={240} y1={0} x2={265} y2={0} stroke="#3b82f6" strokeWidth={4} strokeDasharray="6,4" />
          <text x={270} y={4} fontSize={10} fill="#64748b">Đường đi</text>
          <rect x={320} y={-6} width={30} height={12} rx={3} fill="#94a3b8" opacity={0.15} />
          <text x={355} y={4} fontSize={10} fill="#64748b">Hành lang</text>
        </g>
      </svg>
    </div>
  );
};
