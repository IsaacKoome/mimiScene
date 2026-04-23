import urllib.request
import os

def download_file(url, filename):
    print(f"Downloading {filename}...")
    if os.path.exists(filename):
        print(f"{filename} already exists. Skipping.")
        return
    
    # Set a user-agent to avoid being blocked by some servers
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as response, open(filename, 'wb') as out_file:
        data = response.read()
        out_file.write(data)
    print(f"Finished downloading {filename}")

# New direct link for vox-cpk
fomm_url = "https://github.com/graphemecluster/first-order-model-demo/releases/download/checkpoints/vox-cpk.pth.tar"
fomm_config = "https://raw.githubusercontent.com/AliaksandrSiarohin/first-order-model/master/config/vox-256.yaml"

os.makedirs("backend/models/fomm", exist_ok=True)
download_file(fomm_url, "backend/models/fomm/vox-cpk.pth.tar")
download_file(fomm_config, "backend/models/fomm/vox-256.yaml")
