import React, { useState, useEffect } from 'react';
import { Database, Trash2, Check, RotateCcw, EyeOff, Eye } from 'lucide-react';
import CakeParts from './components/CakeParts';
import { CakeData } from './types';
import { initialData } from './initialData';
import { TOPPERS, MIDDLE_LAYERS, BASE_LAYERS } from './constants';

// 定义组件类型
interface ComponentItem {
  id: string;
  name: string;
  svgContent: string;
}

// 定义组件集合类型
interface ComponentsType {
  topper: ComponentItem[];
  middle: ComponentItem[];
  base: ComponentItem[];
}

const STORAGE_KEY = 'happy-cake-builder-draft';
const COMPONENTS_STORAGE_KEY = 'happy-cake-builder-components';

const App: React.FC = () => {
  // 初始化组件数据：优先从 localStorage 加载，否则使用默认数据
  const initializeComponents = () => {
    try {
      const savedComponents = localStorage.getItem(COMPONENTS_STORAGE_KEY);
      if (savedComponents) {
        return JSON.parse(savedComponents);
      }
    } catch (error) {
      console.error('Failed to load saved components:', error);
    }
    return {
      topper: TOPPERS,
      middle: MIDDLE_LAYERS,
      base: BASE_LAYERS
    };
  };

  // 初始化状态：优先从 localStorage 加载，否则使用初始数据
  const initializeData = (): CakeData => {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        // 验证数据结构是否完整
        if (parsedData.topper && parsedData.middle && parsedData.base) {
          console.log('Loaded data from localStorage');
          return parsedData;
        }
      }
    } catch (error) {
      console.error('Failed to load saved data:', error);
    }
    console.log('Using initial data');
    return initialData;
  };

  // 状态管理
  const [cakeData, setCakeData] = useState<CakeData>(initializeData);
  const [selectedLayer, setSelectedLayer] = useState<'topper' | 'middle' | 'base'>('topper');
  const [showDeveloperMode, setShowDeveloperMode] = useState(false);
  const [collapsedLayers, setCollapsedLayers] = useState<Record<string, boolean>>({
    topper: false,
    middle: false,
    base: false
  });
  // 动态管理组件列表
  const [components, setComponents] = useState<ComponentsType>(initializeComponents());
  // 文件输入引用，用于批量上传
  const fileInputRefs = {
    topper: React.createRef<HTMLInputElement>(),
    middle: React.createRef<HTMLInputElement>(),
    base: React.createRef<HTMLInputElement>()
  };

  // 保存蛋糕数据到 localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cakeData));
      console.log('Data saved to localStorage');
    } catch (error) {
      console.error('Failed to save data to localStorage:', error);
    }
  }, [cakeData]);

  // 保存组件数据到 localStorage
  useEffect(() => {
    try {
      localStorage.setItem(COMPONENTS_STORAGE_KEY, JSON.stringify(components));
      console.log('Components saved to localStorage');
    } catch (error) {
      console.error('Failed to save components to localStorage:', error);
    }
  }, [components]);

  // 随机混合底层和中层
  const handleMixBaseAndMiddle = () => {
    const middleComponents = components.middle;
    const baseComponents = components.base;
    
    if (middleComponents.length === 0 || baseComponents.length === 0) return;
    
    const randomMiddle = middleComponents[Math.floor(Math.random() * middleComponents.length)];
    const randomBase = baseComponents[Math.floor(Math.random() * baseComponents.length)];

    setCakeData(prev => ({
      ...prev,
      middle: {
        ...prev.middle,
        id: randomMiddle.id,
        name: randomMiddle.name,
        svgContent: randomMiddle.svgContent,
        imgSrc: undefined,
        isEmpty: false
      },
      base: {
        ...prev.base,
        id: randomBase.id,
        name: randomBase.name,
        svgContent: randomBase.svgContent,
        imgSrc: undefined,
        isEmpty: false
      }
    }));
  };

  // 选择图层
  const handleSelectLayer = (layerType: 'topper' | 'middle' | 'base', layerId: string) => {
    setSelectedLayer(layerType);

    const layerComponents = components[layerType];
    const newLayer = layerComponents.find(layer => layer.id === layerId) || layerComponents[0];

    setCakeData(prev => ({
      ...prev,
      [layerType]: {
        ...prev[layerType],
        id: newLayer.id,
        name: newLayer.name,
        svgContent: newLayer.svgContent,
        imgSrc: undefined,
        isEmpty: false
      }
    }));
  };

  // 删除组件
  const handleDeleteComponent = (layerType: 'topper' | 'middle' | 'base', componentId: string) => {
    setComponents(prev => ({
      ...prev,
      [layerType]: prev[layerType].filter(component => component.id !== componentId)
    }));
    
    // 如果当前选中的组件被删除，切换到第一个可用组件
    const currentLayer = cakeData[layerType];
    if (currentLayer.id === componentId) {
      const layerComponents = components[layerType].filter(component => component.id !== componentId);
      if (layerComponents.length > 0) {
        const firstComponent = layerComponents[0];
        setCakeData(prev => ({
          ...prev,
          [layerType]: {
            ...prev[layerType],
            id: firstComponent.id,
            name: firstComponent.name,
            svgContent: firstComponent.svgContent,
            imgSrc: undefined,
            isEmpty: false
          }
        }));
      }
    }
  };

  // 处理批量上传图片
  const handleBatchUpload = async (event: React.ChangeEvent<HTMLInputElement>, layerType: 'topper' | 'middle' | 'base') => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newComponents = [...components[layerType]];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type !== 'image/png') {
        alert(`File ${file.name} is not a PNG image. Please upload PNG files only.`);
        continue;
      }

      try {
        const compressedImage = await compressImage(file);
        
        // 创建新组件
        const newComponent = {
          id: `${layerType}_${Date.now()}_${i}`,
          name: file.name.replace('.png', ''),
          svgContent: `<svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><image href="${compressedImage}" width="100" height="100"/></svg>`
        };
        
        newComponents.push(newComponent);
      } catch (error) {
        console.error(`Failed to upload ${file.name}:`, error);
        alert(`Failed to upload ${file.name}. Please try again.`);
      }
    }
    
    setComponents(prev => ({
      ...prev,
      [layerType]: newComponents
    }));
    
    // 清空文件输入
    event.target.value = '';
  };

  // 更新图层变换参数
  const handleUpdateTransform = (property: 'scale' | 'x' | 'y', value: number) => {
    setCakeData(prev => ({
      ...prev,
      [selectedLayer]: {
        ...prev[selectedLayer],
        transform: {
          ...prev[selectedLayer].transform,
          [property]: value
        }
      }
    }));
  };

  // 重置图层位置
  const handleResetTransform = () => {
    setCakeData(prev => ({
      ...prev,
      [selectedLayer]: {
        ...prev[selectedLayer],
        transform: {
          scale: 1.0,
          x: 0,
          y: 0
        }
      }
    }));
  };

  // 图片压缩和上传
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxSize = 300;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context not available'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/png', 0.8));
        };
        img.onerror = () => reject(new Error('Image load failed'));
        img.src = event.target?.result as string;
      };
      reader.onerror = () => reject(new Error('File read failed'));
      reader.readAsDataURL(file);
    });
  };

  // 处理图片上传
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>, layerType: 'topper' | 'middle' | 'base') => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 检查文件类型
    if (file.type !== 'image/png') {
      alert('Please upload a PNG image file.');
      return;
    }

    try {
      const compressedImage = await compressImage(file);
      setCakeData(prev => ({
        ...prev,
        [layerType]: {
          ...prev[layerType],
          imgSrc: compressedImage
        }
      }));
      setSelectedLayer(layerType);
      // 清空文件输入，允许重新选择同一文件
      event.target.value = '';
    } catch (error) {
      console.error('Image upload failed:', error);
      alert('Failed to upload image. Please try again.');
    }
  };

  // 删除图层内容，支持完全清空图层
  const handleDeleteImage = (layerType: 'topper' | 'middle' | 'base') => {
    setCakeData(prev => {
      const currentLayer = prev[layerType];
      
      // 如果当前图层已经是空的，重置到默认状态
      if (currentLayer.isEmpty) {
        const defaultLayer = {
          topper: TOPPERS[0],
          middle: MIDDLE_LAYERS[0],
          base: BASE_LAYERS[0]
        }[layerType];
        
        return {
          ...prev,
          [layerType]: {
            id: defaultLayer.id,
            name: defaultLayer.name,
            type: layerType,
            svgContent: defaultLayer.svgContent,
            transform: {
              scale: 1.0,
              x: 0,
              y: 0
            },
            isEmpty: false
          }
        };
      } else {
        // 否则将图层设为空
        return {
          ...prev,
          [layerType]: {
            id: `${layerType}-empty`,
            name: `${layerType} (Empty)`,
            type: layerType,
            svgContent: '<svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"></svg>',
            transform: {
              scale: 1.0,
              x: 0,
              y: 0
            },
            isEmpty: true
          }
        };
      }
    });
  };

  // 生成开发者配置代码
  const generateDeveloperCode = () => {
    return `import { CakeData } from './types';

export const initialData: CakeData = ${JSON.stringify(cakeData, null, 2)};
`;
  };

  // 复制代码到剪贴板
  const handleCopyCode = () => {
    const code = generateDeveloperCode();
    navigator.clipboard.writeText(code)
      .then(() => alert('Code copied to clipboard!'))
      .catch(err => console.error('Failed to copy code:', err));
  };

  // 切换图层折叠状态
  const toggleLayerCollapse = (layerType: string) => {
    setCollapsedLayers(prev => ({
      ...prev,
      [layerType]: !prev[layerType]
    }));
  };

  // 渲染图层选择面板
  const renderLayerPanel = (
    title: string,
    layerType: 'topper' | 'middle' | 'base'
  ) => {
    const currentLayer = cakeData[layerType];
    const isCollapsed = collapsedLayers[layerType];
    const layerComponents = components[layerType];

    return (
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-pink-600">{title}</h3>
          <button
            onClick={() => toggleLayerCollapse(layerType)}
            className="text-pink-500 hover:text-pink-600 transition-colors"
          >
            {isCollapsed ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        </div>

        {!isCollapsed && (
          <>
            {/* 参数调整控件 */}
            <div className="mb-4 p-4 bg-white bg-opacity-60 backdrop-blur-sm rounded-xl shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-gray-700">Size</label>
                <span className="text-sm text-gray-500">
                  {Math.round(currentLayer.transform.scale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={currentLayer.transform.scale}
                onChange={(e) => {
                  // 确保只更新当前面板对应的图层
                  setCakeData(prev => ({
                    ...prev,
                    [layerType]: {
                      ...prev[layerType],
                      transform: {
                        ...prev[layerType].transform,
                        scale: parseFloat(e.target.value)
                      }
                    }
                  }));
                  // 同时更新 selectedLayer，保持UI一致性
                  setSelectedLayer(layerType);
                }}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
              />

              <div className="flex justify-between items-center mb-2 mt-4">
                <label className="text-sm font-medium text-gray-700">Pos X</label>
                <span className="text-sm text-gray-500">
                  {currentLayer.transform.x}px
                </span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                step="1"
                value={currentLayer.transform.x}
                onChange={(e) => {
                  setCakeData(prev => ({
                    ...prev,
                    [layerType]: {
                      ...prev[layerType],
                      transform: {
                        ...prev[layerType].transform,
                        x: parseFloat(e.target.value)
                      }
                    }
                  }));
                  setSelectedLayer(layerType);
                }}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-pink-500"
              />

              <div className="flex justify-between items-center mb-2 mt-4">
                <label className="text-sm font-medium text-gray-700">Pos Y</label>
                <span className="text-sm text-gray-500">
                  {currentLayer.transform.y}px
                </span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                step="1"
                value={currentLayer.transform.y}
                onChange={(e) => {
                  setCakeData(prev => ({
                    ...prev,
                    [layerType]: {
                      ...prev[layerType],
                      transform: {
                        ...prev[layerType].transform,
                        y: parseFloat(e.target.value)
                      }
                    }
                  }));
                  setSelectedLayer(layerType);
                }}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-pink-500 mb-4"
              />

              <button
                onClick={() => {
                  setCakeData(prev => ({
                    ...prev,
                    [layerType]: {
                      ...prev[layerType],
                      transform: {
                        scale: 1.0,
                        x: 0,
                        y: 0
                      }
                    }
                  }));
                  setSelectedLayer(layerType);
                }}
                className="text-xs text-pink-500 hover:text-pink-600 transition-colors"
              >
                Reset Position
              </button>
            </div>

            {/* 批量上传按钮 */}
            <div className="mb-4">
              <label
                htmlFor={`batch-upload-${layerType}`}
                className="block cursor-pointer"
              >
                <input
                  type="file"
                  accept="image/png"
                  onChange={(e) => handleBatchUpload(e, layerType)}
                  className="hidden"
                  multiple
                  id={`batch-upload-${layerType}`}
                  ref={fileInputRefs[layerType]}
                />
                <div
                  className="border-2 border-dashed border-pink-300 rounded-lg p-6 flex flex-col items-center justify-center hover:border-pink-500 hover:bg-pink-50 transition-all mb-4"
                >
                  <div className="text-2xl text-pink-300 mb-2">+</div>
                  <div className="text-pink-500 text-sm">Add PNG</div>
                </div>
              </label>
            </div>

            {/* 图层选择网格 */}
            <div className="grid grid-cols-3 gap-3">
              {layerComponents.map((layer) => (
                <div
                  key={layer.id}
                  className={`relative group p-3 rounded-lg transition-all cursor-pointer ${
                    currentLayer.id === layer.id
                      ? 'border-2 border-pink-500 bg-pink-50'
                      : 'border border-gray-200 hover:border-pink-300'
                  }`}
                  onClick={() => handleSelectLayer(layerType, layer.id)}
                >
                  {/* 选中状态图标 */}
                  {currentLayer.id === layer.id && (
                    <div className="absolute top-2 right-2 bg-pink-500 text-white rounded-full p-1">
                      <Check size={12} />
                    </div>
                  )}

                  {/* 组件删除图标（右上角，始终显示） */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteComponent(layerType, layer.id);
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1"
                    title="Delete this component"
                  >
                    <Trash2 size={12} />
                  </button>

                  {/* 图层预览 */}
                  <div
                    dangerouslySetInnerHTML={{ __html: layer.svgContent }}
                    className="h-24 w-full object-contain flex items-center justify-center"
                  />

                  {/* 图层名称 */}
                  <div className="text-xs text-center text-gray-500 mt-1 truncate">
                    {layer.name}
                  </div>

                  {/* 上传图片后的预览（如果有） */}
                  {currentLayer.imgSrc && currentLayer.id === layer.id && (
                    <div className="absolute inset-0 bg-white bg-opacity-80 flex items-center justify-center rounded-lg">
                      <img
                        src={currentLayer.imgSrc}
                        alt="Uploaded image"
                        className="max-h-20 max-w-20 object-contain"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="bg-pink-50 min-h-screen font-sans">
      {/* 开发者模式按钮 */}
      <button
        onClick={() => setShowDeveloperMode(!showDeveloperMode)}
        className="fixed top-4 right-4 bg-white bg-opacity-80 backdrop-blur-sm p-3 rounded-full shadow-md hover:bg-pink-50 transition-colors z-50"
        title="Developer CMS Mode"
      >
        <Database size={20} className="text-pink-500" />
      </button>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center text-pink-600 mb-8">
          Happy Cake Builder
        </h1>

        {/* 响应式布局：移动端垂直排列，桌面端水平排列 */}
        <div className="flex flex-col md:flex-row gap-8">
          {/* 左侧/上方：蛋糕预览区 */}
          <div className="md:w-3/5 h-[50vh] md:h-[90vh] flex flex-col items-center bg-white bg-opacity-60 backdrop-blur-sm rounded-xl shadow-sm p-8">
            {/* 蛋糕预览容器，增大尺寸 */}
            <div className="flex-grow flex items-center justify-center">
              <div className="transform scale-200">
                <CakeParts layers={cakeData} />
              </div>
            </div>
            
            {/* 随机混合按钮，移到蛋糕下方，避免遮挡 */}
            <div className="w-full flex flex-col items-center py-4 space-y-2">
              <button
                onClick={handleMixBaseAndMiddle}
                className="px-8 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2 shadow-md"
              >
                <RotateCcw size={18} />
                Mix Base & Middle
              </button>
              <p className="text-xs text-gray-500 text-center">*Top layer stays locked during shuffle</p>
            </div>
          </div>

          {/* 右侧/下方：控制面板 */}
          <div className="md:w-2/5 max-h-[90vh] overflow-y-auto bg-white bg-opacity-60 backdrop-blur-sm rounded-xl shadow-sm p-8">
            <h2 className="text-xl font-semibold text-pink-600 mb-6">Customize Layers</h2>

            {/* 图层选择和参数调整 */}
            {renderLayerPanel('1. TOPPER', 'topper')}
            {renderLayerPanel('2. MIDDLE LAYER', 'middle')}
            {renderLayerPanel('3. BASE LAYER', 'base')}
          </div>
        </div>
      </div>

      {/* 开发者数据库模式模态框 */}
      {showDeveloperMode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-pink-600">Developer CMS Mode</h2>
              <p className="text-sm text-gray-500 mt-1">
                Copy this code to your initialData.ts file to save the current configuration
              </p>
            </div>
            <div className="p-6">
              <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{generateDeveloperCode()}</code>
              </pre>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleCopyCode}
                  className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
                >
                  Copy Code to Clipboard
                </button>
                <button
                  onClick={() => setShowDeveloperMode(false)}
                  className="ml-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;