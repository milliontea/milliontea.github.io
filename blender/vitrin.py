# Modelleri tek karede gösterir (kontrol için): exec ile esya.py sonrasında çalışır
import sys; exec(open(__file__.replace('vitrin.py', 'esya.py')).read().split('# ---- dışa aktar ----')[0])
S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = 24; T.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin(0x2f8f8a)
bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.75, .85, 1, 1); bg.inputs[1].default_value = .7
l = D.lights.new('s', 'SUN'); l.energy = 3.5; l.angle = .05; l.color = (1, .9, .75); o = D.objects.new('s', l); o.rotation_euler = (.8, .3, .5); bpy.context.collection.objects.link(o)
skip = {'cami', 'carsikapisi', 'cinar'}; people = 'govde yelek onluk etek kol onkol bacak baldir ayakkabi kafa biyik sac kasket takke uzunsac basortu poset fotograf'.split(); its = [n for n in P if n not in skip and n not in people]
import collections
x = y = 0; row = 0
for n in its:
    o = P[n]; b = [Vector(v) for v in o.bound_box]; w = max(v.x for v in b) - min(v.x for v in b); lo = min(v.z for v in b); s = 1.1 / max(w, max(v.z for v in b) - lo, .55); o.scale = (s,) * 3; o.location = (x, y, -lo * s); x += 1.35
    if x > 13: x = 0; y += 1.9
for n in skip | set(people): P[n].location = (0, 0, -100)
box(6.5, 4, -.05, 60, 60, .05, c(0xd8cdb8), 0)
def cam(loc, tgt, lens, w, h, f): cd = D.cameras.new('c'); cd.lens = lens; o = D.objects.new('c', cd); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); S.camera = o; S.render.resolution_x = w; S.render.resolution_y = h; S.render.filepath = f; bpy.ops.render.render(write_still=True)
cam((6.1, -11, 9.5), (6.1, 3.6, .2), 38, 1500, 900, '/tmp/claude-0/s/642977501067/scratchpad/vitrin.png')
