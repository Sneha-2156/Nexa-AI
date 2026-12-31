from PIL import Image
import sys, os

src = r"C:\Users\sneha\.gemini\antigravity-ide\brain\a013794a-dc44-4d5f-87f3-ec6e53a9845c\nexora_icon_1784816024419.png"
out_dir = r"C:\Users\sneha\OneDrive\Desktop\Nexora\electron\assets"
os.makedirs(out_dir, exist_ok=True)

img = Image.open(src).convert("RGBA")

# Save PNG (512x512) for Linux/Mac
img_512 = img.resize((512, 512), Image.LANCZOS)
img_512.save(os.path.join(out_dir, "icon.png"))

# Save ICO (multi-size) for Windows
ico_sizes = [(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)]
ico_images = [img.resize(s, Image.LANCZOS) for s in ico_sizes]
ico_images[0].save(
    os.path.join(out_dir, "icon.ico"),
    format="ICO",
    sizes=ico_sizes,
    append_images=ico_images[1:]
)
print("Icons written to", out_dir)
