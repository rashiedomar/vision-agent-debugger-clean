from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import UploadFile, File, Form
import shutil
import os
from utils.heatmap_generator import generate_attention_heatmap
from fastapi.responses import JSONResponse

app = FastAPI(title="Vision Agent Debugger API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Vision Agent Debugger API is running"}

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/api/generate-heatmap")
async def generate_heatmap(
    image: UploadFile = File(...),
    prompt: str = Form(...)
):
    tmp_path = f"tmp_{image.filename}"
    try:
        with open(tmp_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)
        heatmap = generate_attention_heatmap(tmp_path, prompt)
        resp = {"heatmap": heatmap, "success": True}
    except Exception as e:
        resp = {"heatmap": None, "success": False, "error": str(e)}
        return JSONResponse(status_code=500, content=resp)
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
    return resp

if __name__ == "__main__":
    import uvicorn
    from config import config
    uvicorn.run(app, host=config.HOST, port=config.PORT)