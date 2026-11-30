#!/usr/bin/env python3
"""
Split a fused STEP solid into components by face colour + connectivity.

Some STEP exports (the Raspberry Pi 4 on GrabCAD) union every component into a few
solids, so there is no part tree to follow: the USB ports, the SoC and the board are one
body. They are still coloured face by face. Faces of one colour that share edges form
one physical piece (an Ethernet shell, a header's plastic), so splitting by colour and
then by connectivity recovers the components.

Writes a GLB with one node per piece, named "<colour hex>_<n>", plus a JSON list of
pieces with their bounding boxes (mm), so they can be named by position afterwards.
Usage: python3 split_fused.py in.step out.glb [--deflection 0.0015]
"""
import json
import math
import sys
import time

import numpy as np
from OCP.Bnd import Bnd_Box
from OCP.BRepBndLib import BRepBndLib
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.Quantity import Quantity_Color
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TCollection import TCollection_ExtendedString
from OCP.TDocStd import TDocStd_Document
from OCP.TDF import TDF_LabelSequence
from OCP.TopAbs import TopAbs_EDGE, TopAbs_FACE
from OCP.TopExp import TopExp, TopExp_Explorer
from OCP.TopTools import TopTools_IndexedDataMapOfShapeListOfShape, TopTools_IndexedMapOfShape
from OCP.XCAFDoc import XCAFDoc_ColorType, XCAFDoc_DocumentTool

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from fcstd2glb import write_glb  # noqa: E402
from step_ocp import triangulate  # noqa: E402


def main():
    src, dst = sys.argv[1], sys.argv[2]
    a = sys.argv
    deflection = float(a[a.index("--deflection") + 1]) if "--deflection" in a else 0.0015
    t0 = time.time()
    doc = TDocStd_Document(TCollection_ExtendedString("doc"))
    r = STEPCAFControl_Reader()
    r.SetColorMode(True)
    r.ReadFile(src)
    r.Transfer(doc)
    st = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
    ct = XCAFDoc_DocumentTool.ColorTool_s(doc.Main())
    roots = TDF_LabelSequence()
    st.GetFreeShapes(roots)
    shapes = [st.GetShape_s(roots.Value(i)) for i in range(1, roots.Length() + 1)]
    print(f"read in {time.time() - t0:.0f}s")

    whole = Bnd_Box()
    for s in shapes:
        BRepBndLib.Add_s(s, whole)
    diag = math.dist(whole.Get()[:3], whole.Get()[3:])

    pieces = []
    for shape in shapes:
        BRepMesh_IncrementalMesh(shape, deflection * diag, False, 0.5, True)
        faces = TopTools_IndexedMapOfShape()
        TopExp.MapShapes_s(shape, TopAbs_FACE, faces)
        edge_faces = TopTools_IndexedDataMapOfShapeListOfShape()
        TopExp.MapShapesAndAncestors_s(shape, TopAbs_EDGE, TopAbs_FACE, edge_faces)
        n = faces.Extent()
        colour = []
        c = Quantity_Color()
        for i in range(1, n + 1):
            f = faces.FindKey(i)
            ok = ct.GetColor(f, XCAFDoc_ColorType.XCAFDoc_ColorSurf, c) or ct.GetColor(f, XCAFDoc_ColorType.XCAFDoc_ColorGen, c)
            colour.append((round(c.Red(), 3), round(c.Green(), 3), round(c.Blue(), 3)) if ok else (0.6, 0.6, 0.6))
        # union-find over faces joined by an edge and sharing a colour
        parent = list(range(n))

        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        for e in range(1, edge_faces.Extent() + 1):
            lst = edge_faces.FindFromIndex(e)
            idx = [faces.FindIndex(f) - 1 for f in lst]
            for j in idx[1:]:
                if colour[j] == colour[idx[0]]:
                    parent[find(j)] = find(idx[0])
        groups = {}
        for i in range(n):
            groups.setdefault(find(i), []).append(i)
        for members in groups.values():
            from OCP.BRep import BRep_Builder
            from OCP.TopoDS import TopoDS_Compound
            comp = TopoDS_Compound()
            bld = BRep_Builder()
            bld.MakeCompound(comp)
            for i in members:
                bld.Add(comp, faces.FindKey(i + 1))
            p, t = triangulate(comp)
            if p is None:
                continue
            pieces.append((colour[members[0]], p, t))
    print(f"{len(pieces)} pieces")

    parts, listing = [], []
    counter = {}
    for col, p, t in pieces:
        hexc = "".join(f"{int(v * 255):02x}" for v in col)
        counter[hexc] = counter.get(hexc, 0) + 1
        name = f"{hexc}_{counter[hexc]}"
        parts.append((name, p, t, col))
        lo, hi = p.min(0), p.max(0)
        listing.append({"name": name, "tris": len(t), "min": lo.round(1).tolist(), "max": hi.round(1).tolist()})
    write_glb(dst, parts)
    json.dump(listing, open(dst.replace(".glb", ".pieces.json"), "w"), indent=0)
    print(f"wrote {dst}, {sum(len(t) for *_, t, _ in parts):,} triangles, {time.time() - t0:.0f}s")


if __name__ == "__main__":
    main()
