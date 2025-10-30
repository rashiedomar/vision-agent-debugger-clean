import { useState } from 'react';
import ImageUploader from './ImageUploader';
import HeatmapOverlay from './HeatmapOverlay';
import useVisionDebugger from '../hooks/useVisionDebugger';

export default function VisionDebugger() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [heatmapPrompt, setHeatmapPrompt] = useState('');

  const {
    heatmap,
    isGeneratingHeatmap,
    generateHeatmap,
    error
  } = useVisionDebugger();

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="mb-8">
        <ImageUploader image={selectedImage} setImage={setSelectedImage} />
      </div>
      {/* Heatmap Generation Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">🔥 Generate Attention Heatmap</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              What should the AI focus on?
            </label>
            <input
              type="text"
              value={heatmapPrompt}
              onChange={e => setHeatmapPrompt(e.target.value)}
              placeholder="e.g., 'red cars', 'faces', 'text'"
              className="w-full px-4 py-2 border rounded-lg"
            />
          </div>
          <button
            onClick={() =>
              selectedImage && generateHeatmap(selectedImage.file, heatmapPrompt)
            }
            disabled={!selectedImage || !heatmapPrompt || isGeneratingHeatmap}
            className="w-full bg-gradient-to-r from-red-500 to-orange-500 text-white py-3 rounded-lg font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {isGeneratingHeatmap ? 'Generating Heatmap...' : '🔥 Generate Heatmap'}
          </button>
        </div>
        {/* Display Heatmap */}
        {error && (
          <div className="mt-4 text-red-600">{error}</div>
        )}
        {heatmap && selectedImage && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-3">Attention Heatmap:</h3>
            <HeatmapOverlay
              originalImage={selectedImage.preview}
              heatmapImage={heatmap}
              opacity={0.6}
            />
            <p className="text-sm text-gray-600 mt-2">
              🔴 Red = High Attention | 🔵 Blue = Low Attention
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
