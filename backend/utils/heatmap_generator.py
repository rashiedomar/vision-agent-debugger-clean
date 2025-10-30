import torch
import clip
from PIL import Image
import cv2
import numpy as np
import base64
import io

# Only load the model once
_model = None
_preprocess = None

def load_clip():
    global _model, _preprocess
    if _model is None or _preprocess is None:
        _model, _preprocess = clip.load('ViT-B/32', device='cpu')
    return _model, _preprocess

def generate_attention_heatmap(image_path: str, text_prompt: str) -> str:
    model, preprocess = load_clip()
    image = Image.open(image_path).convert('RGB')
    img_w, img_h = image.size
    PATCH = 32  # patch size (ViT-B/32)

    # Preprocess
    image_input = preprocess(image).unsqueeze(0)  # 1x3x224x224
    text_tokens = clip.tokenize([text_prompt])

    with torch.no_grad():
        image_features = model.encode_image(image_input)  # 1x512
        text_features = model.encode_text(text_tokens)    # 1x512

    # Create grid of image patches/features
    attn_map = torch.zeros((7, 7))  # ViT-B/32 with 224 -> 7x7
    grid_size = attn_map.shape
    # Get per-patch features
    with torch.no_grad():
        x = model.visual.conv1(image_input)  # 1x768x7x7
        x = x[0].permute(1, 2, 0).reshape(-1, x.shape[1])  # 49x768
        x = x / x.norm(dim=-1, keepdim=True)
        text_features = text_features / text_features.norm(dim=-1, keepdim=True)
        attn_scores = (x @ text_features[0].cpu()).reshape(7, 7)

    attn_map = attn_scores.cpu().numpy()
    # Normalize to 0-1
    attn_map = (attn_map - attn_map.min()) / (attn_map.max() - attn_map.min() + 1e-8)
    # Resize to original
    attn_map = cv2.resize(attn_map, (img_w, img_h), interpolation=cv2.INTER_CUBIC)
    # Convert to color heatmap
    heatmap = (attn_map * 255).astype(np.uint8)
    heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
    # Add alpha channel
    alpha = (0.6 * 255).astype(np.uint8) if isinstance(heatmap, np.ndarray) else int(0.6*255)
    heatmap = cv2.cvtColor(heatmap, cv2.COLOR_BGR2BGRA)
    heatmap[..., 3] = int(0.6 * 255)
    # Blur
    heatmap = cv2.GaussianBlur(heatmap, (41, 41), 0)
    # Convert to PIL Image and encode to base64
    pil_heatmap = Image.fromarray(heatmap)
    buf = io.BytesIO()
    pil_heatmap.save(buf, format='PNG')
    encoded = base64.b64encode(buf.getvalue()).decode()
    return f"data:image/png;base64,{encoded}"
