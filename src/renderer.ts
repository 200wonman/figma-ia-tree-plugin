import { LayoutNode } from './types';
import {
  NODE_STYLES,
  CONNECTOR_COLOR,
  CONNECTOR_WEIGHT,
  FONT_FAMILY,
  FONT_SIZE_NAME,
  FONT_SIZE_PATH,
} from './styles';

const isFigJam = figma.editorType === 'figjam';

// ============================================================
// Shared
// ============================================================

async function loadFontsSafe(): Promise<void> {
  const styles = ['Regular', 'Medium', 'Bold'];
  for (const style of styles) {
    try {
      await figma.loadFontAsync({ family: FONT_FAMILY, style });
    } catch (_) {
      // Font style may not be available
    }
  }
}

// ============================================================
// Figma renderer (existing logic)
// ============================================================

function createNodeFrame(node: LayoutNode): FrameNode {
  const style = NODE_STYLES[node.type];
  const frame = figma.createFrame();

  frame.name = node.name;
  frame.x = node.x;
  frame.y = node.y;
  frame.resize(node.width, node.height);
  frame.cornerRadius = style.cornerRadius;

  // Fill
  frame.fills = [{ type: 'SOLID', color: style.fill }];

  // Stroke
  frame.strokes = [{ type: 'SOLID', color: style.stroke }];
  frame.strokeWeight = style.strokeWeight;
  frame.strokeAlign = 'INSIDE';

  // Auto layout for centering text
  frame.layoutMode = 'VERTICAL';
  frame.primaryAxisAlignItems = 'CENTER';
  frame.counterAxisAlignItems = 'CENTER';
  frame.itemSpacing = 2;
  frame.paddingLeft = 12;
  frame.paddingRight = 12;
  frame.paddingTop = 8;
  frame.paddingBottom = 8;

  // Name text
  const nameText = figma.createText();
  nameText.characters = node.name;
  nameText.fontSize = FONT_SIZE_NAME;
  nameText.fontName = { family: FONT_FAMILY, style: node.type === 'root' ? 'Bold' : 'Regular' };
  nameText.fills = [{ type: 'SOLID', color: style.textColor }];
  nameText.textAlignHorizontal = 'CENTER';
  nameText.textAutoResize = 'WIDTH_AND_HEIGHT';
  frame.appendChild(nameText);

  // Path text (if exists)
  if (node.path) {
    const pathText = figma.createText();
    pathText.characters = node.path;
    pathText.fontSize = FONT_SIZE_PATH;
    pathText.fontName = { family: FONT_FAMILY, style: 'Regular' };
    pathText.fills = [{
      type: 'SOLID',
      color: {
        r: style.textColor.r * 0.7 + 0.3,
        g: style.textColor.g * 0.7 + 0.3,
        b: style.textColor.b * 0.7 + 0.3,
      },
    }];
    pathText.textAlignHorizontal = 'CENTER';
    pathText.textAutoResize = 'WIDTH_AND_HEIGHT';
    pathText.opacity = 0.7;
    frame.appendChild(pathText);
  }

  return frame;
}

function createOrthogonalConnector(
  parentNode: LayoutNode,
  childNode: LayoutNode
): VectorNode {
  const startX = parentNode.x + parentNode.width / 2;
  const startY = parentNode.y + parentNode.height;
  const endX = childNode.x + childNode.width / 2;
  const endY = childNode.y;
  const midY = startY + (endY - startY) / 2;

  const pathData = `M ${startX} ${startY} L ${startX} ${midY} L ${endX} ${midY} L ${endX} ${endY}`;

  const vector = figma.createVector();
  vector.name = `${parentNode.name} → ${childNode.name}`;
  vector.vectorPaths = [{
    windingRule: 'NONZERO',
    data: pathData,
  }];
  vector.fills = [];
  vector.strokes = [{ type: 'SOLID', color: CONNECTOR_COLOR }];
  vector.strokeWeight = CONNECTOR_WEIGHT;
  vector.strokeCap = 'ROUND';
  vector.strokeJoin = 'ROUND';

  return vector;
}

function renderNodeRecursiveFigma(
  node: LayoutNode,
  parentFrame: FrameNode | GroupNode
): void {
  const frame = createNodeFrame(node);
  parentFrame.appendChild(frame);

  for (const child of node.children) {
    const connector = createOrthogonalConnector(node, child);
    parentFrame.appendChild(connector);
    renderNodeRecursiveFigma(child, parentFrame);
  }
}

async function renderTreeFigma(root: LayoutNode): Promise<SceneNode> {
  await loadFontsSafe();

  const container = figma.createFrame();
  container.name = `IA Tree: ${root.name}`;
  container.fills = [];

  renderNodeRecursiveFigma(root, container);

  // Resize container to fit all children
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const child of container.children) {
    const bounds = child.absoluteBoundingBox;
    if (bounds) {
      minX = Math.min(minX, bounds.x);
      minY = Math.min(minY, bounds.y);
      maxX = Math.max(maxX, bounds.x + bounds.width);
      maxY = Math.max(maxY, bounds.y + bounds.height);
    }
  }

  const padding = 120;
  container.resize(
    maxX - minX + padding * 2,
    maxY - minY + padding * 2
  );

  for (const child of container.children) {
    child.x = child.x + padding;
    child.y = child.y + padding;
  }

  return container;
}

// ============================================================
// FigJam renderer
// ============================================================

function createNodeFigJam(node: LayoutNode): ShapeWithTextNode {
  const style = NODE_STYLES[node.type];
  const shape = figma.createShapeWithText();
  shape.shapeType = 'ROUNDED_RECTANGLE';
  shape.name = node.name;
  shape.x = node.x;
  shape.y = node.y;
  // ShapeWithText has built-in padding, so increase size
  const extraHeight = node.path ? 28 : 10;
  shape.resize(node.width + 40, node.height + extraHeight);

  shape.fills = [{ type: 'SOLID', color: style.fill }];
  shape.strokes = [{ type: 'SOLID', color: style.stroke }];
  shape.strokeWeight = style.strokeWeight;
  shape.cornerRadius = style.cornerRadius;

  // Text
  const displayText = node.path ? node.name + '\n' + node.path : node.name;
  shape.text.characters = displayText;
  shape.text.fills = [{ type: 'SOLID', color: style.textColor }];
  shape.text.textAlignHorizontal = 'CENTER';

  return shape;
}

function createConnectorFigJam(
  parentShape: ShapeWithTextNode,
  childShape: ShapeWithTextNode
): ConnectorNode {
  const connector = figma.createConnector();
  connector.connectorStart = {
    endpointNodeId: parentShape.id,
    magnet: 'BOTTOM',
  };
  connector.connectorEnd = {
    endpointNodeId: childShape.id,
    magnet: 'TOP',
  };
  connector.strokes = [{ type: 'SOLID', color: CONNECTOR_COLOR }];
  connector.strokeWeight = CONNECTOR_WEIGHT;

  return connector;
}

interface FigJamRenderResult {
  shape: ShapeWithTextNode;
  allNodes: SceneNode[];
}

function renderNodeRecursiveFigJam(node: LayoutNode): FigJamRenderResult {
  const shape = createNodeFigJam(node);
  const allNodes: SceneNode[] = [shape];

  for (const child of node.children) {
    const childResult = renderNodeRecursiveFigJam(child);
    const connector = createConnectorFigJam(shape, childResult.shape);
    allNodes.push(connector);
    allNodes.push(...childResult.allNodes);
  }

  return { shape, allNodes };
}

// Compute bounds from layout tree (reliable, no dependency on Figma render state)
function computeLayoutBounds(node: LayoutNode): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = node.x;
  let minY = node.y;
  let maxX = node.x + node.width;
  let maxY = node.y + node.height;

  for (const child of node.children) {
    const cb = computeLayoutBounds(child);
    minX = Math.min(minX, cb.minX);
    minY = Math.min(minY, cb.minY);
    maxX = Math.max(maxX, cb.maxX);
    maxY = Math.max(maxY, cb.maxY);
  }

  return { minX, minY, maxX, maxY };
}

async function renderTreeFigJam(root: LayoutNode): Promise<SceneNode> {
  await loadFontsSafe();

  const result = renderNodeRecursiveFigJam(root);

  // Compute bounds from layout data
  const bounds = computeLayoutBounds(root);
  const padding = 120;
  const sectionWidth = bounds.maxX - bounds.minX + padding * 2;
  const sectionHeight = bounds.maxY - bounds.minY + padding * 2;

  // Create section first with proper size
  const section = figma.createSection();
  section.name = `IA Tree: ${root.name}`;
  section.resizeWithoutConstraints(sectionWidth, sectionHeight);

  // Append nodes and offset positions for padding
  for (const node of result.allNodes) {
    node.x = node.x - bounds.minX + padding;
    node.y = node.y - bounds.minY + padding;
    section.appendChild(node);
  }

  return section;
}

// ============================================================
// Public API
// ============================================================

export async function renderTree(root: LayoutNode): Promise<SceneNode> {
  if (isFigJam) {
    return renderTreeFigJam(root);
  }
  return renderTreeFigma(root);
}
