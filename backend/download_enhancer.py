import requests
import os

def download_file(url, filename):
    print(f"Downloading {filename}...")
    if os.path.exists(filename):
        print(f"{filename} already exists. Skipping.")
        return
    try:
        response = requests.get(url, stream=True, timeout=60)
        response.raise_for_status()
        with open(filename, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)
        print(f"Finished downloading {filename}")
    except Exception as e:
        print(f"Error downloading {url}: {e}")

# GFPGAN v1.3 weights for face restoration
gfpgan_url = "https://github.com/TencentARC/GFPGAN/releases/download/v1.3.0/GFPGANv1.3.pth"

os.makedirs("backend/models/enhancer", exist_ok=True)
download_file(gfpgan_url, "backend/models/enhancer/GFPGANv1.3.pth")
