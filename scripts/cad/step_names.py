#!/usr/bin/env python3
"""Solid names from a STEP file's text, in the order its shape representations list them.

CATIA writes each solid's assembly path as the MANIFOLD_SOLID_BREP name. OCCT's XCAF
reader can keep those names, but crashes on some files (Tesla's suspension, which has
Chinese names). Reading the text gives the same names; the shape representation's item
list gives the order OCCT returns the solids in.
Usage: python3 step_names.py file.step  -> prints one name per line
"""
import re, sys

def decode(s):
    # STEP \\X2\\hhhh...\\X0\\ escapes -> unicode
    s = re.sub(r"\\X2\\([0-9A-F]+)\\X0\\", lambda m: "".join(chr(int(m.group(1)[i:i + 4], 16)) for i in range(0, len(m.group(1)), 4)), s)
    return s.replace("\\\\", "/")

def names(path):
    text = open(path, encoding="latin-1").read()
    ents = {}
    for m in re.finditer(r"#(\d+)\s*=\s*([A-Z_]+)\s*\((.*?)\)\s*;", text, re.S):
        ents[int(m.group(1))] = (m.group(2), m.group(3))
    msb = {k: v for k, v in ents.items() if v[0] == "MANIFOLD_SOLID_BREP"}
    out = []
    for k, (t, body) in sorted(ents.items()):
        if t in ("ADVANCED_BREP_SHAPE_REPRESENTATION", "MANIFOLD_SURFACE_SHAPE_REPRESENTATION", "SHAPE_REPRESENTATION"):
            for ref in re.findall(r"#(\d+)", body):
                if int(ref) in msb:
                    nm = re.match(r"'(.*?)'\s*,", msb[int(ref)][1], re.S).group(1)
                    out.append(decode(nm.split("\\\\MANIFOLD")[0]))
    return out

if __name__ == "__main__":
    for n in names(sys.argv[1]):
        print(n)
