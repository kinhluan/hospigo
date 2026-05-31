export interface Point {
  x: number;
  y: number;
}

export interface MapNode {
  id: string;
  name: string;
  floor: number;
  x: number;
  y: number;
  type: 'room' | 'corridor' | 'elevator' | 'stairs' | 'entrance' | 'counter' | 'area';
  department?: string;
  icon?: string;
}

export interface Edge {
  from: string;
  to: string;
  distance: number; // in meters
}

export interface FloorData {
  level: number;
  name: string;
  width: number;
  height: number;
  nodes: MapNode[];
  edges: Edge[];
  rooms: Room[];
}

export interface Room {
  id: string;
  name: string;
  nodeId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  floor: number;
  department: string;
  color: string;
}

export interface Department {
  id: string;
  name: string;
  floor: number;
  nodeId: string;
  description: string;
  icon: string;
  rooms: string[];
}

export interface PatientFlow {
  id: string;
  name: string;
  description: string;
  steps: FlowStep[];
}

export interface FlowStep {
  id: string;
  title: string;
  description: string;
  location?: string; // nodeId
  floor?: number;
  icon: string;
  optional?: boolean;
}

export interface NavigationResult {
  path: string[];
  distance: number;
  directions: Direction[];
}

export interface Direction {
  instruction: string;
  distance: number;
  nodeId: string;
  icon: string;
}
