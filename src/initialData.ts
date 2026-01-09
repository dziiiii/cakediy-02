import { CakeData } from './types';
import { TOPPERS, MIDDLE_LAYERS, BASE_LAYERS } from './constants';

export const initialData: CakeData = {
  topper: {
    id: TOPPERS[0].id,
    name: TOPPERS[0].name,
    type: 'topper',
    svgContent: TOPPERS[0].svgContent,
    transform: {
      scale: 0.9,
      x: 0,
      y: 0
    }
  },
  middle: {
    id: MIDDLE_LAYERS[0].id,
    name: MIDDLE_LAYERS[0].name,
    type: 'middle',
    svgContent: MIDDLE_LAYERS[0].svgContent,
    transform: {
      scale: 1.0,
      x: 0,
      y: 0
    }
  },
  base: {
    id: BASE_LAYERS[0].id,
    name: BASE_LAYERS[0].name,
    type: 'base',
    svgContent: BASE_LAYERS[0].svgContent,
    transform: {
      scale: 1.0,
      x: 0,
      y: 0
    }
  }
};
