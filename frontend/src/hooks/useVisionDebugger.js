import { useState } from 'react';
import visionAPI from '../services/api';

export default function useVisionDebugger() {
  const [heatmap, setHeatmap] = useState(null);
  const [isGeneratingHeatmap, setIsGeneratingHeatmap] = useState(false);
  const [error, setError] = useState(null);

  const generateHeatmap = async (imageFile, prompt) => {
    setIsGeneratingHeatmap(true);
    setError(null);
    try {
      const result = await visionAPI.generateHeatmap(imageFile, prompt);
      setHeatmap(result.heatmap);
    } catch (err) {
      setError('Failed to generate heatmap');
      console.error(err);
    } finally {
      setIsGeneratingHeatmap(false);
    }
  };

  return {
    heatmap,
    isGeneratingHeatmap,
    generateHeatmap,
    error,
    setHeatmap,
    setError,
  };
}
