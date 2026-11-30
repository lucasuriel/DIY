#!/usr/bin/env python3
"""
STEP -> GLB through native OpenCascade (OCP), keeping the product tree.

occt-import-js reads most STEP files, but returns empty meshes for CATIA V5 exports,
which link geometry to products differently. This reads through OCCT's XCAF layer,
the same route CAD tools use, so it follows CATIA's structure too and keeps each
part's name and colour.

Trimming starts at tessellation: --deflection is the allowed deviation as a
fraction of the model's diagonal; larger means fewer triangles.

Usage:
  python3 step_ocp.py in.step out.glb [--deflection 0.003] [--angle 0.6] [--min-size 0]
--min-size drops parts whose largest dimension is under that fraction of the model,
which is where clips, screws and washers on a car body go.
"""
import json
import math
import sys
import time

import numpy as np
from OCP.Bnd import Bnd_Box
from OCP.BRep import BRep_Tool
from OCP.BRepBndLib import BRepBndLib
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.Quantity import Quantity_Color
from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TCollection import TCollection_ExtendedString
from OCP.TDataStd import TDataStd_Name
from OCP.TDF import TDF_Label, TDF_LabelSequence
from OCP.TDocStd import TDocStd_Document
from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED, TopAbs_SOLID
from OCP.TopExp import TopExp_Explorer
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS
from OCP.XCAFDoc import XCAFDoc_ColorType, XCAFDoc_DocumentTool

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from fcstd2glb import write_glb  # noqa: E402


def arg(name, default):
    a = sys.argv
    return type(default)(a[a.index(f"--{name}") + 1]) if f"--{name}" in a else default


def label_name(label):
    attr = TDataStd_Name()
    if label.FindAttribute(TDataStd_Name.GetID_s(), attr):
        return attr.Get().ToExtString()
    return ""


def label_colour(ct, label):
    c = Quantity_Color()
    for kind in (XCAFDoc_ColorType.XCAFDoc_ColorSurf, XCAFDoc_ColorType.XCAFDoc_ColorGen):
        if ct.GetColor_s(label, kind, c):
            return (c.Red(), c.Green(), c.Blue())
    return None


def triangulate(shape):
    """All faces of a meshed shape as (positions Nx3, indices Mx3), in world space."""
    pts, idx, base = [], [], 0
    exp = TopExp_Explorer(shape, TopAbs_FACE)
    while exp.More():
        face = TopoDS.Face_s(exp.Current())
        loc = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(face, loc)
        if tri is not None:
            trsf = loc.Transformation()
            n = tri.NbNodes()
            p = np.empty((n, 3))
            for i in range(n):
                q = tri.Node(i + 1).Transformed(trsf)
                p[i] = (q.X(), q.Y(), q.Z())
            m = tri.NbTriangles()
            t = np.empty((m, 3), dtype=np.uint32)
            flip = face.Orientation() == TopAbs_REVERSED
            for i in range(m):
                a, b, c = tri.Triangle(i + 1).Get()
                t[i] = (a - 1, c - 1, b - 1) if flip else (a - 1, b - 1, c - 1)
            pts.append(p)
            idx.append(t + base)
            base += n
        exp.Next()
    if not pts:
        return None, None
    return np.vstack(pts), np.vstack(idx)


def main():
    src, dst = sys.argv[1], sys.argv[2]
    deflection = arg("deflection", 0.003)
    angle = arg("angle", 0.6)
    min_size = arg("min-size", 0.0)
    t0 = time.time()

    doc = TDocStd_Document(TCollection_ExtendedString("doc"))
    reader = STEPCAFControl_Reader()
    # CATIA puts each solid's assembly path in its MANIFOLD_SOLID_BREP name; this makes
    # XCAF keep those names on sub-shape labels (set after the reader exists, or it crashes).
    if "--xcaf-names" in sys.argv:
        from OCP.Interface import Interface_Static
        Interface_Static.SetIVal_s("read.stepcaf.subshapes.name", 1)
    reader.SetNameMode(True)
    reader.SetColorMode(True)
    if reader.ReadFile(src) != 1:
        print("could not read", src)
        return 1
    reader.Transfer(doc)
    st = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
    ct = XCAFDoc_DocumentTool.ColorTool_s(doc.Main())

    named = []  # (solid, name) for every named solid sub-shape
    every = TDF_LabelSequence()
    if "--xcaf-names" in sys.argv:
        st.GetShapes(every)
    for i in range(1, every.Length() + 1):
        subs = TDF_LabelSequence()
        st.GetSubShapes_s(every.Value(i), subs)
        for j in range(1, subs.Length() + 1):
            sh = st.GetShape_s(subs.Value(j))
            if sh.ShapeType() == TopAbs_SOLID:
                nm = label_name(subs.Value(j))
                if nm:
                    named.append((sh, nm.split("\\MANIFOLD")[0].replace("\\", "/")))

    def solid_name(s, loc):
        for sh, nm in named:
            if sh.IsPartner(s):
                return nm
        return None
    print(f"read in {time.time() - t0:.0f}s")

    # Walk the assembly tree down to simple shapes, carrying each one's world location.
    leaves = []
    split_ids = set()  # leaves that were split out of a multi-solid compound

    def walk(label, loc, name, colour):
        name = label_name(label) or name
        colour = label_colour(ct, label) or colour
        if st.IsAssembly_s(label):
            comps = TDF_LabelSequence()
            st.GetComponents_s(label, comps, False)
            for i in range(1, comps.Length() + 1):
                comp = comps.Value(i)
                ref = TDF_Label()
                st.GetReferredShape_s(comp, ref)
                walk(ref, loc.Multiplied(st.GetLocation_s(comp)), label_name(comp) or name, label_colour(ct, comp) or colour)
        else:
            shape = st.GetShape_s(label)
            if shape.IsNull():
                return
            # CATIA often stores a whole part as one compound of many solids: split them,
            # so each solid can be selected, and take each solid's own colour if it has one.
            solids = []
            exp = TopExp_Explorer(shape, TopAbs_SOLID)
            while exp.More():
                solids.append(exp.Current())
                exp.Next()
            if len(solids) <= 1:
                leaves.append((name, shape.Moved(loc), colour))
                return
            for k, s in enumerate(solids):
                c = Quantity_Color()
                own = (c.Red(), c.Green(), c.Blue()) if ct.GetColor(s, XCAFDoc_ColorType.XCAFDoc_ColorSurf, c) or ct.GetColor(s, XCAFDoc_ColorType.XCAFDoc_ColorGen, c) else None
                if own is None:
                    fexp = TopExp_Explorer(s, TopAbs_FACE)
                    if fexp.More() and ct.GetColor(fexp.Current(), XCAFDoc_ColorType.XCAFDoc_ColorSurf, c):
                        own = (c.Red(), c.Green(), c.Blue())
                split_ids.add(len(leaves))
                leaves.append((solid_name(s, loc) or f"{name}_{k}", s.Moved(loc), own or colour))

    roots = TDF_LabelSequence()
    st.GetFreeShapes(roots)
    for i in range(1, roots.Length() + 1):
        walk(roots.Value(i), TopLoc_Location(), "", None)

    # Names by order from the file's text (step_names.py), when XCAF can't keep them.
    if "--text-names" in sys.argv:
        from step_names import names as text_names
        tn = text_names(src)
        split = [i for i, l in enumerate(leaves) if i in split_ids]
        if len(tn) == len(split):
            for k, i in enumerate(split):
                leaves[i] = (tn[k], leaves[i][1], leaves[i][2])
            print(f"named {len(split)} solids from text, by order")
        else:
            print(f"text names {len(tn)} != split solids {len(split)}; names left as-is")


    # Size every leaf once, for the deflection scale and the small-part filter.
    boxes = []
    whole = Bnd_Box()
    for _, shape, _ in leaves:
        b = Bnd_Box()
        BRepBndLib.Add_s(shape, b)
        boxes.append(b)
        whole.Add(b)
    x0, y0, z0, x1, y1, z1 = whole.Get()
    diag = math.dist((x0, y0, z0), (x1, y1, z1))
    print(f"{len(leaves)} parts, model {x1 - x0:.0f} x {y1 - y0:.0f} x {z1 - z0:.0f}, diagonal {diag:.0f}")

    parts, dropped, tris = [], 0, 0
    for (name, shape, colour), b in zip(leaves, boxes):
        bx0, by0, bz0, bx1, by1, bz1 = b.Get()
        if max(bx1 - bx0, by1 - by0, bz1 - bz0) < min_size * diag:
            dropped += 1
            continue
        BRepMesh_IncrementalMesh(shape, deflection * diag, False, angle, True)
        p, t = triangulate(shape)
        if p is None:
            continue
        tris += len(t)
        parts.append((name or f"part{len(parts)}", p, t, colour or (0.72, 0.74, 0.78)))

    write_glb(dst, parts)
    report = {"source": src.rsplit("/", 1)[-1], "parts": len(parts), "droppedSmall": dropped, "triangles": tris,
              "modelMM": [round(x1 - x0), round(y1 - y0), round(z1 - z0)], "seconds": round(time.time() - t0),
              "names": sorted({n for n, *_ in parts}), "order": [n for n, *_ in leaves]}
    json.dump(report, open(dst.replace(".glb", ".report.json"), "w"), indent=1)
    print(f"{len(parts)} parts kept, {dropped} small parts dropped, {tris:,} triangles, {time.time() - t0:.0f}s")
    return 0


if __name__ == "__main__":
    sys.exit(main())
