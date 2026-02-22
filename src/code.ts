import { PluginMessage } from './types';
import { computeLayout, countNodes } from './layout';
import { renderTree } from './renderer';

figma.showUI(__html__, { width: 380, height: 520 });

let nextX = 0;
let nextY = 0;
let stackDirection: 'vertical' | 'horizontal' | null = null;
let version = 1;

figma.ui.onmessage = async (msg: PluginMessage) => {
  if (msg.type === 'generate') {
    try {
      // Adjust config for FigJam (larger nodes need more spacing)
      const config = msg.config;
      if (figma.editorType === 'figjam') {
        config.nodeWidth = config.nodeWidth + 40;
        config.hGap = Math.max(config.hGap, 60);
        config.vGap = Math.max(config.vGap, 100);
      }

      // Compute layout positions
      const layoutRoot = computeLayout(msg.data, config);
      const nodeCount = countNodes(layoutRoot);

      // Render tree on canvas
      const tree = await renderTree(layoutRoot);

      // Version label in frame name
      tree.name = `IA Tree: ${layoutRoot.name} (v${version})`;
      version++;

      // Determine stack direction from first tree
      if (stackDirection === null) {
        stackDirection = tree.width >= tree.height ? 'vertical' : 'horizontal';
      }

      // Place next to previous tree
      tree.x = nextX;
      tree.y = nextY;
      if (stackDirection === 'vertical') {
        nextY = nextY + Math.ceil(tree.height) + 400;
      } else {
        nextX = nextX + Math.ceil(tree.width) + 400;
      }

      // Center viewport on the generated tree
      figma.viewport.scrollAndZoomIntoView([tree]);

      // Notify UI
      figma.ui.postMessage({ type: 'done', nodeCount });
    } catch (error: any) {
      figma.ui.postMessage({
        type: 'error',
        message: error.message || 'An error occurred while generating the tree.',
      });
    }
  }
};
