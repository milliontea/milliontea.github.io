# Eminönü çarşısının binaları, sokakları ve mekân adları: Overture Maps (© OpenStreetMap contributors, ODbL)
import json, sys, pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, shapely, os
from concurrent.futures import ThreadPoolExecutor
REL = '2026-12-16.0'; W, S, E, N = 28.9665, 41.0145, 28.9735, 41.0185
px = os.environ.get('HTTPS_PROXY'); f = fs.S3FileSystem(anonymous=True, region='us-west-2', **({'proxy_options': px} if px else {}))
def get(theme, typ, cols):
    d = ds.dataset(f'overturemaps-us-west-2/release/{REL}/theme={theme}/type={typ}/', filesystem=f, format='parquet'); b = lambda k: pc.field('bbox', k)
    t = d.to_table(columns=['id', 'geometry'] + cols, filter=(b('xmin') < E) & (b('xmax') > W) & (b('ymin') < N) & (b('ymax') > S)); out = []
    for r in t.to_pylist(): r['g'] = shapely.geometry.mapping(shapely.from_wkb(r.pop('geometry'))); out.append(r)
    print(theme, typ, len(out), flush=True); return out
jobs = {'bina': ('buildings', 'building', ['names', 'height', 'num_floors', 'class', 'subtype', 'roof_shape']), 'yol': ('transportation', 'segment', ['names', 'class', 'subtype']), 'yer': ('places', 'place', ['names', 'basic_category'])}
with ThreadPoolExecutor(3) as x: res = dict(zip(jobs, x.map(lambda a: get(*a), jobs.values())))
json.dump(res, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ham.json'), 'w'), ensure_ascii=False, default=str)
