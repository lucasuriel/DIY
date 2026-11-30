#!/usr/bin/env python3
"""
FreeCAD .FCStd -> GLB, for the parts a FreeCAD file holds as meshes.

A .FCStd file is a zip. Solid CAD parts are stored as OpenCascade .brp files, but
parts imported from STL (as the EEZYbotARM's printed parts were) are Mesh::Feature
objects stored in FreeCAD's own binary mesh format, MeshKernelN.bms, with a separate
Placement. STEP export can leave those out entirely, which is what happened to the
stepper robot arm: its STEP has the motors and electronics but none of the arm.

.bms layout (FreeCAD MeshCore::MeshKernel::Write, little-endian):
  uint32 magic 0xA0B0C0D0, uint32 version, char[256] comment,
  uint32 points, uint32 facets,
  points x float32[3],
  facets x (uint32[3] vertex indices, uint32[3] neighbour indices),
  float32[6] bounding box

Usage:
  python3 fcstd2glb.py file.FCStd out.glb [label-regex]
Only Mesh::Feature objects whose label matches the regex are kept (default: all).
"""
import json
import re
import struct
import sys
import zipfile

import numpy as np

# Labels in this file end with the print colour, e.g. "EBAmk2_002_mainarm - Red".
COLOURS = {
    "red": (0.80, 0.16, 0.14),
    "orange": (0.93, 0.47, 0.13),
    "gray": (0.46, 0.48, 0.52),
    "grey": (0.46, 0.48, 0.52),
    "copper": (0.72, 0.45, 0.20),
    "white glow in the dark": (0.86, 0.92, 0.82),
    "white": (0.92, 0.92, 0.92),
}


def read_bms(raw):
    magic, _ = struct.unpack_from("<II", raw, 0)
    if magic != 0xA0B0C0D0:
        raise ValueError("not a FreeCAD binary mesh")
    n_pts, n_fac = struct.unpack_from("<II", raw, 264)
    o = 272
    pts = np.frombuffer(raw, "<f4", n_pts * 3, o).reshape(-1, 3).astype(np.float64)
    o += n_pts * 12
    fac = np.frombuffer(raw, "<u4", n_fac * 6, o).reshape(-1, 6)[:, :3].copy()
    return pts, fac


def placement_matrix(attrs):
    """FreeCAD Placement: translation Px,Py,Pz and quaternion Q0..Q3 as x, y, z, w."""
    x, y, z, w = (float(attrs[k]) for k in ("Q0", "Q1", "Q2", "Q3"))
    r = np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ])
    t = np.array([float(attrs[k]) for k in ("Px", "Py", "Pz")])
    return r, t


def objects(doc_xml):
    """Every Mesh::Feature: its label, mesh file and placement."""
    types = dict(re.findall(r'<Object type="([^"]+)" name="([^"]+)"', doc_xml)[i][::-1]
                 for i in range(len(re.findall(r'<Object type="([^"]+)" name="([^"]+)"', doc_xml))))
    out = []
    for m in re.finditer(r'<Object name="([^"]+)"[^>]*>(.*?)</Object>', doc_xml, re.S):
        name, body = m.group(1), m.group(2)
        if types.get(name) != "Mesh::Feature":
            continue
        label = re.search(r'<Property name="Label"[^>]*>\s*<String value="([^"]+)"', body)
        mesh = re.search(r'<Property name="Mesh"[^>]*>\s*<\w+ file="([^"]+)"', body)
        place = re.search(r"<PropertyPlacement ([^/]+)/>", body)
        if not (label and mesh):
            continue
        attrs = dict(re.findall(r'(\w+)="([^"]*)"', place.group(1))) if place else None
        out.append({"name": name, "label": label.group(1), "file": mesh.group(1), "placement": attrs})
    return out


def colour_for(label):
    tail = label.rsplit(" - ", 1)[-1].lower() if " - " in label else ""
    tail = re.sub(r"\d+$", "", tail).strip()
    return COLOURS.get(tail, (0.70, 0.72, 0.76))


def clean_name(label):
    # "EBAmk2_002_mainarm - Red" -> "mainarm"; keeps it short and unique enough
    base = label.rsplit(" - ", 1)[0]
    base = re.sub(r"^EBAmk2_\d+_", "", base)
    return base.strip()


def write_glb(path, parts):
    """parts: [(name, positions float32 Nx3, indices uint32 Mx3, rgb)] -> GLB."""
    blob = bytearray()
    views, accessors, meshes, nodes, materials = [], [], [], [], []
    mat_index = {}

    def view(data, target):
        while len(blob) % 4:
            blob.append(0)
        views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(data), "target": target})
        blob.extend(data)
        return len(views) - 1

    for name, pos, idx, rgb in parts:
        key = tuple(round(c, 3) for c in rgb)
        if key not in mat_index:
            mat_index[key] = len(materials)
            materials.append({"name": f"m{len(materials)}", "pbrMetallicRoughness": {
                "baseColorFactor": [*key, 1.0], "metallicFactor": 0.05, "roughnessFactor": 0.62}})
        p = pos.astype("<f4")
        pv = view(p.tobytes(), 34962)
        accessors.append({"bufferView": pv, "componentType": 5126, "count": len(p), "type": "VEC3",
                          "min": p.min(0).tolist(), "max": p.max(0).tolist()})
        iv = view(idx.astype("<u4").tobytes(), 34963)
        accessors.append({"bufferView": iv, "componentType": 5125, "count": idx.size, "type": "SCALAR"})
        meshes.append({"name": name, "primitives": [{"attributes": {"POSITION": len(accessors) - 2},
                                                     "indices": len(accessors) - 1, "material": mat_index[key]}]})
        nodes.append({"name": name, "mesh": len(meshes) - 1})

    gltf = {"asset": {"version": "2.0", "generator": "DIY fcstd2glb.py"}, "scene": 0,
            "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes, "meshes": meshes,
            "materials": materials, "accessors": accessors, "bufferViews": views,
            "buffers": [{"byteLength": len(blob)}]}
    js = json.dumps(gltf, separators=(",", ":")).encode()
    js += b" " * ((4 - len(js) % 4) % 4)
    while len(blob) % 4:
        blob.append(0)
    with open(path, "wb") as fh:
        fh.write(b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(blob)))
        fh.write(struct.pack("<II", len(js), 0x4E4F534A) + js)
        fh.write(struct.pack("<II", len(blob), 0x004E4942) + bytes(blob))


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    src, dst = sys.argv[1], sys.argv[2]
    pattern = re.compile(sys.argv[3]) if len(sys.argv) > 3 else None
    z = zipfile.ZipFile(src)
    doc = z.read("Document.xml").decode("utf-8", "ignore")
    parts, seen = [], set()
    for o in objects(doc):
        if pattern and not pattern.search(o["label"]):
            continue
        # FreeCAD keeps copies like "... - Red001"; the same mesh file twice is a duplicate
        if o["file"] in seen:
            continue
        seen.add(o["file"])
        pts, fac = read_bms(z.read(o["file"]))
        if o["placement"]:
            r, t = placement_matrix(o["placement"])
            pts = pts @ r.T + t
        name = clean_name(o["label"])
        parts.append((name, pts, fac, colour_for(o["label"])))
        print(f"  {name:28} {len(fac):>7} tris  {o['label']}")
    write_glb(dst, parts)
    print(f"wrote {dst}: {len(parts)} parts")
    return 0


if __name__ == "__main__":
    sys.exit(main())
