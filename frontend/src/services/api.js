import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8000',
});

const visionAPI = {
  async generateHeatmap(imageFile, prompt) {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('prompt', prompt);
    const response = await apiClient.post('/api/generate-heatmap', formData);
    return response.data;
  },
};

export default visionAPI;
