import requests
import os

def download_file(url, filename):
    print(f"Downloading {filename}...")
    try:
        response = requests.get(url, stream=True, timeout=30)
        response.raise_for_status()
        with open(filename, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)
        print(f"Finished downloading {filename}")
    except Exception as e:
        print(f"Error downloading {url}: {e}")

# Template URLs
templates = {
    "action_hero": "https://replicate.delivery/mgxm/005e32a9-ff8e-4dfd-bcfd-bbbf3791ca94/driving.mp4",
    "sci_fi_noir": "https://github.com/intel-isl/FreeViewSynthesis/raw/master/data/driving.mp4", # Placeholder
    "epic_fantasy": "https://github.com/ytdl-org/youtube-dl/raw/master/test/test.mp4" # Placeholder
}

os.makedirs("backend/templates", exist_ok=True)
for name, url in templates.items():
    download_file(url, f"backend/templates/{name}.mp4")
