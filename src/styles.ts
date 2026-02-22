import { NodeType } from './types';

interface NodeStyle {
  fill: RGB;
  stroke: RGB;
  strokeWeight: number;
  textColor: RGB;
  cornerRadius: number;
}

function rgb(r: number, g: number, b: number): RGB {
  return { r: r / 255, g: g / 255, b: b / 255 };
}

export const NODE_STYLES: Record<NodeType, NodeStyle> = {
  root: {
    fill: rgb(37, 99, 235),
    stroke: rgb(29, 78, 216),
    strokeWeight: 2,
    textColor: rgb(255, 255, 255),
    cornerRadius: 12,
  },
  page: {
    fill: rgb(219, 234, 254),
    stroke: rgb(37, 99, 235),
    strokeWeight: 2,
    textColor: rgb(30, 64, 175),
    cornerRadius: 10,
  },
  feature: {
    fill: rgb(249, 250, 251),
    stroke: rgb(209, 213, 219),
    strokeWeight: 1,
    textColor: rgb(55, 65, 81),
    cornerRadius: 6,
  },
  modal: {
    fill: rgb(255, 237, 213),
    stroke: rgb(251, 146, 60),
    strokeWeight: 2,
    textColor: rgb(154, 52, 18),
    cornerRadius: 8,
  },
  component: {
    fill: rgb(220, 252, 231),
    stroke: rgb(74, 222, 128),
    strokeWeight: 1,
    textColor: rgb(22, 101, 52),
    cornerRadius: 8,
  },
  external: {
    fill: rgb(237, 233, 254),
    stroke: rgb(167, 139, 250),
    strokeWeight: 2,
    textColor: rgb(91, 33, 182),
    cornerRadius: 8,
  },
};

export const CONNECTOR_COLOR: RGB = rgb(148, 163, 184);
export const CONNECTOR_WEIGHT = 2;
export const FONT_FAMILY = 'Inter';
export const FONT_SIZE_NAME = 14;
export const FONT_SIZE_PATH = 11;
