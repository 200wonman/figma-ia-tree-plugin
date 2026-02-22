import { IANode, LayoutNode, LayoutConfig } from './types';

let leafCounter = 0;

export function buildLayoutTree(
  node: IANode,
  config: LayoutConfig,
  depth: number = 0
): LayoutNode {
  const layoutNode: LayoutNode = {
    name: node.name,
    type: node.type,
    path: node.path,
    x: 0,
    y: depth * (config.nodeHeight + config.vGap),
    width: config.nodeWidth,
    height: config.nodeHeight,
    children: [],
  };

  if (node.children && node.children.length > 0) {
    layoutNode.children = node.children.map((child) =>
      buildLayoutTree(child, config, depth + 1)
    );
  }

  return layoutNode;
}

// Pass 1: Post-order traversal to assign X coordinates
function assignX(node: LayoutNode, config: LayoutConfig): void {
  if (node.children.length === 0) {
    // Leaf node: place sequentially
    node.x = leafCounter * (config.nodeWidth + config.hGap);
    leafCounter++;
    return;
  }

  // Process children first (post-order)
  for (const child of node.children) {
    assignX(child, config);
  }

  // Parent centered over its children
  const firstChild = node.children[0];
  const lastChild = node.children[node.children.length - 1];
  node.x = (firstChild.x + lastChild.x) / 2;
}

// Pass 2: Normalize so the leftmost node starts at x=0
function normalizePositions(node: LayoutNode, offsetX: number): void {
  node.x -= offsetX;
  for (const child of node.children) {
    normalizePositions(child, offsetX);
  }
}

function findMinX(node: LayoutNode): number {
  let min = node.x;
  for (const child of node.children) {
    min = Math.min(min, findMinX(child));
  }
  return min;
}

export function calculatePositions(
  root: LayoutNode,
  config: LayoutConfig
): LayoutNode {
  leafCounter = 0;
  assignX(root, config);

  const minX = findMinX(root);
  if (minX !== 0) {
    normalizePositions(root, minX);
  }

  return root;
}

export function computeLayout(data: IANode, config: LayoutConfig): LayoutNode {
  const tree = buildLayoutTree(data, config);
  return calculatePositions(tree, config);
}

export function countNodes(node: LayoutNode): number {
  let count = 1;
  for (const child of node.children) {
    count += countNodes(child);
  }
  return count;
}
