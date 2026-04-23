import os
# Force disable Inductor to prevent cl.exe check on Windows
os.environ["TORCH_COMPILE_DISABLE"] = "1"
os.environ["PYTORCH_NO_CUDA_PATH"] = "1"

import sys
import cv2
import torch
import torch._dynamo
torch._dynamo.config.suppress_errors = True
torch._dynamo.disable()
import yaml
import face_alignment
import numpy as np
import imageio
from skimage.transform import resize
from typing import Optional

# Add FOMM repo to path
fomm_repo_path = os.path.join(os.path.dirname(__file__), 'models', 'fomm_repo')
if fomm_repo_path not in sys.path:
    sys.path.append(fomm_repo_path)

from demo import load_checkpoints, make_animation

class MovieProcessor:
    def __init__(self, use_cuda: bool = False):
        self.device = 'cuda' if use_cuda and torch.cuda.is_available() else 'cpu'
        print(f"Initializing Turbo MovieProcessor on {self.device}")
        
        # Paths
        base_dir = os.path.dirname(__file__)
        self.checkpoint_path = os.path.join(base_dir, 'models', 'fomm', 'vox-cpk.pth.tar')
        self.config_path = os.path.join(base_dir, 'models', 'fomm', 'vox-256.yaml')
        self.template_dir = os.path.join(base_dir, 'templates')
        
        # Models
        self.generator = None
        self.kp_detector = None

    def load_models(self):
        # Load FOMM
        if self.generator is None and os.path.exists(self.checkpoint_path):
            print(f"Loading FOMM Animation Checkpoints...")
            self.generator, self.kp_detector = load_checkpoints(
                config_path=self.config_path, 
                checkpoint_path=self.checkpoint_path,
                cpu=(self.device == 'cpu')
            )
            print("FOMM Models Loaded Successfully.")

    def process_pipeline(self, user_video_path: str, template_id: str, output_path: str):
        print(f"Starting High-Speed Pipeline for {template_id}...")
        self.load_models()
        if self.generator is None:
            return {"error": "AI Models failed to load."}

        # 1. Extract Face (Turbo)
        source_image = self._extract_face_frame(user_video_path)
        if source_image is None:
            return {"error": "No face detected in video."}
        
        # 2. Load Driving Video
        driving_path = os.path.join(self.template_dir, f"{template_id}.mp4")
        if not os.path.exists(driving_path):
            driving_path = os.path.join(self.template_dir, "action_hero.mp4")

        try:
            print(f"Generating Cinematic Sequences (Turbo Mode)...")
            driving_video = imageio.mimread(driving_path)
            # Limit to 300 frames (approx 10s) for rapid CPU generation
            driving_video = [resize(frame, (256, 256))[..., :3] for frame in driving_video[:300]]
            
            # 3. Generate Animation
            predictions = make_animation(
                source_image, 
                driving_video, 
                self.generator, 
                self.kp_detector, 
                relative=True,
                adapt_movement_scale=True,
                cpu=(self.device == 'cpu')
            )
            
            # 4. High-Speed Cinematic Post-Process (Bypassing GFPGAN for speed)
            print("Applying High-Speed Cinematic Effects...")
            enhanced_frames = []
            for frame in predictions:
                f_bgr = cv2.cvtColor(np.uint8(255 * frame), cv2.COLOR_RGB2BGR)
                # Fast Cinematic Sharpen
                gaussian_3 = cv2.GaussianBlur(f_bgr, (0, 0), 2.0)
                sharpened = cv2.addWeighted(f_bgr, 1.5, gaussian_3, -0.5, 0)
                enhanced_frames.append(cv2.cvtColor(sharpened, cv2.COLOR_BGR2RGB))

            # 5. Cinematic Save with FFmpeg
            temp_raw = output_path.replace('.mp4', '_raw.mp4')
            imageio.mimsave(temp_raw, enhanced_frames, fps=30)
            
            # Apply Hollywood Look and Merge Audio
            cmd = (
                f'ffmpeg -i {temp_raw} -i {driving_path} '
                f'-vf "pad=iw:ih+100:0:50:black, eq=contrast=1.1:brightness=-0.05:saturation=1.2" '
                f'-map 0:v:0 -map 1:a:0? -c:v libx264 -crf 18 -pix_fmt yuv420p '
                f'-shortest {output_path} -y'
            )
            print(f"Executing: {cmd}")
            os.system(cmd)
            
            return {"status": "success", "output_path": output_path}
            
        except Exception as e:
            print(f"Pipeline Error: {e}")
            return {"error": str(e)}

    def _extract_face_frame(self, video_path: str):
        print(f"Turbo-extracting face from {video_path}...")
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        cap = cv2.VideoCapture(video_path)
        frame_count = 0
        
        while frame_count < 300: # Scan first 10 seconds
            success, frame = cap.read()
            if not success: break
            
            if frame_count % 5 == 0:
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                faces = face_cascade.detectMultiScale(gray, 1.1, 4)
                if len(faces) > 0:
                    print(f"Face found instantly at frame {frame_count}!")
                    cap.release()
                    return resize(frame, (256, 256))[..., :3]
            frame_count += 1
            
        cap.release()
        print("No face found with Turbo-scan.")
        return None

# Global instance
processor = MovieProcessor(use_cuda=False)
