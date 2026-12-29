"""India outline (official-boundary view) from Natural Earth's public-domain ne_10m_admin_0_countries_ind -> src/thorium/india.json
usage: th_india_outline.py <path to ne_10m_admin_0_countries_ind without extension>"""
import json, math, sys
import shapefile
r = shapefile.Reader(sys.argv[1], encoding="utf-8")
f = [x for x in r.shapeRecords() if x.record["ADMIN"] == "India"][0].shape
parts = [f.points[a:b] for a, b in zip(f.parts, list(f.parts[1:]) + [len(f.points)])]
def area(p): return abs(sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(p, p[1:])))/2
def P(lon, lat): return (lon-82.8)*math.cos(math.radians(22.5)), -(lat-22.0)
def rdp(p, e):
    if len(p) < 3: return p
    (x1, y1), (x2, y2) = p[0], p[-1]; L = math.hypot(x2-x1, y2-y1)
    d = [abs((x2-x1)*(y1-y)-(x1-x)*(y2-y1))/L if L > 1e-9 else math.hypot(x-x1, y-y1) for x, y in p]
    i = max(range(len(d)), key=d.__getitem__)
    return rdp(p[:i+1], e)[:-1]+rdp(p[i:], e) if d[i] > e else [p[0], p[-1]]
sys.setrecursionlimit(10000)
big = max(parts, key=area); isl = [p for p in parts if p is not big and p[0][0] > 91 and p[0][1] < 14.5 and area(p) > 0.01]
main = rdp([P(*q) for q in big], 0.07)
path = lambda p: "M"+"L".join(f"{x*10:.1f} {y*10:.1f}" for x, y in p)+"Z"
pts = {"kerala": (76.55, 9.0), "odisha": (84.9, 19.3)}
xs = [x*10 for x, _ in main]; ys = [y*10 for _, y in main]
json.dump({"d": path(main), "islands": "".join(path(rdp([P(*q) for q in p], 0.03)) for p in isl), "coast": {k: [round(v*10, 1) for v in P(*q)] for k, q in pts.items()}, "box": [min(xs), min(ys), max(xs), max(ys)]}, open("src/thorium/india.json", "w"))
print(len(main), "points; lon/lat box", f.bbox, "Andaman and Nicobar islands:", len(isl), [round(v) for v in (min(xs), min(ys), max(xs), max(ys))])
