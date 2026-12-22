/* 四個 3D 場景：gate 封包閘道、room 機房與辦公室、device 防火牆設備、topo 網路架構 */
(function () {
  "use strict";
  var T = window.THREE, K = G3.k, mat = K.mat, add = K.add, B = K.B, R = K.R, C = K.C, tex = K.tex, tube = K.tube;
  var RED = "#d63a1e", GREEN = "#1f9d55", YEL = "#ffc414", INK = "#20262e", BLUE = "#2f6fde";
  function V(x, y, z) { return new T.Vector3(x, y, z); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function spotsOf(scene, pos) {
    return Object.keys(FW_SPOTS[scene]).filter(function (id) { return pos[id]; }).map(function (id) {
      var p = pos[id]; return { id: id, label: FW_SPOTS[scene][id][0], pos: V(p[0], p[1], p[2]), face: p[3] ? V(0, 0, p[3]) : null, on: false };
    });
  }

  /* ── 面板貼圖 ── */
  var TX = null;
  function faces() {
    if (TX) return TX;
    function led(c, x, y, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
    TX = {
      server: tex(512, 96, function (c, w, h) {
        c.fillStyle = "#2a3038"; c.fillRect(0, 0, w, h);
        for (var i = 0; i < 8; i++) { c.fillStyle = "#171b20"; c.fillRect(20 + i * 50, 12, 44, 72); c.fillStyle = "#4a525d"; c.fillRect(24 + i * 50, 16, 36, 8); led(c, 30 + i * 50, 76, "#35e07f"); }
        c.fillStyle = "#14181c"; c.fillRect(428, 12, 70, 72); led(c, 446, 30, "#4aa8ff"); led(c, 466, 30, "#35e07f");
      }),
      sw: tex(512, 48, function (c, w, h) {
        c.fillStyle = "#3b444f"; c.fillRect(0, 0, w, h);
        for (var i = 0; i < 24; i++) { c.fillStyle = "#0e1114"; c.fillRect(24 + i * 17 + (i > 11 ? 10 : 0), 8, 14, 14); c.fillRect(24 + i * 17 + (i > 11 ? 10 : 0), 26, 14, 14); led(c, 0, 0, "#3b444f"); }
        for (i = 0; i < 4; i++) { c.fillStyle = "#c9d0d6"; c.fillRect(450 + (i % 2) * 26, 8 + (i > 1 ? 18 : 0), 22, 14); }
        for (i = 0; i < 24; i++) { c.fillStyle = Math.random() < 0.7 ? "#35e07f" : "#ffc414"; c.fillRect(28 + i * 17 + (i > 11 ? 10 : 0), 23, 4, 2); }
      }),
      patch: tex(512, 48, function (c, w, h) {
        c.fillStyle = "#d5dadd"; c.fillRect(0, 0, w, h);
        for (var i = 0; i < 24; i++) { c.fillStyle = "#222"; c.fillRect(14 + i * 20, 18, 14, 16); c.fillStyle = "#fff"; c.fillRect(14 + i * 20, 6, 14, 8); }
      }),
      fw: tex(512, 96, function (c, w, h) {
        c.fillStyle = RED; c.fillRect(0, 0, w, h); c.fillStyle = "#1a1e23"; c.fillRect(130, 14, 366, 68);
        c.fillStyle = "#fff"; c.font = "900 30px Arial"; c.fillText("FIRE", 18, 44); c.fillText("WALL", 18, 74);
        for (var i = 0; i < 12; i++) { c.fillStyle = "#c4cad0"; c.fillRect(146 + i * 28, 22, 22, 22); c.fillRect(146 + i * 28, 52, 22, 22); c.fillStyle = "#050607"; c.fillRect(149 + i * 28, 26, 16, 14); c.fillRect(149 + i * 28, 56, 16, 14); }
      }),
      ups: tex(512, 96, function (c, w, h) {
        c.fillStyle = "#15191d"; c.fillRect(0, 0, w, h); c.fillStyle = "#0b2f44"; c.fillRect(196, 20, 120, 54);
        c.fillStyle = "#7fe3ff"; c.font = "700 22px Arial"; c.fillText("UPS 100%", 206, 54);
        c.fillStyle = "#2a3038"; for (var i = 0; i < 9; i++) { c.fillRect(20 + i * 18, 18, 8, 60); c.fillRect(340 + i * 18, 18, 8, 60); }
      }),
      blank: tex(64, 16, function (c, w, h) { c.fillStyle = "#1c2127"; c.fillRect(0, 0, w, h); c.fillStyle = "#12161a"; for (var i = 0; i < 6; i++) c.fillRect(6 + i * 9, 4, 5, 8); }),
      screen: tex(256, 160, function (c, w, h) {
        c.fillStyle = "#eef6ff"; c.fillRect(0, 0, w, h); c.fillStyle = BLUE; c.fillRect(0, 0, w, 22);
        c.fillStyle = "#b7cbe6"; for (var i = 0; i < 5; i++) c.fillRect(14, 38 + i * 22, 90 + (i * 37) % 60, 10); c.fillStyle = "#1f9d55";
        [40, 70, 55, 90, 76].forEach(function (v, i) { c.fillRect(170 + i * 15, 145 - v, 10, v); });
      }),
      bad: tex(256, 160, function (c, w, h) {
        c.fillStyle = "#b3170a"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "900 90px Arial"; c.textAlign = "center"; c.fillText("!", w / 2, 92); c.font = "700 26px Arial"; c.fillText("LOCKED", w / 2, 134);
      })
    };
    return TX;
  }
  function faced(parent, w, h, d, t, x, y, z) {
    var side = mat("#262c34", { metalness: 0.4, roughness: 0.5 });
    var k = "f_" + t; if (!faced[k]) faced[k] = new T.MeshStandardMaterial({ map: faces()[t], roughness: 0.55, metalness: 0.15 });
    var m = new T.Mesh(B(w, h, d), [side, side, side, side, faced[k], side]);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  function desk(parent, x, z, screens, chairShirt) {
    var g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
    add(g, R(1.4, 0.05, 0.7, 0.02), "#f2f0ea", 0, 0.74, 0);
    [[-0.64, -0.3], [0.64, -0.3], [-0.64, 0.3], [0.64, 0.3]].forEach(function (p) { add(g, B(0.05, 0.72, 0.05), "#6d7682", p[0], 0.36, p[1]); });
    var sm = new T.MeshStandardMaterial({ map: faces().screen, emissive: "#ffffff", emissiveMap: faces().screen, emissiveIntensity: 0.35, roughness: 0.4 });
    add(g, R(0.62, 0.38, 0.03, 0.01), INK, 0, 1.06, -0.2);
    add(g, new T.PlaneGeometry(0.57, 0.33), sm, 0, 1.06, -0.183, true);
    add(g, B(0.05, 0.14, 0.05), INK, 0, 0.84, -0.21); add(g, B(0.24, 0.015, 0.16), INK, 0, 0.775, -0.2);
    add(g, B(0.4, 0.015, 0.13), "#dfe3e7", 0, 0.775, 0.08); add(g, C(0.035, 0.09), RED, 0.5, 0.81, 0.05);
    if (screens) screens.push(sm);
    if (chairShirt) {
      add(g, R(0.46, 0.07, 0.44, 0.03), "#3a4350", 0, 0.46, 0.62); add(g, R(0.44, 0.5, 0.06, 0.03), "#3a4350", 0, 0.78, 0.86);
      add(g, C(0.03, 0.42), "#8b94a0", 0, 0.23, 0.62); add(g, C(0.22, 0.04), "#8b94a0", 0, 0.03, 0.62);
      K.person(g, 0, 0.6, chairShirt, ["#2b2320", "#4c3426", "#1d1d22"][Math.abs(Math.round(x * 3 + z)) % 3], true);
    }
    return g;
  }
  function rack(parent, x, z, units, open) {
    var g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
    var fr = mat("#1b2026", { metalness: 0.45, roughness: 0.45 });
    add(g, B(0.6, 0.06, 1), fr, 0, 2.03, 0); add(g, B(0.6, 0.08, 1), fr, 0, 0.04, 0);
    add(g, B(0.03, 2, 1), fr, -0.285, 1.03, 0); add(g, B(0.03, 2, 1), fr, 0.285, 1.03, 0); add(g, B(0.6, 2, 0.02), fr, 0, 1.03, -0.49);
    var y = 1.96, H = { sw: 0.05, patch: 0.05, fw: 0.1, server: 0.1, ups: 0.2, blank: 0.05 }, out = {};
    units.forEach(function (u) {
      var h = H[u]; y -= h / 2 + 0.006;
      var m = faced(g, 0.53, h, 0.8, u, 0, y, 0.05); (out[u] = out[u] || []).push(m); y -= h / 2 + 0.006;
    });
    if (open) { var d = add(g, B(0.6, 1.95, 0.025), new T.MeshStandardMaterial({ color: "#1b2026", metalness: 0.4, roughness: 0.4, transparent: true, opacity: 0.35 }), -0.3 + 0, 1.03, 0.5 + 0.3); d.rotation.y = Math.PI / 2; d.position.x = -0.31; }
    g.userData.units = out; return g;
  }

  /* ════════ gate：封包閘道 ════════ */
  G3.def("gate", function () {
    var s = K.base("#e6eaed", [-6, 14, 9, 15]), screens = [], packs = [], st = { mode: "on", rate: 0.55, acc: 0, manual: null };
    var fl = add(s, new T.PlaneGeometry(80, 60), mat("#c3ccd3", { roughness: 0.95 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2;
    var road = add(s, B(30, 0.04, 2.6), "#f8f9fa", 0, 0.02, 0); road.castShadow = false;
    [-1, 1].forEach(function (k) { add(s, B(30, 0.05, 0.06), "#aab3bc", 0, 0.03, k * 1.3); });
    /* 網際網路 */
    var globe = new T.Group(); globe.position.set(-9.6, 2.5, -0.4); s.add(globe);
    add(globe, new T.SphereGeometry(1.75, 40, 28), mat("#2f6fde", { roughness: 0.35 }));
    var wire = new T.Mesh(new T.SphereGeometry(1.79, 18, 12), new T.MeshBasicMaterial({ color: "#cfe0ff", wireframe: true, transparent: true, opacity: 0.5 })); globe.add(wire);
    add(s, C(0.9, 0.7, 32), "#c4ccd4", -9.6, 0.35, -0.4);
    [[-7.4, 3.6, -3.4], [-11.4, 4.2, -3.6], [-6.4, 4.4, -5]].forEach(function (p) { [[0, 0, .5], [.55, -.08, .38], [-.55, -.1, .36]].forEach(function (q) { add(s, new T.SphereGeometry(q[2], 18, 14), mat("#ffffff", { roughness: 1 }), p[0] + q[0], p[1] + q[1], p[2]); }); });
    /* 磚牆：中央留一個門洞，防火牆設備架在門楣 */
    var wall = new T.Group(); s.add(wall);
    var bricks = [], bw = 0.62, bh = 0.3;
    for (var r = 0; r < 10; r++) for (var i = -9; i <= 9; i++) {
      var z = i * bw + (r % 2 ? bw / 2 : 0); if (Math.abs(z) > 5.4) continue;
      if (Math.abs(z) < 1.45 && r < 6) continue; bricks.push([z, r * bh + bh / 2]);
    }
    var im = new T.InstancedMesh(R(0.55, bh - 0.03, bw - 0.03, 0.03), new T.MeshStandardMaterial({ roughness: 0.85 }), bricks.length), M = new T.Matrix4(), col = new T.Color();
    bricks.forEach(function (b, i) { M.setPosition(0, b[1], b[0]); im.setMatrixAt(i, M); col.set(["#d63a1e", "#c23318", "#e04a2c", "#cf3a20"][i * 7 % 4]); im.setColorAt(i, col); });
    im.castShadow = im.receiveShadow = true; wall.add(im);
    var jamb = mat("#20262e", { metalness: 0.4, roughness: 0.4 });
    add(wall, B(0.8, 1.86, 0.16), jamb, 0, 0.93, -1.36); add(wall, B(0.8, 1.86, 0.16), jamb, 0, 0.93, 1.36); add(wall, B(0.8, 0.16, 2.88), jamb, 0, 1.88, 0);
    var app = faced(wall, 2.5, 0.46, 0.9, "fw", 0, 3.28, 0); app.rotation.y = -Math.PI / 2; app.position.x = -0.1;
    var beamM = new T.MeshBasicMaterial({ color: "#35e07f", transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false });
    var beam = add(wall, new T.PlaneGeometry(2.6, 1.8), beamM, 0, 0.9, 0, true); beam.rotation.y = Math.PI / 2;
    /* 辦公室 */
    var of = add(s, B(9.2, 0.06, 9.4), "#8fc4b4", 7.6, 0.0, 0); of.castShadow = false;
    [[5, -2.9, "#2f6fde"], [7.2, -2.9, "#1f9d55"], [9.4, -2.9, "#8a5bd6"], [5, 2.5, "#e08b1e"], [7.2, 2.5, "#2a9aa8"], [9.4, 2.5, "#c94f7c"]].forEach(function (p) { desk(s, p[0], p[1], screens, p[2]); });
    rack(s, 11.3, -0.9, ["patch", "sw", "server", "server", "server", "server", "blank", "ups"]).rotation.y = -Math.PI / 2;
    rack(s, 11.3, 0.1, ["patch", "sw", "server", "server", "server", "blank", "server", "ups"]).rotation.y = -Math.PI / 2;
    [[3.4, -4.1], [11.4, 3.6]].forEach(function (p) { add(s, C(0.22, 0.4), "#f4f5f6", p[0], 0.2, p[1]); for (var i = 0; i < 6; i++) { var l = add(s, new T.SphereGeometry(0.22, 10, 8), "#2e8b57", p[0] + Math.cos(i) * 0.18, 0.65 + i * 0.09, p[1] + Math.sin(i * 2) * 0.18); l.scale.set(1, 1.3, 1); } });
    var pg = R(0.52, 0.52, 0.52, 0.09), pm = { good: mat(GREEN, { roughness: 0.4 }), bad: mat("#b3170a", { roughness: 0.4 }), ask: mat(YEL, { roughness: 0.4 }) };
    var spike = new T.ConeGeometry(0.09, 0.2, 8);
    function mk(kind) {
      var g = new T.Group(); add(g, pg, pm[kind]);
      add(g, B(0.54, 0.1, 0.54), mat("#ffffff"), 0, 0.02, 0);
      if (kind === "bad") [[0, .34, 0, 0, 0], [.34, 0, 0, 0, -1.57], [-.34, 0, 0, 0, 1.57], [0, 0, .34, 1.57, 0], [0, 0, -.34, -1.57, 0]].forEach(function (p) { var c = add(g, spike, pm.bad, p[0], p[1], p[2]); c.rotation.set(p[3], 0, p[4]); });
      g.position.set(-8, 0.42, rnd(-0.8, 0.8)); s.add(g);
      var o = { g: g, kind: kind, v: 3.4, st: "go", t: 0 }; packs.push(o); return o;
    }
    function hurt(n) { screens.forEach(function (m, i) { var b = i < n; if (m.userData.b !== b) { m.userData.b = b; m.map = m.emissiveMap = faces()[b ? "bad" : "screen"]; m.needsUpdate = true; } }); }
    var api = {
      scene: s, fov: 34, near: 4, far: 34, maxPolar: 1.45,
      views: { main: { p: [-6.5, 8.6, 19], t: [0.3, 0.7, 0] }, hero: { p: [-9.5, 6.8, 18], t: [-0.4, 1.9, 0] }, close: { p: [-7.5, 3.6, 6.6], t: [0.4, 1.35, 0] }, office: { p: [0.8, 6.2, 11.5], t: [7.4, 0.6, 0] } },
      cue: function (c) {
        st.manual = null; st.hits = 0;
        packs.forEach(function (p) { s.remove(p.g); }); packs.length = 0; hurt(0);
        if (c === "open") { st.mode = "open"; return "main"; }
        if (c === "hero") { st.mode = "on"; return "hero"; }
        if (c === "manual") { st.mode = "manual"; return "close"; }
        st.mode = "on"; return c === "close" || c === "office" ? c : "main";
      },
      present: function () { packs.forEach(function (p) { s.remove(p.g); }); packs.length = 0; st.manual = mk("ask"); },
      judge: function (allow, bad) {
        var p = st.manual; if (!p) return; st.manual = null;
        s.remove(p.g); packs.splice(packs.indexOf(p), 1);
        var n = mk(bad ? "bad" : "good"); n.g.position.copy(p.g.position); n.force = allow ? "in" : "out"; n.v = 6;
      },
      hurt: hurt,
      update: function (dt, t) {
        globe.rotation.y += dt * 0.25;
        var ty = st.mode === "open" ? -4 : 0; wall.position.y += (ty - wall.position.y) * Math.min(1, dt * 3);
        beam.position.y = 0.9; beamM.opacity = 0.2 + 0.1 * Math.sin(t * 4);
        if (st.mode !== "manual") { st.acc += dt; if (st.acc > st.rate) { st.acc = 0; mk(Math.random() < 0.42 ? "bad" : "good"); } }
        for (var i = packs.length - 1; i >= 0; i--) {
          var p = packs[i], g = p.g; p.t += dt;
          var pass = p.force ? p.force === "in" : st.mode === "open" || p.kind === "good";
          if (p.st === "go") {
            if (p.kind === "ask" && g.position.x > -2.1) { g.position.y = 0.42 + Math.sin(t * 3) * 0.05; g.rotation.y += dt; continue; }
            g.position.x += p.v * dt; g.position.y = 0.42 + Math.abs(Math.sin(p.t * 5)) * 0.1;
            if (!pass && g.position.x > -0.75) { p.st = "bounce"; p.vy = 3.2; beamM.color.set("#ff3b1f"); setTimeout(function () { beamM.color.set("#35e07f"); }, 220); }
            if (g.position.x > 5 + (i % 3) * 2) { p.st = "end"; if (p.kind === "bad") hurt(Math.min(6, st.hits = (st.hits || 0) + 1)); }
          } else if (p.st === "bounce") {
            p.vy -= 9 * dt; g.position.x -= 5 * dt; g.position.y += p.vy * dt; g.rotation.z += 7 * dt;
            if (g.position.y < 0.1) p.st = "end";
          } else { g.scale.multiplyScalar(1 - Math.min(0.9, dt * 6)); if (g.scale.x < 0.08) { s.remove(g); packs.splice(i, 1); } }
        }
      }
    };
    return api;
  });

  /* ════════ room：機房與辦公室 ════════ */
  G3.def("room", function () {
    var s = K.base("#dfe5e9", [5, 13, 9, 11]), leds = [];
    var tile = tex(256, 256, function (c, w, h) { c.fillStyle = "#f3f5f6"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c3cad0"; c.lineWidth = 5; c.strokeRect(0, 0, w, h); }, [13, 11]);
    var carpet = tex(256, 256, function (c, w, h) { c.fillStyle = "#8fbcae"; c.fillRect(0, 0, w, h); c.fillStyle = "#83b1a3"; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2); }, [5, 4]);
    add(s, B(8, 0.3, 7), [mat("#9aa4ad"), mat("#9aa4ad"), new T.MeshStandardMaterial({ map: tile, roughness: 0.4 }), mat("#9aa4ad"), mat("#9aa4ad"), mat("#9aa4ad")], -2.4, -0.15, 0);
    add(s, B(6.2, 0.3, 7), [mat("#9aa4ad"), mat("#9aa4ad"), new T.MeshStandardMaterial({ map: carpet, roughness: 0.95 }), mat("#9aa4ad"), mat("#9aa4ad"), mat("#9aa4ad")], 4.75, -0.15, 0);
    add(s, B(14.3, 3.1, 0.14), "#fbfcfc", 0.75, 1.55, -3.5); add(s, B(0.14, 3.1, 7), "#fbfcfc", -6.4, 1.55, 0);
    add(s, B(14.3, 0.25, 0.03), RED, 0.75, 2.62, -3.42, true);
    /* 玻璃隔間與門禁 */
    var glass = new T.MeshPhysicalMaterial({ color: "#d6f0f2", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0, side: T.DoubleSide });
    add(s, B(0.05, 2.6, 4.6), glass, 1.62, 1.3, -1.15, true); add(s, B(0.05, 2.3, 1.1), glass, 1.62, 1.15, 1.9, true);
    [[-3.4], [1.2], [2.5], [-1.1]].forEach(function (z) { add(s, B(0.09, 2.65, 0.09), INK, 1.62, 1.32, z[0]); }); add(s, B(0.1, 0.1, 6), INK, 1.62, 2.65, -0.45);
    add(s, R(0.06, 0.24, 0.15, 0.02), INK, 1.72, 1.2, 1.2); var card = add(s, B(0.01, 0.05, 0.07), new T.MeshBasicMaterial({ color: "#35e07f" }), 1.756, 1.26, 1.2, true);
    add(s, B(0.04, 0.4, 0.04), "#c4cad0", 1.7, 1.1, 1.5);
    /* 機櫃列 */
    var U = [["patch", "patch", "sw", "sw", "server", "server", "server", "server", "server", "blank", "blank", "server", "server", "ups"],
      ["patch", "sw", "blank", "server", "server", "server", "server", "server", "server", "server", "server", "server", "blank", "ups"],
      ["patch", "patch", "sw", "blank", "blank", "fw", "blank", "fw", "blank", "blank", "sw", "blank", "server", "server", "server", "server", "blank", "ups"],
      ["patch", "sw", "server", "server", "blank", "server", "server", "server", "server", "server", "server", "blank", "ups"],
      ["patch", "patch", "sw", "server", "server", "server", "blank", "server", "server", "server", "server", "ups"]];
    var racks = U.map(function (u, i) { return rack(s, -4.6 + i * 0.66, -1.9, u, false); });
    racks[2].position.z = -1.9;
    var fws = racks[2].userData.units.fw, fy = fws[0].position.y;
    add(racks[2], B(0.04, 0.02, 0.02), mat("#ffc414"), 0, fy, 0.5, true).visible = false;
    /* 機櫃前方跳線 */
    [["#ffc414", -0.2, 1.93, fy + 0.02, -0.02], ["#2f6fde", -0.12, 1.87, fy, 0.05], ["#1f9d55", 0.02, 1.81, fy - 0.02, 0.12], ["#2f6fde", 0.1, 1.81, fws[1].position.y, 0.18], ["#d63a1e", 0.16, fy, fws[1].position.y, 0.2]].forEach(function (c) {
      tube(racks[2], [[c[1], c[2], 0.46], [c[1] + 0.03, c[2] - 0.02, 0.58], [c[4], (c[2] + c[3]) / 2, 0.62], [c[4], c[3], 0.46]], 0.007, c[0]);
    });
    racks.forEach(function (g) { ["server", "sw", "fw"].forEach(function (k) { (g.userData.units[k] || []).forEach(function (u) { var l = add(g, B(0.012, 0.012, 0.004), new T.MeshBasicMaterial({ color: k === "fw" ? "#ffe07a" : "#35e07f" }), 0.24, u.position.y, 0.455, true); leds.push({ m: l, p: rnd(0, 6), f: rnd(2, 9) }); }); }); });
    /* 線槽 */
    add(s, B(3.6, 0.03, 0.42), mat("#c4cad0", { metalness: 0.5, roughness: 0.4 }), -3.3, 2.5, -1.9); add(s, B(3.6, 0.1, 0.03), "#c4cad0", -3.3, 2.54, -2.1); add(s, B(3.6, 0.1, 0.03), "#c4cad0", -3.3, 2.54, -1.7);
    ["#ffc414", "#2f6fde", "#2f6fde", "#1f9d55", "#d63a1e"].forEach(function (c, i) { tube(s, [[-5, 2.56 + (i % 2) * 0.03, -2.02 + i * 0.06], [-3.2, 2.56, -2.02 + i * 0.06], [-1.4, 2.57, -2.02 + i * 0.06], [1.6, 2.72, -1.9 + i * 0.06], [4.2, 2.72, -2.4 + i * 0.1], [6.8, 2.7, -3.1]], 0.02, c); });
    [-4.4, -3.3, -2.2].forEach(function (x, i) { tube(s, [[x, 2.55, -1.9], [x + 0.03, 2.35, -1.95], [x, 2.06, -1.95]], 0.03, ["#2f6fde", "#ffc414", "#1f9d55"][i]); });
    /* 空調、UPS、氣體滅火、監視器、溫溼度 */
    add(s, R(1.1, 1.95, 0.8, 0.03), "#eef1f3", -0.35, 0.98, -2.95); for (var i = 0; i < 7; i++) add(s, B(0.9, 0.04, 0.02), "#a9b2bb", -0.35, 0.35 + i * 0.1, -2.54, true);
    add(s, B(0.4, 0.2, 0.02), "#0b2f44", -0.35, 1.6, -2.54, true); add(s, B(0.3, 0.02, 0.01), new T.MeshBasicMaterial({ color: "#7fe3ff" }), -0.35, 1.6, -2.525, true);
    var ups = add(s, R(0.9, 1.3, 0.8, 0.03), "#2a3038", 0.85, 0.65, -2.9); add(s, B(0.4, 0.22, 0.02), "#0b2f44", 0.85, 1.05, -2.49, true); add(s, B(0.3, 0.05, 0.01), new T.MeshBasicMaterial({ color: "#35e07f" }), 0.85, 1.05, -2.475, true);
    [0, 1].forEach(function (i) { add(s, C(0.15, 1.35), mat(RED, { roughness: 0.35 }), -6.05, 0.68, 0.6 + i * 0.4); add(s, new T.SphereGeometry(0.15, 20, 12), mat(RED, { roughness: 0.35 }), -6.05, 1.35, 0.6 + i * 0.4); add(s, C(0.05, 0.16), "#c4cad0", -6.05, 1.54, 0.6 + i * 0.4); });
    tube(s, [[-6.05, 1.6, 0.6], [-6.05, 2.2, 0.8], [-6.05, 2.8, 0.8], [-5.2, 2.85, 0.4], [-3.4, 2.85, 0]], 0.025, RED);
    add(s, C(0.12, 0.05), "#f7f8f8", 0.9, 2.86, -3.2); add(s, new T.SphereGeometry(0.1, 20, 12), mat("#111418", { roughness: 0.1 }), 0.9, 2.8, -3.15);
    /* 維運人員與推車 */
    K.person(s, -3.5, 0.55, "#1c2a4a", "#6a625a"); var cart = new T.Group(); cart.position.set(-2.5, 0, 0.6); s.add(cart);
    add(cart, R(0.7, 0.04, 0.5, 0.01), "#c4cad0", 0, 0.9, 0); add(cart, R(0.7, 0.04, 0.5, 0.01), "#c4cad0", 0, 0.3, 0); [[-.32, -.22], [.32, -.22], [-.32, .22], [.32, .22]].forEach(function (p) { add(cart, B(0.03, 0.9, 0.03), "#6d7682", p[0], 0.46, p[1]); });
    add(cart, B(0.38, 0.02, 0.26), INK, 0, 0.93, 0.05); var ls = add(cart, B(0.38, 0.25, 0.015), [mat(INK), mat(INK), mat(INK), mat(INK), new T.MeshStandardMaterial({ map: faces().screen, emissive: "#fff", emissiveMap: faces().screen, emissiveIntensity: .4 }), mat(INK)], 0, 1.05, -0.09); ls.rotation.x = -0.2;
    /* 辦公區 */
    [[3.1, -1.9, "#2f6fde"], [4.9, -1.9, "#e08b1e"], [6.7, -1.9, "#1f9d55"], [3.1, 0.9, "#c94f7c"], [4.9, 0.9, "#2a9aa8"], [6.7, 0.9, "#8a5bd6"]].forEach(function (p) { desk(s, p[0], p[1], null, p[2]); });
    add(s, C(0.2, 0.05), "#ffffff", 4.9, 2.86, -3.0); add(s, B(0.3, 0.3, 0.04), "#ffffff", 4.9, 2.2, -3.4); var ap = add(s, C(0.03, 0.02), new T.MeshBasicMaterial({ color: "#2f6fde" }), 4.9, 2.82, -2.98, true);
    add(s, C(0.24, 0.45), "#f4f5f6", 7.5, 0.22, 2.9); for (i = 0; i < 7; i++) add(s, new T.SphereGeometry(0.24, 10, 8), "#2e8b57", 7.5 + Math.cos(i) * 0.2, 0.7 + i * 0.1, 2.9 + Math.sin(i * 2) * 0.2);
    var rx = racks[2].position.x;
    return {
      scene: s, fov: 36, near: 1.2, far: 24, maxPolar: 1.5,
      spots: spotsOf("room", { rack: [-4.6, 1.5, -1.3], fw: [rx - 0.05, fy - 0.05, -1.4], sw: [rx + 0.1, 1.84, -1.4], srv: [-1.95, 1.15, -1.35], ups: [0.85, 1.35, -2.5], cool: [-0.35, 2.0, -2.5], fire: [-6, 1.75, 0.8], door: [1.75, 1.45, 1.2], cctv: [0.9, 2.75, -3.1], pc: [4.9, 1.35, 0.7], ap: [4.9, 2.4, -3.3] }),
      views: { overview: { p: [2.6, 7.2, 12.2], t: [0.5, 0.7, -0.6] }, office: { p: [6.2, 4.2, 7.2], t: [4.7, 0.8, -0.6] }, rack: { p: [-2.6, 2.0, 2.4], t: [-3.25, 1.15, -1.9], k: 0.6 }, fw: { p: [rx + 0.35, fy + 0.18, 0.05], t: [rx, fy - 0.09, -1.5], k: 0.7 }, env: { p: [-0.4, 3.0, 5.2], t: [-1.2, 1.2, -1.8] }, door: { p: [4.4, 2.4, 4.4], t: [1.4, 1.2, 0.2] } },
      cue: function (c) { return c; },
      update: function (dt, t) { leds.forEach(function (l) { l.m.visible = Math.sin(t * l.f + l.p) > -0.35; }); card.visible = Math.sin(t * 2) > -0.6; ap.visible = Math.sin(t * 3) > 0; }
    };
  });

  /* ════════ device：防火牆設備 ════════ */
  G3.def("device", function () {
    var s = K.base("#e3e8eb", [-5, 11, 9, 9]), W = 8, H = 1.3, D = 4.6, ports = {}, blinks = [], cables = {};
    var fl = add(s, new T.PlaneGeometry(60, 60), mat("#d3dade", { roughness: 0.6 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2;
    add(s, R(11, 0.16, 7, 0.06), "#f7f8f8", 0, 0.08, 0);
    var g = new T.Group(); g.position.y = 0.26; s.add(g);
    var steel = mat("#2a3038", { metalness: 0.55, roughness: 0.42 });
    add(g, B(W, 0.06, D - 0.1), steel, 0, 0.03, -0.04); add(g, B(0.06, H, D), steel, -W / 2, H / 2, 0); add(g, B(0.06, H, D), steel, W / 2, H / 2, 0);
    add(g, B(W, H, 0.06), steel, 0, H / 2, -D / 2);
    [-1, 1].forEach(function (k) { add(g, B(0.4, H, 0.06), steel, k * (W / 2 + 0.2), H / 2, D / 2 - 0.02); [0.3, 1].forEach(function (y) { var c = add(g, C(0.07, 0.03), "#c4cad0", k * (W / 2 + 0.24), y, D / 2 + 0.02); c.rotation.x = Math.PI / 2; }); });
    var P = { console: [-2.95, 0.42], mgmt: [-2.3, 0.42], usb: [-2.95, 0.93], usb2: [-2.3, 0.93], ha1: [-1.35, 0.93], ha2: [-1.35, 0.42], wan1: [-0.55, 0.93], wan2: [-0.55, 0.42], dmz: [0.2, 0.93], dmz2: [0.2, 0.42], lan1: [0.95, 0.93], lan2: [0.95, 0.42], lan3: [1.48, 0.93], lan4: [1.48, 0.42], lan5: [2.01, 0.93], lan6: [2.01, 0.42], sfp1: [2.78, 0.93], sfp2: [2.78, 0.42], sfp3: [3.42, 0.93], sfp4: [3.42, 0.42] };
    var NM = { console: "CONSOLE", mgmt: "MGMT", usb: "USB1", usb2: "USB2", ha1: "HA1", ha2: "HA2", wan1: "WAN1", wan2: "WAN2", dmz: "DMZ1", dmz2: "DMZ2", sfp1: "X1", sfp2: "X2", sfp3: "X3", sfp4: "X4" };
    var S = 160, face = tex(W * S, H * S, function (c, w, h) {
      c.fillStyle = "#20262e"; c.fillRect(0, 0, w, h); c.fillStyle = RED; c.fillRect(0, 0, 14, h); c.fillRect(0, h - 10, w, 10);
      function X(x) { return (x + W / 2) * S; } function Y(y) { return h - y * S; }
      [["#7a4a08", -1.7, -1.0], ["#8d2412", -0.92, -0.18], ["#7a5a00", -0.16, 0.56], ["#1d4b2f", 0.6, 2.36], ["#1f3e74", 2.42, 3.8]].forEach(function (b) { c.fillStyle = b[0]; c.fillRect(X(b[1]), 14, X(b[2]) - X(b[1]), h - 36); });
      c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "700 18px Arial";
      Object.keys(P).forEach(function (k) { c.fillText(NM[k] || k.toUpperCase().replace("LAN", "LAN "), X(P[k][0]), Y(P[k][1] + 0.235)); });
      c.textAlign = "left"; c.font = "700 15px Arial"; ["PWR", "STATUS", "HA", "ALARM"].forEach(function (t, i) { c.fillText(t, 60, 52 + i * 34); });
    });
    add(g, B(W, H, 0.06), [steel, steel, steel, steel, new T.MeshStandardMaterial({ map: face, roughness: 0.5, metalness: 0.2 }), steel], 0, H / 2, D / 2 - 0.03);
    var bez = mat("#cfd5da", { metalness: 0.85, roughness: 0.25 }), hole = mat("#050607", { roughness: 1 }), gold = mat("#e0a81c", { metalness: 0.8, roughness: 0.3 });
    var LC = ["#35e07f", "#35e07f", "#35e07f", "#5a1a10"], lights = LC.map(function (c, i) { var m = add(g, C(0.045, 0.03), new T.MeshBasicMaterial({ color: c }), -3.78, H - (45 + i * 34) / S, D / 2 + 0.01, true); m.rotation.x = Math.PI / 2; return m; });
    Object.keys(P).forEach(function (k) {
      var p = P[k], q = new T.Group(); q.position.set(p[0], p[1], D / 2); g.add(q); var usb = k.indexOf("usb") === 0, sfp = k.indexOf("sfp") === 0, hit;
      if (usb) { hit = add(q, B(0.36, 0.16, 0.06), bez, 0, 0, 0.02); add(q, B(0.3, 0.1, 0.01), hole, 0, 0, 0.05, true); add(q, B(0.26, 0.035, 0.012), mat("#2f6fde"), 0, 0.02, 0.055, true); }
      else if (sfp) { hit = add(q, B(0.5, 0.26, 0.08), bez, 0, 0, 0.03); add(q, B(0.42, 0.18, 0.01), hole, 0, 0, 0.072, true); add(q, B(0.42, 0.02, 0.014), bez, 0, -0.02, 0.074, true); }
      else {
        hit = add(q, B(0.42, 0.34, 0.08), bez, 0, 0, 0.03); add(q, B(0.32, 0.2, 0.01), hole, 0, 0.015, 0.072, true); add(q, B(0.14, 0.06, 0.012), hole, 0, -0.105, 0.072, true);
        for (var i = 0; i < 8; i++) add(q, B(0.014, 0.05, 0.01), gold, -0.112 + i * 0.032, 0.085, 0.074, true);
        [-1, 1].forEach(function (z) { var l = add(q, B(0.05, 0.025, 0.012), new T.MeshBasicMaterial({ color: z < 0 ? "#35e07f" : "#ffc414" }), z * 0.15, 0.145, 0.074, true); l.visible = false; blinks.push({ m: l, k: k, p: rnd(0, 6), f: rnd(6, 14) }); });
      }
      hit.userData.id = k; ports[k] = { g: q, hit: hit };
    });
    /* 背面 */
    [-2.7, -0.9].forEach(function (x, i) {
      add(g, B(1.6, 1.05, 0.1), "#4a535f", x, 0.65, -D / 2 - 0.06); add(g, B(0.42, 0.34, 0.06), hole, x + 0.45, 0.42, -D / 2 - 0.12); add(g, B(0.5, 0.07, 0.16), RED, x - 0.4, 0.95, -D / 2 - 0.16);
      var f = add(g, C(0.28, 0.04, 28), hole, x - 0.3, 0.48, -D / 2 - 0.12); f.rotation.x = Math.PI / 2;
      add(g, C(0.04, 0.03), new T.MeshBasicMaterial({ color: "#35e07f" }), x + 0.6, 0.95, -D / 2 - 0.12, true).rotation.x = Math.PI / 2;
      tube(g, [[x + 0.45, 0.42, -D / 2 - 0.12], [x + 0.45, 0.4, -D / 2 - 0.7], [x + 0.6 + i * 0.4, 0.05, -D / 2 - 1.3], [x + 1 + i * 0.8, -0.1, -D / 2 - 1.8]], 0.06, "#111418");
    });
    var fans = [1, 2.05, 3.1].map(function (x) {
      add(g, B(0.95, 0.95, 0.06), "#39414b", x, 0.65, -D / 2 - 0.05); var h = add(g, C(0.42, 0.03, 32), hole, x, 0.65, -D / 2 - 0.08); h.rotation.x = Math.PI / 2;
      var fg = new T.Group(); fg.position.set(x, 0.65, -D / 2 - 0.11); g.add(fg); for (var i = 0; i < 7; i++) { var b = add(fg, B(0.13, 0.34, 0.015), "#7b8591", 0, 0, 0, true); b.position.set(Math.sin(i / 7 * 6.283) * 0.22, Math.cos(i / 7 * 6.283) * 0.22, 0); b.rotation.z = -i / 7 * 6.283; b.rotation.y = 0.5; } add(fg, C(0.08, 0.04), "#20262e", 0, 0, 0, true).rotation.x = Math.PI / 2; return fg;
    });
    /* 內部 */
    add(g, B(W - 0.4, 0.05, D - 0.5), mat("#17603a", { roughness: 0.6 }), 0, 0.12, 0);
    var hs = new T.Group(); hs.position.set(-1.6, 0.16, 0.1); g.add(hs); add(hs, B(1.3, 0.12, 1.3), "#aeb6be", 0, 0.05, 0); for (var i = 0; i < 11; i++) add(hs, B(0.04, 0.5, 1.3), mat("#c9d0d6", { metalness: 0.7, roughness: 0.35 }), -0.6 + i * 0.12, 0.34, 0);
    add(g, B(0.95, 0.14, 0.95), "#101317", 0.6, 0.22, 0.4); add(g, B(0.8, 0.02, 0.8), mat(RED), 0.6, 0.3, 0.4);
    [0, 1, 2, 3].forEach(function (i) { add(g, B(0.07, 0.42, 1.5), "#1d7a4a", -0.5 + i * 0.16, 0.34, -1); });
    add(g, R(1.2, 0.16, 0.8, 0.03), mat("#c4cad0", { metalness: 0.6, roughness: 0.3 }), 2.6, 0.24, -0.7); add(g, B(0.8, 0.01, 0.4), "#2f6fde", 2.6, 0.325, -0.7);
    [[1.9, 0.9], [2.3, 1.1], [3.1, 0.6], [-3, -1.2], [-3.2, 0.8]].forEach(function (p) { add(g, C(0.1, 0.26), "#2b3a66", p[0], 0.26, p[1]); });
    var lid = new T.Group(); lid.position.y = H; g.add(lid); add(lid, B(W + 0.06, 0.05, D), steel, 0, 0.02, 0);
    for (i = 0; i < 16; i++) add(lid, B(0.06, 0.01, 1.1), "#11151a", -3.4 + i * 0.16, 0.05, -1.2, true);
    var tag = tex(400, 200, function (c, w, h) { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#14171c"; c.font = "900 40px 'Noto Sans TC',sans-serif"; c.fillText("資產編號", 20, 54); c.font = "900 46px Arial"; c.fillText("NET-FW-001", 20, 108); for (var i = 0; i < 60; i++) c.fillRect(20 + i * 6, 128, i * 7 % 4 + 1, 54); });
    var tg = add(lid, new T.PlaneGeometry(1.5, 0.75), new T.MeshStandardMaterial({ map: tag, roughness: 0.7 }), 2.6, 0.052, 1.4, true); tg.rotation.x = -Math.PI / 2;
    var lidOpen = false, alarm = false, y0 = g.position.y, z1 = D / 2 + 0.1;
    var sp = {}; Object.keys(P).forEach(function (k) { sp[k] = [P[k][0], P[k][1] + y0, z1, 1]; });
    sp.ha = [-1.35, 0.93 + y0, z1, 1]; sp.lan = [1.48, 1.32 + y0, z1, 1]; sp.sfp = [3.1, 1.32 + y0, z1, 1]; sp.led = [-3.78, 1.32 + y0, z1, 1]; sp.psu = [-1.8, 1.3 + y0, -D / 2 - 0.2, -1]; sp.fan = [2.05, 1.3 + y0, -D / 2 - 0.2, -1]; sp.tag = [2.6, H + y0 + 0.1, 1.4]; sp.cpu = [-1.6, 1.1, 0.1]; sp.npu = [0.6, 0.7, 0.4]; sp.ram = [-0.25, 0.95, -1]; sp.ssd = [2.6, 0.75, -0.7];
    var views = { persp: { p: [-6.4, 5.4, 10.4], t: [0, 0.8, 0] }, front: { p: [0, 1.9, 10.6], t: [0, 0.85, 1] }, back: { p: [1.6, 3.6, -10.4], t: [0, 0.8, 0] }, open: { p: [-3.4, 8.6, 7.4], t: [0, 0.6, 0] }, left: { p: [-3.4, 1.7, 6.2], t: [-2.6, 0.9, 2.3], k: 0.6 }, mid: { p: [-0.6, 1.7, 6.2], t: [-0.5, 0.9, 2.3], k: 0.6 }, right: { p: [2.6, 1.7, 6.4], t: [2.1, 0.9, 2.3], k: 0.6 }, tag: { p: [2.6, 5.6, 5.8], t: [2.3, 1.2, 0.8] } };
    function unplug() { Object.keys(cables).forEach(function (k) { g.remove(cables[k].g); }); cables = {}; }
    function plug(k, color) {
      if (cables[k] || !P[k]) return;
      var c = new T.Group(), p = P[k]; c.position.set(p[0], p[1], D / 2 + 0.05); g.add(c); var sf = k.indexOf("sfp") === 0;
      add(c, B(sf ? 0.36 : 0.28, 0.18, 0.4), sf ? bez : mat("#e8f1f4", { transparent: true, opacity: 0.85 }), 0, 0.01, 0.2); add(c, C(0.075, 0.3), color, 0, 0, 0.5).rotation.x = Math.PI / 2;
      var dy = p[1] > 0.7 ? 1 : 0;
      tube(c, [[0, 0, 0.5], [0, 0, 0.95], [p[0] * 0.12, -0.3 - dy * 0.4, 1.35], [p[0] * 0.35, -p[1] - 0.02, 1.7], [p[0] * 0.6, -p[1] - 0.02, 2.4]], 0.055, color);
      cables[k] = { g: c, t: 0 };
    }
    return {
      scene: s, fov: 34, near: 2.4, far: 22, maxPolar: 1.52, spots: spotsOf("device", sp), views: views, plug: plug, unplug: unplug, ports: Object.keys(P),
      cue: function (c) {
        lidOpen = c === "open"; alarm = c === "alarm";
        if (c === "wired") { [["wan1", "#e08b1e"], ["wan2", "#e08b1e"], ["ha1", "#d63a1e"], ["ha2", "#d63a1e"], ["dmz", "#ffc414"], ["lan1", "#1f9d55"], ["lan2", "#1f9d55"], ["mgmt", "#8a5bd6"], ["sfp1", "#2ec4d6"]].forEach(function (x) { plug(x[0], x[1]); }); return "persp"; }
        if (c === "alarm") return "left";
        return views[c] ? c : { console: "left", mgmt: "left", usb: "left", led: "left", ha: "mid", wan: "mid", dmz: "mid", lan: "right", sfp: "right" }[c] || "persp";
      },
      update: function (dt, t) {
        var ty = lidOpen ? H + 2.3 : H; lid.position.y += (ty - lid.position.y) * Math.min(1, dt * 3); lid.rotation.x += ((lidOpen ? -0.55 : 0) - lid.rotation.x) * Math.min(1, dt * 3); lid.position.z += ((lidOpen ? -1.6 : 0) - lid.position.z) * Math.min(1, dt * 3);
        fans.forEach(function (f) { f.rotation.z += dt * 9; });
        lights[3].material.color.set(alarm && Math.sin(t * 7) > 0 ? "#ff3b1f" : "#5a1a10");
        blinks.forEach(function (b) { b.m.visible = !!cables[b.k] && cables[b.k].t >= 1 && Math.sin(t * b.f + b.p) > -0.2; });
        Object.keys(cables).forEach(function (k) { var c = cables[k]; if (c.t < 1) { c.t = Math.min(1, c.t + dt * 2.2); var e = 1 - Math.pow(1 - c.t, 3); c.g.position.z = D / 2 + 0.05 + (1 - e) * 2.4; } });
      }
    };
  });

  /* ════════ topo：網路架構 ════════ */
  G3.def("topo", function () {
    var s = K.base("#e4e9ec", [-6, 16, 8, 14]), flows = [], packs = [], slabs = {};
    var fl = add(s, new T.PlaneGeometry(90, 70), mat("#c6cfd6", { roughness: 0.95 }), 0, 0, 0); fl.rotation.x = -Math.PI / 2;
    var Z = { internet: [-8.6, 0, "#2f6fde", 3, 3], vpn: [-7.2, 6, "#2a9aa8", 3.4, 2.6], dmz: [-4.4, -5.8, "#ffc414", 3.8, 2.8], mgmt: [1.2, -6.6, "#8a5bd6", 3, 2.6], srv: [7, -5, "#1f9d55", 4.2, 3], lan: [8.6, 0.9, "#e08b1e", 4.4, 3.4], guest: [5.6, 6.2, "#c94f7c", 3.4, 2.6], ot: [-0.6, 6.8, "#6d7682", 4, 2.8] };
    Object.keys(Z).forEach(function (k) {
      var z = Z[k], g = new T.Group(); g.position.set(z[0], 0, z[1]); s.add(g);
      var m = new T.MeshStandardMaterial({ color: z[2], roughness: 0.6 }); add(g, R(z[3], 0.24, z[4], 0.1), m, 0, 0.12, 0); add(g, R(z[3] - 0.3, 0.06, z[4] - 0.3, 0.02), "#ffffff", 0, 0.25, 0);
      slabs[k] = { g: g, m: m, c: z[2] };
      if (k !== "vpn") { var L = tube(s, [[z[0], 0.12, z[1]], [z[0] * 0.66, 0.12, z[1] * 0.66], [z[0] * 0.33, 0.12, z[1] * 0.33], [0, 0.12, 0]], 0.07, z[2]); L.castShadow = false; }
    });
    tube(s, [[-7.2, 0.12, 6], [-8, 0.12, 4], [-8.6, 0.12, 2], [-8.6, 0.12, 0]], 0.12, "#2a9aa8", { transparent: true, opacity: 0.55 });
    /* 各區模型 */
    var cl = slabs.internet.g; [[0, 1.4, 0, .9], [.85, 1.2, .1, .65], [-.85, 1.2, 0, .65], [.3, 1.8, 0, .6], [0, 1.1, .5, .6]].forEach(function (p) { add(cl, new T.SphereGeometry(p[3], 24, 18), mat("#ffffff", { roughness: 1 }), p[0], p[1], p[2]); });
    var hm = slabs.vpn.g; add(hm, B(1, 0.8, 0.9), "#f7f3ea", -0.8, 0.68, 0); var rf = add(hm, new T.ConeGeometry(0.88, 0.6, 4), RED, -0.8, 1.38, 0); rf.rotation.y = Math.PI / 4; add(hm, B(0.22, 0.42, 0.02), "#7a4a22", -0.8, 0.5, 0.46); add(hm, B(0.9, 1.5, 0.8), "#8fb7c9", 0.75, 1.03, 0); for (var i = 0; i < 9; i++) add(hm, B(0.18, 0.2, 0.02), "#fff7cf", 0.47 + (i % 3) * 0.28, 0.65 + Math.floor(i / 3) * 0.4, 0.41, true);
    function mini(g, x, z, u) { var r = rack(g, x, z, u || ["patch", "sw", "server", "server", "server", "server", "server", "server", "blank", "ups"]); r.position.y = 0.28; r.scale.setScalar(0.72); return r; }
    mini(slabs.dmz.g, -0.8, 0); mini(slabs.dmz.g, 0.1, 0); add(slabs.dmz.g, new T.SphereGeometry(0.36, 24, 18), "#2f6fde", 1.15, 0.85, 0.2); var ring = add(slabs.dmz.g, new T.TorusGeometry(0.36, 0.02, 8, 40), "#ffffff", 1.15, 0.85, 0.2); ring.rotation.x = 1.4; add(slabs.dmz.g, C(0.2, 0.22), INK, 1.15, 0.39, 0.2);
    [-1.3, -0.55, 0.2].forEach(function (x) { mini(slabs.srv.g, x, 0); }); [0, 1, 2].forEach(function (i) { add(slabs.srv.g, C(0.42, 0.26, 32), i === 1 ? "#ffffff" : "#1f9d55", 1.35, 0.42 + i * 0.29, 0); });
    [[-1.1, -0.5, "#2f6fde"], [0.3, -0.5, "#e08b1e"], [1.4, 0.7, "#1f9d55"], [-0.3, 0.8, "#c94f7c"]].forEach(function (p) { var d = desk(slabs.lan.g, p[0], p[1], null, p[2]); d.scale.setScalar(0.72); d.position.y = 0.28; });
    var md = desk(slabs.mgmt.g, -0.2, -0.1, null, "#1c2a4a"); md.scale.setScalar(0.85); md.position.y = 0.28; add(slabs.mgmt.g, R(0.5, 0.62, 0.12, 0.05), "#8a5bd6", 1, 0.75, 0); add(slabs.mgmt.g, new T.TorusGeometry(0.17, 0.045, 10, 24, Math.PI), "#c4cad0", 1, 1.06, 0);
    K.person(slabs.guest.g, -0.8, 0, "#c94f7c", "#4c3426").position.y = 0.28; add(slabs.guest.g, C(0.09, 0.9), INK, 0.5, 0.7, 0); [0.25, 0.45, 0.65].forEach(function (r) { var t = add(slabs.guest.g, new T.TorusGeometry(r, 0.04, 8, 24, Math.PI * 0.6), "#2f6fde", 0.5, 1.15, 0); t.rotation.z = Math.PI * 0.2; });
    var ot = slabs.ot.g; add(ot, B(2.6, 0.18, 0.5), INK, 0, 0.55, 0.5); [-0.9, -0.1, 0.7].forEach(function (x) { add(ot, R(0.32, 0.28, 0.32, 0.03), "#d9a066", x, 0.78, 0.5); });
    var arm = new T.Group(); arm.position.set(-0.2, 0.28, -0.5); ot.add(arm); add(arm, C(0.26, 0.24), "#e08b1e", 0, 0.12, 0); var a1 = add(arm, R(0.2, 0.9, 0.2, 0.05), "#e08b1e", 0, 0.65, 0); a1.rotation.x = 0.3; var a2 = add(arm, R(0.16, 0.8, 0.16, 0.05), "#e08b1e", 0, 1.15, 0.5); a2.rotation.x = 1.4;
    /* 防火牆 HA */
    var core = new T.Group(); s.add(core); add(core, C(1.75, 0.3, 48), INK, 0, 0.15, 0); add(core, C(1.6, 0.34, 48), RED, 0, 0.18, 0);
    var f1 = faced(core, 2.2, 0.5, 1.2, "fw", 0, 0.68, 0.0), f2 = faced(core, 2.2, 0.5, 1.2, "fw", 0, 1.3, 0.0);
    f1.material = f1.material.slice(); f2.material = f2.material.slice(); f1.material[4] = f1.material[4].clone(); f2.material[4] = f2.material[4].clone();
    var pk = R(0.3, 0.3, 0.3, 0.06), burst = add(s, new T.TorusGeometry(0.6, 0.1, 10, 32), new T.MeshBasicMaterial({ color: "#ff3b1f", transparent: true, opacity: 0 }), 0, 0.8, 0, true); burst.rotation.x = Math.PI / 2;
    var F = {
      overview: [["lan", "internet", GREEN], ["internet", "dmz", GREEN], ["lan", "srv", GREEN]], internet: [["internet", "dmz", GREEN], ["internet", "lan", RED, 1]], dmz: [["internet", "dmz", GREEN]], lan: [["lan", "internet", GREEN], ["lan", "srv", GREEN]], srv: [["lan", "srv", GREEN]], mgmt: [["mgmt", "srv", GREEN], ["mgmt", "dmz", GREEN]],
      web: [["internet", "dmz", GREEN]], atk: [["internet", "srv", RED, 1], ["internet", "lan", RED, 1]], dmzdb: [["dmz", "srv", GREEN], ["dmz", "lan", RED, 1]], guest: [["guest", "internet", GREEN], ["guest", "srv", RED, 1], ["guest", "lan", RED, 1]], vpn: [["vpn", "srv", "#2a9aa8"]], ha: [["lan", "internet", GREEN], ["internet", "dmz", GREEN]], ot: [["lan", "ot", RED, 1], ["mgmt", "ot", GREEN]], flat: [], seg: [["lan", "srv", RED, 1], ["lan", "ot", RED, 1]]
    };
    var infect = null, haT = 0, ha = false;
    function pos(k) { return V(Z[k][0], 0.5, Z[k][1]); }
    function path(a, b) { var o = [pos(a)]; if (a === "vpn") o.push(pos("internet")); o.push(V(0, 0.75, 0)); if (b === "vpn") o.push(pos("internet")); o.push(pos(b)); return o; }
    var views = { overview: { p: [-3, 15.5, 17.5], t: [0, 0, 0.4] }, net: { p: [-9, 7.5, 11], t: [-3.4, 0.4, 0] }, core: { p: [-2.6, 4, 6.4], t: [0, 0.8, 0] } };
    Object.keys(Z).forEach(function (k) { views[k] = { p: [Z[k][0] * 0.72 - 1.5, 6.6, Z[k][1] * 0.72 + 8.6], t: [Z[k][0] * 0.72, 0.4, Z[k][1] * 0.72] }; });
    return {
      scene: s, fov: 36, near: 4, far: 40, maxPolar: 1.35, views: views,
      spots: spotsOf("topo", { internet: [-8.6, 2.6, 0], vpn: [-7.2, 2.3, 6], dmz: [-4.4, 2.2, -5.8], mgmt: [1.2, 1.9, -6.6], srv: [7, 2.2, -5], lan: [8.6, 1.7, 0.9], guest: [5.6, 2.2, 6.2], ot: [-0.6, 2.1, 6.8], fw: [0, 2.0, 0] }),
      cue: function (c) {
        packs.forEach(function (p) { s.remove(p.m); }); packs.length = 0; flows = (F[c] || F.overview).map(function (f, i) { return { f: f, t: i * 0.5 }; });
        ha = c === "ha"; haT = 0; infect = c === "flat" ? Object.keys(Z).filter(function (k) { return k !== "internet" && k !== "vpn"; }).sort(function (a) { return a === "lan" ? -1 : 0; }) : c === "seg" ? ["lan"] : null;
        if (infect) infect.t = 0; Object.keys(slabs).forEach(function (k) { slabs[k].m.color.set(slabs[k].c); }); f1.material[4].color.set("#fff"); f2.material[4].color.set("#fff");
        return { web: "net", atk: "overview", dmzdb: "overview", ha: "core", flat: "overview", seg: "overview", guest: "overview", ot: "ot", vpn: "vpn" }[c] || (views[c] ? c : "overview");
      },
      update: function (dt, t) {
        arm.rotation.y = Math.sin(t) * 0.7; ring.rotation.z += dt; burst.material.opacity *= 1 - Math.min(1, dt * 3); burst.scale.setScalar(1 + (1 - burst.material.opacity) * 1.6);
        if (ha) { haT += dt; var dead = haT > 3; f1.material[4].color.set(dead ? "#3a3f45" : "#fff"); core.position.x = haT > 2.6 && haT < 3 ? Math.sin(t * 60) * 0.03 : 0; f2.position.x = dead ? 0.0 : 0; } else core.position.x = 0;
        if (infect) { infect.t += dt; infect.forEach(function (k, i) { if (infect.t > 0.8 + i * 0.8) slabs[k].m.color.set(Math.sin(t * 6) > 0 ? "#ff2a10" : "#a3150a"); }); }
        flows.forEach(function (o) { o.t -= dt; if (o.t <= 0) { o.t = 1.15; var m = add(s, pk, mat(o.f[2], { roughness: 0.35 })), pts = path(o.f[0], o.f[1]); m.position.copy(pts[0]); packs.push({ m: m, pts: pts, i: 0, stop: o.f[3] }); } });
        for (var i = packs.length - 1; i >= 0; i--) {
          var p = packs[i], q = p.pts[p.i + 1], d = q.clone().sub(p.m.position), L = d.length(), st = dt * 5.2;
          if (p.stop && p.i === p.pts.length - 2 || p.stop && L < 1.7 && q.x === 0 && q.z === 0) { burst.material.opacity = 0.9; s.remove(p.m); packs.splice(i, 1); continue; }
          if (L <= st) { p.m.position.copy(q); p.i++; if (p.i >= p.pts.length - 1) { s.remove(p.m); packs.splice(i, 1); } } else { p.m.position.add(d.multiplyScalar(st / L)); p.m.rotation.y += dt * 3; }
        }
      }
    };
  });
})();
