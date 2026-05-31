import type { MapNode, Edge, NavigationResult, Direction, FloorData } from '../data/types';

// ============================================================
// GRAPH: Merge all floors into one graph for cross-floor routing
// ============================================================
export class HospitalGraph {
  private nodes: Map<string, MapNode> = new Map();
  private adjacency: Map<string, { nodeId: string; distance: number }[]> = new Map();

  constructor(floors: FloorData[], crossEdges: Edge[]) {
    // Add all nodes from all floors
    for (const floor of floors) {
      for (const node of floor.nodes) {
        this.nodes.set(node.id, node);
      }
      for (const edge of floor.edges) {
        this.addEdge(edge.from, edge.to, edge.distance);
      }
    }
    // Add cross-floor edges (elevator/stairs)
    for (const edge of crossEdges) {
      this.addEdge(edge.from, edge.to, edge.distance);
    }
  }

  private addEdge(from: string, to: string, distance: number) {
    if (!this.adjacency.has(from)) this.adjacency.set(from, []);
    if (!this.adjacency.has(to)) this.adjacency.set(to, []);
    this.adjacency.get(from)!.push({ nodeId: to, distance });
    this.adjacency.get(to)!.push({ nodeId: from, distance });
  }

  getNode(id: string): MapNode | undefined {
    return this.nodes.get(id);
  }

  getAllNodes(): MapNode[] {
    return Array.from(this.nodes.values());
  }

  getNodesByFloor(floor: number): MapNode[] {
    return Array.from(this.nodes.values()).filter(n => n.floor === floor);
  }

  // ============================================================
  // DIJKSTRA'S ALGORITHM
  // ============================================================
  findPath(startId: string, endId: string): NavigationResult | null {
    const distances: Map<string, number> = new Map();
    const previous: Map<string, string | null> = new Map();
    const visited: Set<string> = new Set();

    // Init
    for (const nodeId of this.nodes.keys()) {
      distances.set(nodeId, Infinity);
      previous.set(nodeId, null);
    }
    distances.set(startId, 0);

    // Priority queue (simple array-based)
    const queue: { nodeId: string; dist: number }[] = [{ nodeId: startId, dist: 0 }];

    while (queue.length > 0) {
      // Find min distance node
      queue.sort((a, b) => a.dist - b.dist);
      const current = queue.shift()!;
      const currentId = current.nodeId;

      if (visited.has(currentId)) continue;
      visited.add(currentId);

      if (currentId === endId) break;

      const neighbors = this.adjacency.get(currentId) || [];
      for (const neighbor of neighbors) {
        if (visited.has(neighbor.nodeId)) continue;
        const newDist = distances.get(currentId)! + neighbor.distance;
        if (newDist < distances.get(neighbor.nodeId)!) {
          distances.set(neighbor.nodeId, newDist);
          previous.set(neighbor.nodeId, currentId);
          queue.push({ nodeId: neighbor.nodeId, dist: newDist });
        }
      }
    }

    // Reconstruct path
    if (distances.get(endId) === Infinity) return null;

    const path: string[] = [];
    let current: string | null = endId;
    while (current !== null) {
      path.unshift(current);
      current = previous.get(current)!;
    }

    return {
      path,
      distance: distances.get(endId)!,
      directions: this.generateDirections(path),
    };
  }

  // ============================================================
  // GENERATE TURN-BY-TURN DIRECTIONS
  // ============================================================
  private generateDirections(path: string[]): Direction[] {
    const directions: Direction[] = [];

    for (let i = 0; i < path.length; i++) {
      const node = this.nodes.get(path[i])!;
      const prevNode = i > 0 ? this.nodes.get(path[i - 1])! : null;

      let instruction = '';
      let icon = node.icon || '📍';

      if (i === 0) {
        instruction = `Bắt đầu tại: ${node.name}`;
        icon = '🚩';
      } else if (i === path.length - 1) {
        instruction = `Đến nơi: ${node.name}`;
        icon = '📍';
      } else if (node.type === 'elevator') {
        if (prevNode && prevNode.floor !== node.floor) {
          instruction = node.floor > prevNode.floor
            ? `Lên tầng ${node.floor} bằng thang máy`
            : `Xuống tầng ${node.floor} bằng thang máy`;
        } else {
          instruction = `Đi đến thang máy`;
        }
        icon = '🛗';
      } else if (node.type === 'stairs') {
        if (prevNode && prevNode.floor !== node.floor) {
          instruction = node.floor > prevNode.floor
            ? `Lên tầng ${node.floor} bằng cầu thang`
            : `Xuống tầng ${node.floor} bằng cầu thang`;
        } else {
          instruction = `Đi đến cầu thang`;
        }
        icon = '🪜';
      } else if (node.type === 'corridor') {
        if (prevNode) {
          const dx = node.x - prevNode.x;
          if (dx > 50) instruction = 'Rẽ phải';
          else if (dx < -50) instruction = 'Rẽ trái';
          else instruction = 'Đi thẳng';
        }
        icon = '➡️';
      } else if (node.type === 'area') {
        instruction = `Qua ${node.name}`;
        icon = node.icon || '🏛️';
      } else {
        instruction = `Đi qua ${node.name}`;
      }

      // Calculate distance to next node
      const nextNode = i < path.length - 1 ? this.nodes.get(path[i + 1])! : null;
      const dist = nextNode
        ? Math.round(Math.sqrt(
            Math.pow(nextNode.x - node.x, 2) + Math.pow(nextNode.y - node.y, 2)
          ) * 0.3) // scale factor to meters
        : 0;

      directions.push({
        instruction,
        distance: dist,
        nodeId: path[i],
        icon,
      });
    }

    return directions;
  }
}
