export type NodeType = 'root' | 'page' | 'feature' | 'modal' | 'component' | 'external';

export interface IANode {
  name: string;
  type: NodeType;
  path?: string;
  children?: IANode[];
}

export interface LayoutNode {
  name: string;
  type: NodeType;
  path?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  children: LayoutNode[];
}

export interface LayoutConfig {
  nodeWidth: number;
  nodeHeight: number;
  hGap: number;
  vGap: number;
}

export interface PluginMessage {
  type: 'generate';
  data: IANode;
  config: LayoutConfig;
}

export const DEFAULT_CONFIG: LayoutConfig = {
  nodeWidth: 200,
  nodeHeight: 60,
  hGap: 40,
  vGap: 80,
};
