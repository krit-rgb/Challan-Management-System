"""
Renders the motorcycle turntable with a transparent background.

Run from the blender/ folder (Blender never saves the .blend, so it is untouched):

  blender -b traffic_violation_hero_working1.blend --python tools/render_bike_frames.py -- <out_dir> 200 1,2,3,...,120

Arguments after `--`: output folder, resolution percentage (200 = 3840x2160), and a
comma-separated list of frames. Then run crop_bike_frames.py on the output.
"""
import bpy, sys, time
argv = sys.argv[sys.argv.index('--') + 1:]
out, pct, frames = argv[0], int(argv[1]), [int(x) for x in argv[2].split(',')]
sc = bpy.context.scene
r = sc.render
r.film_transparent = True
r.resolution_percentage = pct
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGBA'
r.image_settings.color_depth = '8'
for f in frames:
    t = time.time()
    sc.frame_set(f)
    r.filepath = f"{out}/{f:04d}.png"
    bpy.ops.render.render(write_still=True)
    print("RENDERED", f, round(time.time() - t, 1), "s")
