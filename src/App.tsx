import { useState, useMemo, useCallback } from 'react';
import { FloorMap } from './components/FloorMap';
import { NavigationPanel } from './components/NavigationPanel';
import { PatientFlowPanel } from './components/PatientFlowPanel';
import { SearchDepartment } from './components/SearchDepartment';
import { HospitalGraph } from './lib/pathfinding';
import { allFloors, crossFloorEdges, departments, patientFlows } from './data/hospital';
import type { Department, NavigationResult } from './data/types';

type Tab = 'navigate' | 'flow';

function App() {
  const [currentFloor, setCurrentFloor] = useState(1);
  const [startNode, setStartNode] = useState<string | null>('entrance');
  const [endNode, setEndNode] = useState<string | null>(null);
  const [navResult, setNavResult] = useState<NavigationResult | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('navigate');
  const [selectMode, setSelectMode] = useState<'start' | 'end'>('end');

  // Build graph once
  const graph = useMemo(() => new HospitalGraph(allFloors, crossFloorEdges), []);

  // Find path when start/end changes
  const findPath = useCallback((start: string, end: string) => {
    if (!start || !end) {
      setNavResult(null);
      return;
    }
    const result = graph.findPath(start, end);
    setNavResult(result);

    // Auto-switch to the floor of the destination
    if (result && result.path.length > 0) {
      const lastNode = graph.getNode(result.path[result.path.length - 1]);
      if (lastNode) setCurrentFloor(lastNode.floor);
    }
  }, [graph]);

  // Handle node click on map
  const handleNodeClick = (nodeId: string) => {
    if (selectMode === 'start') {
      setStartNode(nodeId);
      setSelectMode('end');
      if (endNode) findPath(nodeId, endNode);
    } else {
      setEndNode(nodeId);
      if (startNode) findPath(startNode, nodeId);
    }
  };

  // Handle department selection from search
  const handleDepartmentSelect = (dept: Department) => {
    setEndNode(dept.nodeId);
    setCurrentFloor(dept.floor);
    if (startNode) findPath(startNode, dept.nodeId);
  };

  // Handle patient flow step navigation
  const handleFlowNavigate = (nodeId: string, floor: number) => {
    setEndNode(nodeId);
    setCurrentFloor(floor);
    if (startNode) findPath(startNode, nodeId);
    setActiveTab('navigate');
  };

  // Clear navigation
  const clearNav = () => {
    setNavResult(null);
    setEndNode(null);
  };

  // Get current floor data
  const currentFloorData = allFloors.find(f => f.level === currentFloor)!;

  // Get highlighted path for current floor
  const pathOnCurrentFloor = useMemo(() => {
    if (!navResult) return [];
    return navResult.path.filter(id => {
      const node = graph.getNode(id);
      return node && node.floor === currentFloor;
    });
  }, [navResult, currentFloor, graph]);

  // Start/End node names
  const startName = startNode ? graph.getNode(startNode)?.name : 'Chưa chọn';
  const endName = endNode ? graph.getNode(endNode)?.name : 'Chưa chọn';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🏥</span>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                Hospigo
              </h1>
              <p className="text-xs text-gray-500">Dẫn đường bệnh viện thông minh</p>
            </div>
          </div>

          {/* Floor selector */}
          <div className="flex items-center gap-2">
            {allFloors.map(f => (
              <button
                key={f.level}
                onClick={() => setCurrentFloor(f.level)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${f.level === currentFloor
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                Tầng {f.level}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4">
        {/* Tab navigation */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('navigate')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2
              ${activeTab === 'navigate'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'
              }`}
          >
            🧭 Chỉ đường
          </button>
          <button
            onClick={() => setActiveTab('flow')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2
              ${activeTab === 'flow'
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-emerald-300'
              }`}
          >
            📋 Quy trình khám
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left: Map */}
          <div className="lg:col-span-2 space-y-4">
            {/* Origin/Destination bar */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-sm">🚩</div>
                  <div>
                    <p className="text-xs text-gray-400">Điểm bắt đầu</p>
                    <p className="text-sm font-medium text-gray-700">{startName}</p>
                  </div>
                </div>
                <span className="text-gray-300">→</span>
                <div className="flex-1 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-sm">📍</div>
                  <div>
                    <p className="text-xs text-gray-400">Điểm đến</p>
                    <p className="text-sm font-medium text-gray-700">{endName}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setSelectMode('start')}
                    className={`px-2 py-1 rounded text-xs ${selectMode === 'start' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
                  >
                    Chọn điểm đầu
                  </button>
                  <button
                    onClick={() => setSelectMode('end')}
                    className={`px-2 py-1 rounded text-xs ${selectMode === 'end' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'}`}
                  >
                    Chọn điểm đến
                  </button>
                </div>
                {navResult && (
                  <button
                    onClick={clearNav}
                    className="px-3 py-1.5 rounded-lg text-xs bg-gray-100 text-gray-500 hover:bg-gray-200"
                  >
                    ✕ Xóa
                  </button>
                )}
              </div>
            </div>

            {/* Floor Map */}
            <FloorMap
              floor={currentFloorData}
              highlightedPath={pathOnCurrentFloor}
              selectedNode={endNode}
              onNodeClick={handleNodeClick}
              currentFloor={currentFloor}
            />

            {/* Quick nav hint */}
            <div className="bg-blue-50 rounded-lg p-3 text-sm text-blue-700 border border-blue-100">
              💡 <strong>Hướng dẫn:</strong> Chọn khoa/phòng cần đến ở panel bên phải, hoặc nhấp trực tiếp lên bản đồ.
              {selectMode === 'start' ? ' (Đang chọn điểm BẮT ĐẦU)' : ' (Đang chọn điểm ĐẾN)'}
            </div>
          </div>

          {/* Right: Sidebar */}
          <div className="space-y-4">
            {/* Search */}
            <SearchDepartment departments={departments} onSelect={handleDepartmentSelect} />

            {/* Tab content */}
            {activeTab === 'navigate' ? (
              <NavigationPanel result={navResult} onClose={clearNav} />
            ) : (
              <PatientFlowPanel flows={patientFlows} onNavigateToStep={handleFlowNavigate} />
            )}

            {/* Quick stats */}
            {navResult && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-2xl font-bold text-blue-600">{navResult.distance}m</p>
                    <p className="text-xs text-gray-500">Khoảng cách</p>
                  </div>
                  <div className="bg-emerald-50 rounded-lg p-3">
                    <p className="text-2xl font-bold text-emerald-600">
                      {Math.ceil(navResult.distance / 80)}p
                    </p>
                    <p className="text-xs text-gray-500">Thời gian đi bộ</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
