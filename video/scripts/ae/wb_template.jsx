/*  Indian Monsoon · Whiteboard  —  After Effects builder
    File > Scripts > Run Script File…  and choose this file (keep the "assets" folder next to it).
    Needs: After Effects CC 2019 or newer, and the font "Patrick Hand" installed (assets/PatrickHand-Regular.ttf).

    It builds a fully editable project:
      MAIN · Indian Monsoon Whiteboard (1920x1080, 24 fps)
        └ BOARD · all pages (1800x860)  — page comps, "Focus Camera" null, "Attention Spotlight"
            └ PAGE 01 hook … PAGE 16 outro  — one text layer per handwritten line, one shape layer per stroke,
                                              marker highlights, and the "Marker" pen
    Text stays live text, strokes stay shape paths, and every reveal is a plain keyframe you can move.  */

(function () {
var DATA = /*__DATA__*/null;

var FONT = "PatrickHand-Regular";
var INK = [0.137, 0.125, 0.114];
var HL = [0.965, 0.827, 0.42];          // highlighter yellow
var base = File($.fileName).parent.fsName;

function fpath(n) { return base + "/assets/" + n; }
function prop(o, names) { for (var i = 0; i < names.length; i++) o = o.property(names[i]); return o; }
function xf(layer, n) { return layer.property("ADBE Transform Group").property(n); }
function holdAll(p) { for (var k = 1; k <= p.numKeys; k++) p.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); }
function linearSpatial(p) {
    for (var k = 1; k <= p.numKeys; k++) {
        p.setInterpolationTypeAtKey(k, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
        try { p.setSpatialAutoBezierAtKey(k, false); p.setSpatialContinuousAtKey(k, false); } catch (e) {}
    }
}
function easeAll(p) {
    var e = new KeyframeEase(0, 60);
    for (var k = 1; k <= p.numKeys; k++) {
        var dims = (p.propertyValueType === PropertyValueType.TwoD) ? 2 : 1; var arr = [];
        for (var d = 0; d < dims; d++) arr.push(e);
        try { p.setTemporalEaseAtKey(k, arr, arr); } catch (err) {}
    }
}
function mkShape(s) {
    var sh = new Shape(); sh.vertices = s.v; sh.inTangents = s.i; sh.outTangents = s.o; sh.closed = (s.c === 1); return sh;
}
function ellipseShape(cx, cy, rx, ry) {
    var k = 0.5523, sh = new Shape();
    sh.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
    sh.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]];
    sh.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]];
    sh.closed = true; return sh;
}
function newShapeLayer(comp, name) {
    var l = comp.layers.addShape(); l.name = name;
    xf(l, "ADBE Anchor Point").setValue([0, 0]); xf(l, "ADBE Position").setValue([0, 0]);
    return l;
}
function addGroup(layer, name) {
    var g = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"); g.name = name; return g;
}
function vecs(g) { return g.property("ADBE Vectors Group"); }
function addStroke(g, col, w) {
    var st = vecs(g).addProperty("ADBE Vector Graphic - Stroke");
    st.property("ADBE Vector Stroke Color").setValue(col);
    st.property("ADBE Vector Stroke Width").setValue(w);
    st.property("ADBE Vector Stroke Line Cap").setValue(2);
    st.property("ADBE Vector Stroke Line Join").setValue(2);
    return st;
}
function addFill(g, col) {
    var f = vecs(g).addProperty("ADBE Vector Graphic - Fill");
    f.property("ADBE Vector Fill Color").setValue(col); return f;
}
function addRect(g, w, h, x, y, r) {
    var rc = vecs(g).addProperty("ADBE Vector Shape - Rect");
    rc.property("ADBE Vector Rect Size").setValue([w, h]);
    rc.property("ADBE Vector Rect Position").setValue([x, y]);
    rc.property("ADBE Vector Rect Roundness").setValue(r || 0); return rc;
}
function addText(comp, name, s, size, col, just, x, y, fontName) {
    var l = comp.layers.addText(s); l.name = name;
    var tp = l.property("ADBE Text Properties").property("ADBE Text Document");
    var td = tp.value;
    td.resetCharStyle(); td.resetParagraphStyle();
    td.font = fontName || FONT; td.fontSize = size; td.applyFill = true; td.fillColor = col; td.applyStroke = false; td.tracking = 0;
    td.justification = just === 1 ? ParagraphJustification.CENTER_JUSTIFY : just === 2 ? ParagraphJustification.RIGHT_JUSTIFY : ParagraphJustification.LEFT_JUSTIFY;
    tp.setValue(td);
    xf(l, "ADBE Position").setValue([x, y]);
    return l;
}
function addSelector(animator) {
    return animator.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
}
function setAdv(sel, name, v) { try { sel.property("ADBE Text Range Advanced").property(name).setValue(v); } catch (e) {} }

/* ---------- handwriting reveal: characters appear left to right while the marker writes ---------- */
function writeOn(textLayer, t0, dur) {
    var an = textLayer.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
    an.name = "Handwriting reveal";
    an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
    var sel = addSelector(an);
    setAdv(sel, "ADBE Text Selector Smoothness", 0);
    var st = sel.property("ADBE Text Percent Start");
    st.setValuesAtTimes([t0, t0 + dur], [0, 100]);
}
/* ---------- draw-on for strokes, sketches and arrows ---------- */
function drawOn(g, t0, dur) {
    var tr = vecs(g).addProperty("ADBE Vector Filter - Trim");
    tr.property("ADBE Vector Trim Type").setValue(2);       // trim multiple shapes individually = draw sub-paths in order
    tr.property("ADBE Vector Trim End").setValuesAtTimes([t0, t0 + dur], [0, 100]);
    return tr;
}

/* ---------- the marker pen ---------- */
function makePen(comp, pen) {
    var l = newShapeLayer(comp, "Marker (pen)");
    // shape groups render top-of-list first: cap, band, body, neck, tip
    var cap = addGroup(l, "cap"); addRect(cap, 18, 14, 0, -97, 4); var capF = addFill(cap, INK); addStroke(cap, [0.17, 0.17, 0.17], 2);
    var band = addGroup(l, "band"); addRect(band, 18, 14, 0, -43, 0); var bandF = addFill(band, INK);
    var body = addGroup(l, "body"); addRect(body, 18, 71, 0, -56.5, 5); addFill(body, [0.957, 0.957, 0.949]); addStroke(body, [0.17, 0.17, 0.17], 2);
    var neck = addGroup(l, "neck"); addRect(neck, 14, 11, 0, -16.5, 2); addFill(neck, [0.227, 0.227, 0.227]);
    var tip = addGroup(l, "tip"); var tp = vecs(tip).addProperty("ADBE Vector Shape - Group");
    tp.property("ADBE Vector Shape").setValue(mkShape({ v: [[0, 0], [-5, -12], [5, -12]], i: [[0, 0], [0, 0], [0, 0]], o: [[0, 0], [0, 0], [0, 0]], c: 1 }));
    var tipF = addFill(tip, INK);
    xf(l, "ADBE Rotate Z").setValue(38); xf(l, "ADBE Scale").setValue([140, 140]);
    var pos = xf(l, "ADBE Position");
    pos.setValuesAtTimes(pen.t, pen.p); linearSpatial(pos);
    var fills = [capF, bandF, tipF];
    for (var f = 0; f < fills.length; f++) { var c = fills[f].property("ADBE Vector Fill Color"); c.setValuesAtTimes(pen.ct, pen.c); holdAll(c); }
    return l;
}

function buildPage(pg, parentFolder) {
    var comp = app.project.items.addComp("PAGE " + pg.name, DATA.BW, DATA.BH, 1, DATA.total, DATA.fps);
    comp.parentFolder = parentFolder; comp.bgColor = [1, 1, 1];
    for (var i = 0; i < pg.items.length; i++) {
        var it = pg.items[i];
        if (it.k === "t") {
            if (it.hl) {   // marker highlight swipes in behind titles and big words once they are written
                var h = newShapeLayer(comp, it.n.substr(0, 3) + " highlight");
                var hg = addGroup(h, "Highlighter");
                var hp = vecs(hg).addProperty("ADBE Vector Shape - Group");
                var mid = (it.hl.x0 + it.hl.x1) / 2;
                hp.property("ADBE Vector Shape").setValue(mkShape({ v: [[it.hl.x0, it.hl.y + 3], [mid, it.hl.y - 2], [it.hl.x1, it.hl.y + 2]], i: [[0, 0], [-60, 0], [0, 0]], o: [[0, 0], [60, 0], [0, 0]], c: 0 }));
                drawOn(hg, it.at + it.dur, 0.45);
                var hs = addStroke(hg, HL, it.hl.w); hs.property("ADBE Vector Stroke Line Cap").setValue(1);
                h.blendingMode = BlendingMode.MULTIPLY; xf(h, "ADBE Opacity").setValue(75);
                h.inPoint = it.at + it.dur;
            }
            var tl = addText(comp, it.n, it.s, it.size, it.c, it.j, it.x, it.y);
            writeOn(tl, it.at, it.dur);
            tl.inPoint = it.at;
        } else {
            var sl = newShapeLayer(comp, it.n);
            var g = addGroup(sl, "Stroke");      // first group = drawn on top
            for (var b = 0; b < it.sh.length; b++) vecs(g).addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(mkShape(it.sh[b]));
            drawOn(g, it.at, it.dur);
            var st = addStroke(g, it.c, it.w);
            if (it.dash) {
                var ds = st.property("ADBE Vector Stroke Dashes");
                ds.addProperty("ADBE Vector Stroke Dash 1").setValue(it.dash[0]);
                ds.addProperty("ADBE Vector Stroke Gap 1").setValue(it.dash[1] || it.dash[0]);
            }
            if (it.fill) {
                var fg = addGroup(sl, "Fill");
                for (var a = 0; a < it.sh.length; a++) vecs(fg).addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(mkShape(it.sh[a]));
                var fl = addFill(fg, it.fill);
                fl.property("ADBE Vector Fill Opacity").setValuesAtTimes([it.at + it.dur, it.at + it.dur + 0.4], [0, it.fo * 100]);
            }
            sl.inPoint = it.at;
        }
    }
    makePen(comp, pg.pen);
    return comp;
}

var ct = [], cp = [], cs = [];
function pushView(t, vw) {
    if (ct.length && t <= ct[ct.length - 1]) t = ct[ct.length - 1] + 0.01;
    var z = DATA.BW / vw[2];
    var vx = Math.max(0, Math.min(DATA.BW - vw[2], vw[0])), vy = Math.max(0, Math.min(DATA.BH - vw[2] * DATA.BH / DATA.BW, vw[1]));
    ct.push(t); cp.push([-vx * z, -vy * z]); cs.push([z * 100, z * 100]);
}
var af = null;
function imp(n) { var it = app.project.importFile(new ImportOptions(File(fpath(n)))); it.parentFolder = af; return it; }

app.beginUndoGroup("Build Indian Monsoon whiteboard");
try {
    var t0 = new Date().getTime();
    var root = app.project.items.addFolder("Indian Monsoon Whiteboard");
    var pf = app.project.items.addFolder("Pages"); pf.parentFolder = root;
    af = app.project.items.addFolder("Assets"); af.parentFolder = root;
    var audio = imp("soundtrack.mp3"), seal = imp("modus_raison_seal.png"), full = imp("modus_raison_full.png");

    /* ---- BOARD comp: every page, the focus camera and the attention spotlight ---- */
    var board = app.project.items.addComp("BOARD · all pages", DATA.BW, DATA.BH, 1, DATA.total, DATA.fps);
    board.parentFolder = root;
    var camNull = board.layers.addNull(DATA.total); camNull.name = "Focus Camera (zoom off by default)";
    xf(camNull, "ADBE Anchor Point").setValue([0, 0]); xf(camNull, "ADBE Position").setValue([0, 0]);
    var zt = camNull.property("ADBE Effect Parade").addProperty("ADBE Checkbox Control"); zt.name = "Zoom to focus";
    zt.property(1).setValue(0);
    var pageLayers = [];
    for (var p = 0; p < DATA.pages.length; p++) {
        var pg = DATA.pages[p];
        var pc = buildPage(pg, pf);
        var pl = board.layers.add(pc); pl.name = pc.name;
        pl.startTime = 0; pl.inPoint = pg.inT; pl.outPoint = pg.outT;
        pl.parent = camNull;
        if (p > 0) xf(pl, "ADBE Opacity").setValuesAtTimes([pg.segStart - 0.45, pg.segStart - 0.1], [0, 100]);
        pageLayers.push(pl);
        // camera views for this page (board starts in full view; each cue eases over 1.3 s)
        var v = [0, 0, DATA.BW]; var tt = pg.inT;
        pushView(tt, v);
        for (var c = 0; c < pg.cams.length; c++) { var cm = pg.cams[c]; pushView(cm.t, v); v = [cm.x, cm.y, cm.w]; pushView(cm.t + 1.3, v); }
        $.writeln("page " + pg.name + " done");
    }
    var cpos = xf(camNull, "ADBE Position"), cscl = xf(camNull, "ADBE Scale");
    cpos.setValuesAtTimes(ct, cp); cscl.setValuesAtTimes(ct, cs); easeAll(cscl);
    cpos.expression = 'effect("Zoom to focus")(1) == 1 ? value : [0, 0]';
    cscl.expression = 'effect("Zoom to focus")(1) == 1 ? value : [100, 100]';

    // attention spotlight: a soft white wash over everything except the area being written
    var spotL = board.layers.addSolid([1, 1, 1], "Attention Spotlight", DATA.BW, DATA.BH, 1, DATA.total);
    var dim = spotL.property("ADBE Effect Parade").addProperty("ADBE Slider Control"); dim.name = "Dim amount (%)"; dim.property(1).setValue(45);
    xf(spotL, "ADBE Opacity").expression = 'effect("Dim amount (%)")(1)';
    var mk = spotL.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); mk.name = "Focus area"; mk.inverted = true;
    mk.property("ADBE Mask Feather").setValue([160, 160]);
    var st = [], sv = [];
    for (var q = 0; q < DATA.pages.length; q++) {
        var sp = DATA.pages[q].spot;
        for (var r = 0; r < sp.length; r++) {
            var tm = sp[r].t;
            // hold on the last area, then glide to the next one in 0.35 s
            if (st.length && tm - 0.35 > st[st.length - 1] + 0.02) { st.push(tm - 0.35); sv.push(sv[sv.length - 1]); }
            if (st.length && tm <= st[st.length - 1]) tm = st[st.length - 1] + 0.02;
            st.push(tm); sv.push(ellipseShape(sp[r].x, sp[r].y, sp[r].rx, sp[r].ry));
        }
    }
    mk.property("ADBE Mask Shape").setValuesAtTimes(st, sv);

    /* ---- MAIN comp ---- */
    var dur = DATA.total + DATA.endCard;
    var main = app.project.items.addComp("MAIN · Indian Monsoon Whiteboard", 1920, 1080, 1, dur, DATA.fps);
    main.parentFolder = root; main.bgColor = [0.847, 0.827, 0.776];
    var bg = main.layers.addSolid([0.847, 0.827, 0.776], "Wall", 1920, 1080, 1, dur);
    var frame = newShapeLayer(main, "Whiteboard frame");
    var fgp = addGroup(frame, "Board"); addRect(fgp, DATA.BW, DATA.BH, DATA.boardX + DATA.BW / 2, DATA.boardY + DATA.BH / 2, 10);
    addFill(fgp, [0.984, 0.984, 0.976]); addStroke(fgp, [0.725, 0.725, 0.706], 5);
    var dsh = frame.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
    dsh.property("ADBE Drop Shadow-0002").setValue(28 / 100 * 255); dsh.property("ADBE Drop Shadow-0004").setValue(10); dsh.property("ADBE Drop Shadow-0005").setValue(26);
    var bl = main.layers.add(board); bl.name = "BOARD · all pages";
    xf(bl, "ADBE Position").setValue([DATA.boardX + DATA.BW / 2, DATA.boardY + DATA.BH / 2]);
    bl.outPoint = DATA.total;
    var tray = newShapeLayer(main, "Marker tray");
    var tg = addGroup(tray, "Tray"); addRect(tg, 600, 12, 960, 899, 4); addFill(tg, [0.663, 0.663, 0.639]);
    var cols = [[0.137, 0.125, 0.114], [0.141, 0.337, 0.769], [0.824, 0.231, 0.18], [0.122, 0.541, 0.298]];
    for (var m = 0; m < 4; m++) { var mg = addGroup(tray, "Marker " + (m + 1)); addRect(mg, 62, 10, 931 + m * 78, 889, 5); addFill(mg, cols[m]); }
    tray.outPoint = DATA.total;

    // captions: one live text layer per caption line, the spoken word turns blue
    for (var k = 0; k < DATA.captions.length; k++) {
        var cpg = DATA.captions[k];
        var cl = addText(main, "CC " + (k < 9 ? "00" : k < 99 ? "0" : "") + (k + 1) + " · " + cpg.s.substr(0, 30), cpg.s, 52, INK, 1, 910, 1008);
        var an = cl.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator"); an.name = "Spoken word";
        an.property("ADBE Text Animator Properties").addProperty("ADBE Text Fill Color").setValue([0.141, 0.337, 0.769]);
        var sel = addSelector(an);
        setAdv(sel, "ADBE Text Range Units", 2); setAdv(sel, "ADBE Text Range Type2", 3);
        var ts = [], s0 = [], s1 = [];
        for (var w = 0; w < cpg.w.length; w++) { ts.push(Math.max(cpg["in"], cpg.w[w][0]) + w * 0.0001); s0.push(cpg.w[w][1]); s1.push(cpg.w[w][1] + 1); }
        var ps = sel.property("ADBE Text Index Start"), pe = sel.property("ADBE Text Index End");
        pe.setValue(1); ps.setValuesAtTimes(ts, s0); pe.setValuesAtTimes(ts, s1); holdAll(ps); holdAll(pe);
        cl.inPoint = cpg["in"]; cl.outPoint = Math.min(cpg.out, DATA.total);
    }

    var logo = main.layers.add(seal); logo.name = "Modus & Raison logo";
    var lpx = 133; xf(logo, "ADBE Scale").setValue([lpx / seal.width * 100, lpx / seal.height * 100]);
    xf(logo, "ADBE Position").setValue([1920 - 32 - lpx / 2, 1080 - 32 - lpx / 2]); xf(logo, "ADBE Opacity").setValue(95);
    logo.outPoint = DATA.total;

    var fade = main.layers.addSolid([0.847, 0.827, 0.776], "Fade in / out", 1920, 1080, 1, DATA.total);
    xf(fade, "ADBE Opacity").setValuesAtTimes([0, 10 / DATA.fps, DATA.total - 16 / DATA.fps, DATA.total - 1 / DATA.fps], [100, 0, 0, 100]);

    // end card
    var ec = main.layers.addSolid([0.992, 0.969, 0.925], "End card · background", 1920, 1080, 1, DATA.endCard); ec.startTime = DATA.total;
    var el = main.layers.add(full); el.name = "End card · logo"; el.startTime = DATA.total;
    var es = 0.74 * 1080 / full.height * 100;
    xf(el, "ADBE Position").setValue([960, 470]);
    xf(el, "ADBE Scale").setValuesAtTimes([DATA.total, dur], [[es * 0.97, es * 0.97], [es * 1.02, es * 1.02]]);
    var et = addText(main, "End card · SUBSCRIBE FOR MORE", "SUBSCRIBE FOR MORE", 49, [0.078, 0.137, 0.247], 1, 960, 945, "Georgia");
    et.startTime = DATA.total; et.inPoint = DATA.total; et.outPoint = dur;
    var eo = [DATA.total, DATA.total + 0.8, dur - 0.6, dur - 0.04];
    xf(el, "ADBE Opacity").setValuesAtTimes(eo, [0, 100, 100, 0]); xf(et, "ADBE Opacity").setValuesAtTimes(eo, [0, 100, 100, 0]);

    var al = main.layers.add(audio); al.name = "Soundtrack (narration + music)";
    main.openInViewer();
    var secs = Math.round((new Date().getTime() - t0) / 1000);
    alert("Indian Monsoon whiteboard built in " + secs + " s.\n\nOpen MAIN · Indian Monsoon Whiteboard.\nTip: BOARD · all pages > Focus Camera > Zoom to focus turns on the camera moves; Attention Spotlight > Dim amount sets the focus wash.");
} catch (err) {
    alert("Build stopped: " + err.toString() + (err.line ? " (line " + err.line + ")" : ""));
}
app.endUndoGroup();
})();
