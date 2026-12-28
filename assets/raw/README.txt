Taruh foto asli di folder ini kalau mau ekstrak ulang (isi folder tidak ikut ke git):

  smile.jpg   senyum depan, kaos ANIMALS
  laugh.jpg   ketawa di meja grill
  sly.jpg     lirik samping, tangan di dagu
  panic.jpg   nengok kaget di lapangan
  helmet.jpg  close-up helm stabilo

  pip install pillow numpy rembg onnxruntime
  python tools/extract_jerico.py

Koordinat di tools/extract_jerico.py khusus untuk foto-foto ini. Foto lain butuh
poligon baru. Jangan commit foto mentah: ada plat asli dan wajah orang lain.
