# CAD pipeline: real CAD files -> teardown models

Turns GrabCAD downloads (STEP, FreeCAD) into the one-node-per-part GLBs the sandbox takes apart.
Set up once: `npm install` here, and `pip install --break-system-packages cadquery-ocp==7.8.1.1.post1`.
Run from a work folder outside the repo; the specs expect `../out/` next to them.

## 1. Read the CAD into a raw GLB (one node per solid, names kept)

| Source | Tool | Why |
|---|---|---|
| STEP from SolidWorks, FreeCAD, Inventor | `node step2glb.mjs in.step out.glb --deflection 0.0006` | fast, WASM OpenCascade |
| STEP from CATIA V5 (Tesla, Arduino Nano) | `python3 -I step_ocp.py in.step out.glb --text-names` | the WASM reader returns 0 triangles for CATIA; native OCCT reads it. `--text-names` restores part names from the file text (`step_names.py`), because OCCT's own naming crashes on some CATIA files |
| STEP where everything is fused into a few solids (Raspberry Pi 4) | `python3 -I split_fused.py in.step out.glb` | splits by face colour + connectivity, then name pieces by position |
| FreeCAD `.FCStd` with STL-imported meshes (EEZYbotARM) | `python3 fcstd2glb.py in.FCStd out.glb` | STEP export left these parts out |

`--deflection` is how far the triangles may stray from the true surface, as a fraction of the model size. It is the first and cleanest place to trim.

## 2. Group, trim, normalise: `node regroup.mjs specs/<model>.json`

The spec names each teardown part and which raw bodies belong to it (regex over the body's
name path, or a position box for fused models). Anything no group claims is dropped. It also
removes duplicate bodies, turns Z-up CAD to Y-up, rescales to the app's normalised units
(largest side 1, base at y = 0, centred), simplifies, and bakes sharp-edge normals.
`--list` prints every body first so you can write the spec.

## 3. Pack: `gltfpack -i final.glb -o public/models/x.glb -kn -km`

Quantisation only (`-kn -km` keep node names and materials). Don't add `-c`: the app's
loader has no meshopt/Draco decoder.

Reports for every model are in `data/cad-reports/`; the asset decisions are in `data/cad-manifest.json`.
