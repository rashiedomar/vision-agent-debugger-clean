export default function HeatmapOverlay({ originalImage, heatmapImage, opacity = 0.6 }) {
  return (
    <div className="relative w-full">
      {/* Original Image */}
      <img src={originalImage} alt="Original" className="w-full h-auto" />
      {/* Heatmap Overlay */}
      {heatmapImage && (
        <img
          src={heatmapImage}
          alt="Attention Heatmap"
          className="absolute top-0 left-0 w-full h-auto"
          style={{ opacity, pointerEvents: 'none' }}
        />
      )}
    </div>
  );
}
