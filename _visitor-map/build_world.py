#!/usr/bin/env python3
"""Build an offline equirectangular map from Natural Earth v5.1.2 GeoJSON.

No third-party packages. Put the two GeoJSON files named below next to this
script, or pass --fetch to download and verify them once, then run:
    python3 build_world.py
"""
from collections import defaultdict
from hashlib import sha256
import argparse
import gzip
import json
from pathlib import Path
from urllib.request import urlopen

DIR = Path(__file__).resolve().parent
BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/'
COARSE = 'ne_110m_admin_0_countries.geojson'
DETAIL = 'ne_50m_admin_0_map_units.geojson'
HASHES = {
    COARSE: '6866c877d39cba9c357620878839b336d569f8c662d3cfab4cb1dbe2d39c977f',
    DETAIL: 'b8d421aca6e9e08e8cdf09cc26af111cc3e0deba4fe915611d58ade71e8a4db0',
}


def load(name, fetch):
    path = DIR / name
    if fetch and not path.is_file():
        with urlopen(BASE + name, timeout=45) as response:
            data = response.read()
    else:
        data = path.read_bytes()
    if sha256(data).hexdigest() != HASHES[name]:
        raise ValueError(f'Unexpected Natural Earth data: {name}')
    if not path.is_file():
        path.write_bytes(data)
    return json.loads(data)['features']


def project(lon, lat):
    # Coordinates in tenths of an SVG unit. Extent: 180 W to 180 E, 88 N to 70.4 S.
    return round((lon + 180) * 10000 / 360), round((88 - lat) * 10000 / 360)


def polygons(feature):
    shape = feature['geometry']
    values = shape['coordinates']
    if shape['type'] == 'Polygon':
        return [values]
    if shape['type'] == 'MultiPolygon':
        return values
    raise ValueError(shape['type'])


def scale(n):
    return n / 10 if n % 10 else n // 10


def fmt(n):
    return str(scale(n)).replace('0.', '.', 1) if -10 < n < 10 else str(scale(n))


def signed(n):
    return (' ' if n >= 0 else '') + fmt(n)


def simplify(points, threshold=3):
    # Douglas-Peucker on the same pixels in both directions of every border.
    if len(points) <= 2:
        return points
    x0, y0 = points[0]
    dx, dy = points[-1][0] - x0, points[-1][1] - y0
    length = dx*dx + dy*dy

    def distance(i):
        x, y = points[i]
        if not length:
            return (x-x0)**2 + (y-y0)**2
        t = max(0, min(1, ((x-x0)*dx + (y-y0)*dy) / length))
        return (x-x0-t*dx)**2 + (y-y0-t*dy)**2

    m = max(range(1, len(points)-1), key=distance)
    if distance(m) <= threshold**2:
        return [points[0], points[-1]]
    return simplify(points[:m+1], threshold)[:-1] + simplify(points[m:], threshold)


def outline(ring, neighbors):
    # Split at border junctions to avoid gaps after simplification.
    splits = [i for i, p in enumerate(ring) if len(neighbors[p]) != 2]
    if not splits:
        splits = [ring.index(min(ring))]
    result = []
    for i, j in zip(splits, splits[1:] + [splits[0]+len(ring)]):
        arc = (ring + ring)[i:j+1]
        if arc > arc[::-1]:
            arc = simplify(arc[::-1])[::-1]
        else:
            arc = simplify(arc)
        result.extend(arc[:-1])
    if len(result) < 3:
        return ''
    x, y = result[0]
    cmd = 'M' + fmt(x) + signed(y) + 'l'
    for u, v in result[1:]:
        cmd += signed(u-x) + signed(v-y)
        x, y = u, v
    return cmd.replace('l ', 'l') + 'Z'


def build(fetch):
    labels = {}
    rings = defaultdict(list)
    neighbors = defaultdict(set)
    for source in (COARSE, DETAIL):
        known = set(rings)
        for feat in load(source, fetch):
            prop = feat['properties']
            code = prop['ISO_A2_EH']
            if code == '-99':
                code = {'Somaliland': 'SO', 'Northern Cyprus': 'CY'}.get(prop['ADMIN'])
            if not code or code in known:
                continue
            if prop['ISO_A2_EH'] != '-99':
                labels.setdefault(code, (prop['LABEL_X'], prop['LABEL_Y']))
            if code == 'AQ':
                continue  # Antarctica is almost entirely outside our projection.
            for polygon in polygons(feat):
                # Natural Earth groups these polygons under the parent at 110m.
                target = code
                lon, lat = polygon[0][0]
                if source == COARSE and code == 'FR' and lon < -40:
                    target = 'GF'
                if source == COARSE and code == 'NO' and lat > 74:
                    target = 'SJ'
                for coords in polygon:
                    ring = []
                    for pos in coords[:-1]:
                        q = project(*pos)
                        if not ring or q != ring[-1]:
                            ring.append(q)
                    if len(ring) < 3:
                        continue
                    for a, b in zip(ring, ring[1:] + [ring[0]]):
                        neighbors[a].add(b)
                        neighbors[b].add(a)
                    rings[target].append(ring)
    # Approximate geographic label points for areas outside these datasets
    # or grouped under a parent. UM represented by Midway, AQ by the peninsula.
    labels.update(GF=(-53.2, 3.9), SJ=(16.2, 78.3), UM=(-177.37, 28.22),
                  GI=(-5.35, 36.14), BV=(3.4, -54.43), AQ=(-63.5, -66.4))
    # Cartographic text labels for these regions lie in adjacent water.
    # Shift them onto the visible land before rendering point markers.
    labels.update(GQ=(10.4, 1.5), GS=(-36.81, -54.25), NZ=(175.62, -38.53),
                  TT=(-61.3, 10.4))
    out = {}
    for key, coords in sorted(labels.items()):
        x, y = project(*coords)
        assert len(key) == 2 and key.isalpha()
        assert 0 <= x <= 10000 and 0 <= y <= 4400
        out[key] = {'x': scale(x), 'y': scale(y),
                    'd': ''.join(outline(r, neighbors) for r in rings[key])}
    assert len(out) == 250 and {'CN', 'US', 'GB', 'SG', 'HK', 'MO', 'TW', 'FR', 'DE', 'XK'} <= set(out)
    assert not rings.keys() - out.keys()
    payload = json.dumps(out, separators=(',', ':')).encode()
    (DIR / 'world.json').write_bytes(payload)
    print(len(out), 'anchors,', sum(bool(v['d']) for v in out.values()), 'shapes,',
          len(payload), 'bytes,', len(gzip.compress(payload)), 'bytes gzipped.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--fetch', action='store_true', help='download missing GeoJSON sources')
    build(parser.parse_args().fetch)
