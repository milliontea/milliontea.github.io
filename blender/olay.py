# Olay ve yılbaşı eşyaları: python olay.py [resim] -> game/olay.json + game/olay.bin   (esya.py'nin araçlarını ve dışa aktarımını kullanır)
import os, sys
_H = os.path.dirname(os.path.abspath(__file__)); _S = open(_H + '/esya.py').read(); _i = _S.index('# ---- çay ----'); _j = _S.rindex('\n', 0, _S.index('buf = bytearray()')) + 1
exec(compile(_S[:_i], 'esya-bas', 'exec'))
GOLD, GREEN, G2, SNOW, KIR, MAVI = M(0xffc640), c(0x1f6b3a, .8), c(0x2f8a4a, .8), c(0xf4f8fc, .9), c(0xc8232a, .4), c(0x2a6fc0, .4)
# altın bardak: ince belli, tabağıyla
node('altinbardak', lt(0, 0, 0, [(0, .02), (.13, .02), (.2, .05), (.205, .042), (.14, 0), (0, 0)], GOLD, 28), lt(0, 0, .025, [(0, 0), (.095, .004), (.108, .045), (.088, .13), (.082, .18), (.104, .29), (.122, .39), (.112, .39), (.1, .31), (0, .31)], GOLD, 28), lt(0, 0, .335, [(.1, 0), (0, .004)], E(0xff8a1f), 24), tb([(.13, .03, .07), (.02, .0, .3), (-.06, -.03, .5)], .009, STEEL, False), bl(-.065, -.032, .51, .022, .012, .034, STEEL, 10, 6))
node('para', cy(0, .0, 0, .15, .035, GOLD, 28, 'y'), lt(0, .024, 0, [(.128, 0), (.15, 0), (.15, .008), (.128, .008)], GOLD, 28, 'y'), lt(0, -.024, 0, [(.128, 0), (.15, 0), (.15, .008), (.128, .008)], GOLD, 28, 'y'), [x for s in (-1, 1) for y in [s * .024] for x in (bx(-.02, y, -.075, .026, .02, .16, E(0xffe08a), .003), bx(.0, y, .015, .1, .018, .02, E(0xffe08a), .003, (0, -.4, 0)), bx(.0, y, -.025, .1, .018, .02, E(0xffe08a), .003, (0, -.4, 0)), tb([(-.02, y, -.07), (.045, y, -.06), (.07, y, .0)], .012, E(0xffe08a)))])
node('hediye', bx(0, 0, 0, .42, .42, .34, KIR, .02), bx(0, 0, .33, .46, .46, .09, KIR, .02), bx(0, 0, .0, .07, .43, .35, GOLD, .004), bx(0, 0, .0, .43, .07, .35, GOLD, .004), bx(0, 0, .335, .075, .47, .092, GOLD, .004), bx(0, 0, .335, .47, .075, .092, GOLD, .004), [tb([(0, 0, .43), (s * .1, .03, .56), (s * .2, 0, .52), (s * .13, -.03, .44), (0, 0, .43)], .022, GOLD) for s in (-1, 1)], bl(0, 0, .45, .035, .035, .03, GOLD, 10, 6))
# büyük çam: katlı dallar, kar, süsler, ışıklar, yıldız, dibinde hediyeler
def kat(z, r, h, m, n=16, sal=.16):  # sarkan uçlu dal katı
    pr = [(r, 0), (r * .72, h * .2), (r * .34, h * .62), (0, h)]; o = lathe(0, 0, z, pr + [(0, h * .5), (r * .5, h * .02)], m, n * 2)
    for v in o.data.vertices:
        d = math.hypot(v.co.x, v.co.y); a = math.atan2(v.co.y, v.co.x); k = d / r; w = abs(math.sin(a * n / 2)); v.co.z -= sal * k * k * (1 - w) * 1.4; q = 1 - .16 * k * (w); v.co.x *= q; v.co.y *= q
    return o
KATS = [(.75, 1.32, 1.25), (1.35, 1.14, 1.15), (1.95, .94, 1.05), (2.5, .74, .95), (3.0, .53, .85), (3.45, .33, .75)]
def cam_agaci():
    o = [cy(0, 0, .1, .15, .9, DWOOD, 10), lt(0, 0, 0, [(0, 0), (.42, 0), (.52, .42), (.56, .42), (.56, .5), (.46, .5), (.44, .4), (0, .4)], c(0xb5482f), 20), lt(0, 0, .4, [(.46, 0), (0, .1)], SNOW, 16)]; q = random.Random(7)
    for i, (z, r, h) in enumerate(KATS):
        o.append(kat(z, r, h, GREEN if i % 2 else G2)); n = max(5, int(r * 10))
        for k in range(n):
            a = (k + .5 * (i % 2) + q.uniform(-.1, .1)) / n * 2 * pi; rr = r * .93; zz = z - .1 + q.uniform(-.02, .04); s = .062 + .02 * (k % 2)
            o.append(bl(math.cos(a) * rr, math.sin(a) * rr, zz, s, s, s, [KIR, GOLD, MAVI, M(0xd8dde2), KIR][(k * 2 + i) % 5], 10, 7) if k % 2 == 0 else bl(math.cos(a) * rr, math.sin(a) * rr, zz + .03, .036, .036, .046, E([0xffd27a, 0xff6a5a, 0x7ad0ff, 0x9aff8a][k // 2 % 4]), 8, 5))
    me = D.meshes.new('y'); U = [(0, s_ * .075, 4.36) for s_ in (-1, 1)] + [(math.sin(i * pi / 5) * r, 0, 4.36 + math.cos(i * pi / 5) * r) for i in range(10) for r in [.27 if i % 2 == 0 else .115]]; me.from_pydata(U, [], [t for i in range(10) for t in ((0, 2 + i, 2 + (i + 1) % 10), (1, 2 + (i + 1) % 10, 2 + i))]); yl = D.objects.new('y', me); bpy.context.collection.objects.link(yl); me.materials.append(E(0xffd34a)); o.append(yl)
    for i, (a, r, s, m, k) in enumerate([(.4, .86, .4, KIR, GOLD), (1.3, .92, .3, MAVI, SNOW), (2.5, .84, .36, GOLD, KIR), (3.6, .9, .42, G2, KIR), (4.6, .88, .3, KIR, SNOW), (5.5, .92, .34, MAVI, GOLD)]):
        x, y = math.cos(a) * r, math.sin(a) * r; o += [bx(x, y, 0, s, s, s * .8, m, .015, (0, 0, a)), bx(x, y, 0, s * .18, s * 1.02, s * .82, k, .003, (0, 0, a)), bx(x, y, 0, s * 1.02, s * .18, s * .82, k, .003, (0, 0, a)), bl(x, y, s * .86, s * .16, s * .16, s * .09, k, 8, 5)]
    return o
node('cam', cam_agaci())
node('kardanadam', bl(0, 0, .3, .36, .36, .32, SNOW, 18, 12), bl(0, 0, .78, .26, .26, .25, SNOW, 16, 10), bl(0, 0, 1.16, .19, .19, .19, SNOW, 16, 10), lt(0, 0, .93, [(.17, 0), (.235, .03), (.22, .08), (.16, .1)], KIR, 18), bx(.12, -.2, .62, .09, .04, .34, KIR, .015, (.12, 0, .3)), cy(0, -.24, 1.15, .03, .2, c(0xe8761c), 8, 'y', .004), [bl(s * .07, -.17, 1.22, .02, .014, .024, BLACK, 8, 6) for s in (-1, 1)], [bl(math.sin(a) * .1, -.165 + abs(a) * .02, 1.08 + abs(a) * .05, .011, .01, .011, BLACK, 6, 4) for a in (-.7, -.35, 0, .35, .7)], [bl(0, -.25, z, .022, .016, .022, BLACK, 8, 6) for z in (.7, .82)], lt(0, 0, 1.29, [(0, 0), (.21, 0), (.21, .02), (.135, .03), (.14, .2), (0, .21)], BLACK, 18), lt(0, 0, 1.325, [(.138, 0), (.142, .05)], KIR, 18), [tb([(s * .22, 0, .84), (s * .42, -.04, .98), (s * .56, -.02, 1.1)], .014, DWOOD, False) for s in (-1, 1)], tb([(.42, -.04, .98), (.5, -.08, .95)], .009, DWOOD, False))
# Tekir: gövde, bacak (üst ucundan döner), kuyruk (kökünden döner)
TK, TD, TW = c(0xe08a3a, .9), c(0xa85a1e, .9), c(0xf6ead6, .9)
node('tekir', bl(0, .02, .225, .075, .175, .08, TK, 16, 10), bl(0, -.09, .2, .058, .085, .065, TW, 12, 8), [bl(0, y, .237, r, .013, .073, TD, 12, 8) for y, r in ((-.02, .073), (.05, .075), (.12, .064))], bl(0, -.19, .325, .08, .075, .07, TK, 14, 9), bl(0, -.25, .305, .036, .03, .026, TW, 10, 7), bl(0, -.279, .315, .011, .008, .008, c(0xd8706a), 6, 5), [cy(s * .046, -.18, .37, .027, .058, TK, 5, 'z', .002) for s in (-1, 1)], [bl(s * .032, -.254, .338, .013, .01, .016, BLACK, 8, 6) for s in (-1, 1)], [bl(s * .03, -.263, .344, .004, .003, .005, E(0xffffff), 5, 4) for s in (-1, 1)], bl(0, -.2, .39, .012, .04, .008, TD, 6, 5), bl(0, -.145, .262, .062, .03, .058, KIR, 14, 8), bl(0, -.2, .235, .022, .01, .022, MAVI, 10, 7), bl(0, -.209, .235, .012, .005, .012, SNOW, 8, 6))
node('tekirbacak', tb([(0, 0, 0), (0, .008, -.08), (0, 0, -.15)], .023, TK), bl(0, -.012, -.155, .026, .036, .018, TW, 8, 6))
node('tekirkuyruk', tb([(0, 0, 0), (0, .09, .03), (0, .15, .12), (0, .13, .23)], .021, TK), bl(0, .128, .235, .024, .024, .03, TD, 8, 6))
if 'resim' in sys.argv:
    s = bpy.context.scene; w = s.world.node_tree.nodes['Background']; w.inputs[0].default_value = (.6, .75, 1, 1); w.inputs[1].default_value = .8; X = {'cam': 0, 'kardanadam': 1.9, 'hediye': -1.7, 'altinbardak': -2.4, 'para': -3.0, 'tekir': 2.6, 'tekirbacak': 2.9, 'tekirkuyruk': 3.1}
    for n, o in P.items(): o.location.x = X[n]; o.location.z = .3 if n == 'para' else 0
    L = D.objects.new('g', D.lights.new('g', 'SUN')); L.data.energy = 4; L.rotation_euler = (.7, .2, .5); bpy.context.collection.objects.link(L); K = D.objects.new('k', D.cameras.new('k')); bpy.context.collection.objects.link(K); K.location = (-.6, -9.5, 2.4); K.rotation_euler = (1.55, 0, 0); K.data.lens = 38; s.camera = K; s.render.resolution_x = 1000; s.render.resolution_y = 760; s.cycles.samples = 16; s.render.filepath = _H + '/../shots/olay.png'; bpy.ops.render.render(write_still=True)
    for o in P.values(): o.location = (0, 0, 0)
    bpy.context.view_layer.update()
exec(compile(_S[_j:].replace('esya.bin', 'olay.bin').replace('esya.json', 'olay.json'), 'esya-son', 'exec'))
