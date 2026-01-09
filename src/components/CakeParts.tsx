import React from 'react';
import { CakeLayer } from '../types';

interface CakePartsProps {
  layers: { topper: CakeLayer; middle: CakeLayer; base: CakeLayer };
}

const CakeParts: React.FC<CakePartsProps> = ({ layers }) => {
  const renderLayer = (layer: CakeLayer, zIndex: number) => {
    const { transform, svgContent, imgSrc } = layer;
    const style = {
      transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
      zIndex,
      marginBottom: '-3rem',
    };

    return (
      <div key={layer.id} className="relative" style={style}>
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={layer.name}
            className="object-contain"
            style={{ maxWidth: '100%', maxHeight: '100%' }}
          />
        ) : (
          <div
            dangerouslySetInnerHTML={{ __html: svgContent }}
            className="object-contain"
          />
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center">
      {/* 3D 堆叠顺序：Top Layer (z-index: 30) -> Middle Layer (z-index: 20) -> Base Layer (z-index: 10) */}
      {renderLayer(layers.topper, 30)}
      {renderLayer(layers.middle, 20)}
      {renderLayer(layers.base, 10)}
    </div>
  );
};

export default CakeParts;