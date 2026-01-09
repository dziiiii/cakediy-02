export interface LayerTransform {
  scale: number;
  x: number;
  y: number;
}

export interface CakeLayer {
  id: string;
  name: string;
  type: 'topper' | 'middle' | 'base';
  svgContent: string;
  imgSrc?: string;
  transform: LayerTransform;
  isEmpty?: boolean; // 新增：标记图层是否为空
}

export interface CakeData {
  topper: CakeLayer;
  middle: CakeLayer;
  base: CakeLayer;
}
