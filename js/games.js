/* 八個闖關遊戲 */
(function () {
  "use strict";
  var $ = FW.$, $$ = FW.$$, S = FW.S, esc = FW.esc, G, id, root, alive = 0, tm = 0;
  function mood(l, m) { return { w: l.w, t: l.t, m: m || l.m }; }
  function say(l, done) { FW.bubble($("#gsay"), l, done); }
  function ok() { FW.beep("ok"); say(FW.pick(FW_GAMES.fb.ok)); }
  function no() { FW.beep("no"); say(FW.pick(FW_GAMES.fb.no)); }

  function open(n, el) {
    id = n; G = FW_GAMES[n]; root = el; alive++; clearInterval(tm);
    el.innerHTML = '<section class="game g' + n + '"><div class="lhead"><a class="back" href="#home">課程地圖</a><h1><span class="pt">' + FW_LESSONS[n - 1].port + "</span>" + G.name + '</h1><a class="btn ghost" href="#ch' + n + '">回到課程</a></div><div id="gsay" class="say"></div><div id="gbody" class="gbody"></div></section>';
    $("#gbody").innerHTML = '<div class="how"><h2>怎麼玩</h2><p>' + G.how + "</p>" + (n === 8 ? '<div class="who2"><button data-p="F"><img alt="" src="assets/char/auditee-f.webp"><b>阿花</b><small>文件整理派</small></button><button data-p="M"><img alt="" src="assets/char/auditee-m.webp"><b>阿發</b><small>機房現場派</small></button></div>' : '<button class="btn red big" id="gstart">開始</button>') + (S.best[n] != null ? '<p class="note">最佳成績 ' + S.best[n] + " 分 " + FW.stars(S.stars[n] || 0) + "</p>" : "") + "</div>";
    FW.bubble($("#gsay"), G.intro);
    var run = { 1: g1, 2: g2, 3: g3, 4: g4, 5: g5, 6: g6, 7: g7, 8: g8 }[n];
    if (n === 8) $$(".who2 button").forEach(function (b) { b.onclick = function () { g8(b.dataset.p); }; });
    else $("#gstart").onclick = function () { run(); };
  }
  function close() { alive++; clearInterval(tm); }
  /* 結算：60 分一星、75 分二星、90 分三星 */
  function end(score, extra, line) {
    clearInterval(tm); score = Math.max(0, Math.min(100, Math.round(score))); var st = score >= 90 ? 3 : score >= 75 ? 2 : score >= 60 ? 1 : 0;
    S.best[id] = Math.max(S.best[id] || 0, score); S.stars[id] = Math.max(S.stars[id] || 0, st); if (st) S.lesson[id] = 1; FW.save();
    FW.beep(st ? "win" : "no"); say(line || (st === 3 ? FW_GAMES.fb.perfect : st ? FW_GAMES.fb.clear : FW_GAMES.fb.fail));
    $("#gbody").innerHTML = '<div class="result ' + (st ? "win" : "") + '">' + FW.stars(st) + "<h2>" + score + " 分</h2><p>" + (st ? (id < 8 ? "第 " + id + " 關過關，下一關已解鎖。" : "八關全破！可以參加課後測驗了。") : "60 分以上過關，再試一次吧。") + '</p><div class="row">' + (st ? '<a class="btn red" href="#' + (id < 8 ? "ch" + (id + 1) : "exam") + '">' + (id < 8 ? "前往第 " + (id + 1) + " 關" : "參加課後測驗") + "</a>" : "") + '<button class="btn ' + (st ? "ghost" : "red") + '" id="re">再玩一次</button><a class="btn ghost" href="#home">課程地圖</a></div></div>' + (extra || "");
    $("#re").onclick = function () { open(id, root); }; $("#gbody").scrollIntoView({ block: "nearest" });
  }
  function why(good, t, next, label) {
    var d = document.createElement("div"); d.className = "why " + (good ? "good" : "wrong"); d.innerHTML = "<b>" + (good ? "正確" : "不對") + "</b><p>" + esc(t) + '</p><button class="btn red">' + (label || "下一題") + "</button>";
    d.lastChild.onclick = next; return d;
  }

  /* 1 封包守門員 */
  function g1() {
    var q = FW.shuffle(G.packets), i = 0, right = 0, combo = 0, wait = false, left, my = alive;
    $("#gbody").innerHTML = '<div class="g1w"><div class="v3" id="gv"></div><aside><h3>公司政策</h3><ol>' + G.policy.map(function (p) { return "<li>" + p + "</li>"; }).join("") + '</ol></aside></div><div class="pk" id="pk"></div>';
    G3.mount($("#gv"), "gate"); G3.cue("manual"); next();
    function next() {
      if (my !== alive) return; if (i >= q.length) { document.onkeydown = null; return end(right / q.length * 100); }
      wait = false; left = 15; var p = q[i], sc = G3.current(); if (sc) sc.present();
      $("#pk").innerHTML = '<div class="meta"><span>封包 ' + (i + 1) + " / " + q.length + "</span><span>連對 " + combo + '</span></div><div class="bar"><i id="tb"></i></div><dl><div><dt>來源</dt><dd>' + p.s + "</dd></div><div><dt>目的</dt><dd>" + p.d + "</dd></div><div><dt>服務</dt><dd>" + p.v + '</dd></div></dl><div class="row two"><button class="btn deny" data-a="0">阻擋</button><button class="btn allow" data-a="1">放行</button></div>';
      $$("#pk [data-a]").forEach(function (b) { b.onclick = function () { judge(b.dataset.a === "1"); }; });
      clearInterval(tm); tm = setInterval(function () { if (my !== alive) return clearInterval(tm); left -= 0.1; var t = $("#tb"); if (t) t.style.width = Math.max(0, left / 15 * 100) + "%"; if (left <= 0) judge(null); }, 100);
    }
    function judge(a) {
      if (wait) return; wait = true; clearInterval(tm); var p = q[i], good = a === p.ok, sc = G3.current(); if (sc) sc.judge(a === null ? false : a, !p.ok);
      if (good) { right++; combo++; FW.beep("ok"); } else { combo = 0; FW.beep("no"); }
      $("#pk .two").remove(); $("#pk").appendChild(why(good, (a === null ? "時間到。" : "") + "應該" + (p.ok ? "放行" : "阻擋") + "：" + p.why, function () { i++; next(); }, i === q.length - 1 ? "看結果" : "下一個封包")); $("#pk .btn").focus({ preventScroll: true });
    }
    document.onkeydown = function (e) { if (my !== alive) { document.onkeydown = null; return; } if (!wait && e.key === "ArrowLeft") { e.preventDefault(); judge(false); } if (!wait && e.key === "ArrowRight") { e.preventDefault(); judge(true); } };
  }

  /* 2 接線任務 */
  function g2() {
    var i = 0, miss = 0, busy = false, used = {};
    $("#gbody").innerHTML = '<div class="v3 tall" id="gv"></div><div class="task" id="task"></div>';
    G3.mount($("#gv"), "device", hit); var d = G3.current(); if (d) d.unplug(); G3.cue("front");
    /* 每個埠放一個可點的標記（鍵盤也能操作） */
    var ids = ["console", "mgmt", "usb", "ha1", "ha2", "wan1", "wan2", "dmz", "dmz2", "lan1", "lan2", "lan3", "lan4", "lan5", "lan6", "sfp1", "sfp2", "sfp3", "sfp4"];
    var bar = document.createElement("div"); bar.className = "ports"; bar.innerHTML = ids.map(function (k) { return '<button data-k="' + k + '">' + k.replace("sfp", "X").replace("dmz2", "DMZ2").replace(/^dmz$/, "DMZ1").toUpperCase() + "</button>"; }).join(""); $("#gbody").insertBefore(bar, $("#task"));
    bar.onclick = function (e) { var b = e.target.closest("button"); if (b) hit(b.dataset.k); };
    if (d) ray($("#gv"), d, hit); show();
    function show() { var t = G.tasks[i]; busy = false; $("#task").innerHTML = '<div class="meta"><span>任務 ' + (i + 1) + " / " + G.tasks.length + "</span><span>接錯 " + miss + ' 次</span></div><p class="q">' + t.q + '</p><p class="note">點 3D 設備上的連接埠，或點埠名按鈕。</p>'; }
    function hit(k) {
      if (busy) return; var t = G.tasks[i];
      if (used[k]) { $("#task .note").textContent = "這個埠已經接了線，請選別的。"; return; }
      if (t.a.indexOf(k) < 0) { miss++; no(); $("#task .note").textContent = "不是這個埠。" + (FW_SPOTS.device[k] || FW_SPOTS.device[k.replace(/\d/, "")] || ["", "想想看這條線要通往哪裡。"])[1]; return; }
      busy = true; used[k] = 1; if (d) d.plug(k, t.c); var b = $('.ports [data-k="' + k + '"]'); b.style.background = t.c; b.classList.add("done"); FW.beep("ok");
      $("#task").appendChild(why(true, t.why, function () { i++; i < G.tasks.length ? show() : end(100 - miss * 7); }, i === G.tasks.length - 1 ? "完成接線" : "下一條線"));
    }
  }
  function ray(el, sc, cb) {
    var T = THREE, r = new T.Raycaster(), p0, cv = el.querySelector("canvas");
    var hits = []; sc.scene.traverse(function (o) { if (o.userData.id) hits.push(o); });
    function at(e) { var b = cv.getBoundingClientRect(); r.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), sc.camera); var h = r.intersectObjects(hits, false)[0]; return h && h.object.userData.id; }
    el.addEventListener("pointerdown", function (e) { p0 = [e.clientX, e.clientY]; });
    el.addEventListener("pointermove", function (e) { cv.style.cursor = at(e) ? "pointer" : "grab"; });
    el.addEventListener("pointerup", function (e) { if (p0 && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 6) { var k = at(e); if (k) cb(k); } });
  }

  /* 3 分區佈署 */
  function g3() {
    var place = {}, sel = null, items = FW.shuffle(G.items);
    $("#gbody").innerHTML = '<div class="zones">' + G.zones.map(function (z) { return '<button class="zone z-' + z[0] + '" data-z="' + z[0] + '"><b>' + z[1] + "</b><span></span></button>"; }).join("") + '</div><div class="tray" id="tray"></div><div class="row"><button class="btn red" id="atk" disabled>模擬攻擊</button></div>';
    function draw() {
      $("#tray").innerHTML = items.filter(function (t) { return !place[t[0]]; }).map(chip).join("") || "<p>全部放好了。點區域裡的設備可以收回。</p>";
      $$(".zone").forEach(function (z) { z.lastChild.innerHTML = items.filter(function (t) { return place[t[0]] === z.dataset.z; }).map(chip).join(""); });
      $("#atk").disabled = Object.keys(place).length < items.length;
      $$(".chip").forEach(function (c) { c.ondragstart = function (e) { sel = c.dataset.i; e.dataTransfer.setData("text", sel); }; });
    }
    function chip(t) { return '<span class="chip' + (sel === t[0] ? " on" : "") + '" draggable="true" role="button" tabindex="0" data-i="' + t[0] + '">' + t[0] + "</span>"; }
    function put(z) { if (sel) { place[sel] = z; sel = null; FW.beep("tick"); draw(); } }
    $("#gbody").onclick = function (e) {
      var c = e.target.closest(".chip"), z = e.target.closest(".zone");
      if (c && !sel) { sel = c.dataset.i; if (place[sel]) delete place[sel]; draw(); } else if (c && !z) { sel = sel === c.dataset.i ? null : c.dataset.i; draw(); } else if (z) put(z.dataset.z);
    };
    $("#gbody").onkeydown = function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("chip")) { e.preventDefault(); e.target.click(); } };
    $$(".zone").forEach(function (z) { z.ondragover = function (e) { e.preventDefault(); }; z.ondrop = function (e) { e.preventDefault(); put(z.dataset.z); }; });
    draw();
    $("#atk").onclick = function (e) {
      e.stopPropagation(); $("#gbody").onclick = null; var bad = items.filter(function (t) { return place[t[0]] !== t[1]; }), nm = {}; G.zones.forEach(function (z) { nm[z[0]] = z[1]; });
      var list = '<div class="rev"><h3>逐項檢討</h3><ul>' + items.map(function (t) { var g = place[t[0]] === t[1]; return '<li class="' + (g ? "good" : "wrong") + '"><b>' + t[0] + "：" + nm[t[1]] + "</b><p>" + (g ? "" : "你放在「" + nm[place[t[0]]] + "」。") + t[2] + "</p></li>"; }).join("") + "</ul></div>";
      $("#gbody").innerHTML = '<div class="v3 tall" id="gv"></div><p class="banner ' + (bad.length ? "bad" : "good") + '">' + (bad.length ? "辦公區有人點了釣魚信，災情沿著放錯的 " + bad.length + " 台設備往外擴散…" : "辦公區有人點了釣魚信，但是災情被關在辦公區裡，其他區域正常運作！") + "</p>";
      G3.mount($("#gv"), "topo"); G3.cue(bad.length > 2 ? "flat" : "seg"); G3.spots(true); FW.beep(bad.length ? "no" : "ok"); var my = alive;
      setTimeout(function () { if (my === alive) end(100 - bad.length * 10, list); }, 6000);
    };
  }

  /* 4 規則急診室：以真正的「第一條符合」比對引擎判斷 */
  var SV = { any: "任何", web: "80、443", https: "443", mysql: "3306", rdp: "3389", vpn: "VPN" }, NM = function (x) { return x === "any" ? "任何" : x; };
  function match(rs, t) {
    for (var k = 0; k < rs.length; k++) {
      var r = rs[k]; if (r.off) continue;
      var s = r[1] === "any" || r[1] === t[0] || r[1] === "辦公區" && t[0] === "PC-017", d = r[2] === "any" || r[2] === t[1], v = r[3] === "any" || r[3] === t[2] || r[3] === "web" && t[2] === "https";
      if (s && d && v) return { act: r[4], by: r[0] };
    } return { act: 0, by: "無" };
  }
  function g4() {
    var lv = 0, runs = 0, total = 0, rs; load();
    function load() { rs = G.levels[lv].rules.map(function (r) { return r.slice(); }); runs = 0; draw(null); }
    function draw(res) {
      var L = G.levels[lv], pool = (L.pool || []).filter(function (c) { return !rs.some(function (r) { return r[0] === c[0]; }); });
      $("#gbody").innerHTML = '<div class="case"><div class="meta"><span>病例 ' + (lv + 1) + " / " + G.levels.length + "</span><span>測試次數 " + runs + "</span></div><h2>" + L.t + "</h2><p>" + L.d + '</p><div class="scroll"><table class="rt"><thead><tr><th>順序</th><th>來源</th><th>目的</th><th>服務</th><th>動作</th><th>說明</th><th>調整</th></tr></thead><tbody>' +
        rs.map(function (r, k) { return '<tr class="' + (r.off ? "off" : "") + '"><td data-l="順序">' + (k + 1) + '</td><td data-l="來源">' + NM(r[1]) + '</td><td data-l="目的">' + NM(r[2]) + '</td><td data-l="服務">' + SV[r[3]] + '</td><td data-l="動作"><b class="' + (r[4] ? "al" : "de") + '">' + (r[4] ? "允許" : "拒絕") + "</b></td><td data-l=\"說明\">" + r[5] + '</td><td class="ops"><button data-u="' + k + '" aria-label="上移"' + (k ? "" : " disabled") + '>▲</button><button data-d="' + k + '" aria-label="下移"' + (k < rs.length - 1 ? "" : " disabled") + '>▼</button><button data-o="' + k + '">' + (r.off ? "啟用" : "停用") + "</button></td></tr>"; }).join("") + "</tbody></table></div>" +
        (pool.length ? '<h3>候選規則，點選加入</h3><div class="pool">' + pool.map(function (c) { return '<button data-c="' + c[0] + '"><b>' + NM(c[1]) + " → " + NM(c[2]) + "，" + SV[c[3]] + "</b><small>" + c[5] + "</small></button>"; }).join("") + "</div>" : "") +
        '<h3>測試流量</h3><ul class="tests">' + L.tests.map(function (t, k) { var x = res && res[k]; return '<li class="' + (x ? x.act === t[3] ? "good" : "wrong" : "") + '"><b>' + t[0] + " → " + t[1] + "，" + SV[t[2]] + "</b><span>應該" + (t[3] ? "放行" : "阻擋") + (x ? "，實際" + (x.act ? "放行" : "阻擋") + "（符合 " + x.by + "）" : "") + "</span></li>"; }).join("") + '</ul><div class="row"><button class="btn red" id="run">執行測試</button><button class="btn ghost" id="rst">還原規則</button></div></div>';
      $("#rst").onclick = load; $("#run").onclick = run;
      $(".case").onclick = function (e) {
        var b = e.target.closest("[data-u],[data-d],[data-o],[data-c]"); if (!b) return; var k;
        if (b.dataset.u != null) { k = +b.dataset.u; rs.splice(k - 1, 0, rs.splice(k, 1)[0]); } else if (b.dataset.d != null) { k = +b.dataset.d; rs.splice(k + 1, 0, rs.splice(k, 1)[0]); }
        else if (b.dataset.o != null) { k = +b.dataset.o; rs[k].off = !rs[k].off; } else { var c = L.pool.filter(function (p) { return p[0] === b.dataset.c; })[0].slice(); rs.splice(Math.max(0, rs.length - 1), 0, c); }
        FW.beep("tick"); draw(null);
      };
    }
    function run() {
      var L = G.levels[lv]; runs++; var res = L.tests.map(function (t) { return match(rs, t); }), pass = res.every(function (x, k) { return x.act === L.tests[k][3]; });
      /* 預設拒絕必須存在且在最後，不能靠停用它過關 */
      var on = rs.filter(function (r) { return !r.off; }), last = on[on.length - 1], keep = last && last[1] === "any" && last[2] === "any" && !last[4]; draw(res);
      if (pass && !keep) { no(); $(".case").insertAdjacentHTML("beforeend", '<p class="banner bad">流量都對了，但最後一條必須是啟用中的「全部拒絕」。</p>'); return; }
      if (pass) { ok(); total += Math.max(60, 100 - (runs - 1) * 10); $("#run").disabled = true; $(".case").onclick = null; $(".case").appendChild(why(true, L.win, function () { lv++; lv < G.levels.length ? load() : end(total / G.levels.length); }, lv === G.levels.length - 1 ? "看結果" : "下一位病患")); }
      else no();
    }
  }

  /* 5 政策總管 */
  function g5() {
    var q = FW.shuffle(G.rules), i = 0, right = 0, log = []; show();
    function show() {
      var r = q[i]; $("#gbody").innerHTML = '<div class="g5w"><div class="card"><div class="meta"><span>規則 ' + (i + 1) + " / " + q.length + "</span><span>判斷正確 " + right + "</span></div><h2>" + r.r + '</h2><ul class="facts">' + r.m.map(function (m) { return "<li>" + m + "</li>"; }).join("") + '</ul><div class="acts">' + G.acts.map(function (a) { return '<button data-a="' + a[0] + '">' + a[1] + "</button>"; }).join("") + '</div></div><aside><h3>公司政策摘要</h3><ol>' + G.policy.map(function (p) { return "<li>" + p + "</li>"; }).join("") + "</ol></aside></div>";
      $$(".acts button").forEach(function (b) { b.onclick = function () {
        var g = b.dataset.a === r.a, nm = G.acts.filter(function (a) { return a[0] === r.a; })[0][1]; if (g) { right++; ok(); } else no(); log.push([r.r, nm, g]);
        $$(".acts button").forEach(function (x) { x.disabled = true; x.classList.toggle("good", x.dataset.a === r.a); x.classList.toggle("wrong", x === b && !g); });
        $(".card").appendChild(why(g, "建議處置：" + nm + "。" + r.why, function () { i++; i < q.length ? show() : done(); }, i === q.length - 1 ? "產生審查報告" : "下一條規則"));
      }; });
    }
    function done() { end(right / q.length * 100, '<div class="rev"><h3>規則審查報告</h3><div class="scroll"><table><thead><tr><th>規則</th><th>建議處置</th><th>你的判斷</th></tr></thead><tbody>' + log.map(function (l) { return "<tr><td>" + l[0] + "</td><td>" + l[1] + "</td><td>" + (l[2] ? "正確" : "需複習") + "</td></tr>"; }).join("") + '</tbody></table></div><p class="note">真實的審查報告還要有：擁有者回覆、負責人、完成日期與主管簽核。</p></div>'); }
  }

  /* 6 值班 24 小時 */
  function g6() {
    var i = 0, m = [50, 50, 50], N = ["安全", "可用性", "稽核軌跡"], good = 0; show();
    function meters() { return '<ul class="meters">' + N.map(function (n, k) { return "<li><span>" + n + "</span><b>" + m[k] + '</b><i style="--v:' + m[k] + '%"></i></li>'; }).join("") + "</ul>"; }
    function show() {
      var e = G.events[i]; $("#gbody").innerHTML = '<div class="shift">' + meters() + '<div class="clock">' + e.h + '</div><div class="opts">' + FW.shuffle(e.o.map(function (o, k) { return '<button data-k="' + k + '">' + o[0] + "</button>"; })).join("") + "</div></div>"; say(e.e);
      $$(".opts button").forEach(function (b) { b.onclick = function () {
        var o = e.o[+b.dataset.k], best = e.o.reduce(function (a, x) { return x[1][0] + x[1][1] + x[1][2] > a[1][0] + a[1][1] + a[1][2] ? x : a; }), g = o === best; if (g) good++; m = m.map(function (v, k) { return Math.max(0, Math.min(100, v + o[1][k])); });
        FW.beep(g ? "ok" : "no"); $(".meters").outerHTML = meters(); $$(".opts button").forEach(function (x) { x.disabled = true; x.classList.toggle("good", e.o[+x.dataset.k] === best); }); if (!g) b.classList.add("wrong");
        $(".shift").appendChild(why(g, o[2], function () { i++; i < G.events.length ? show() : end((good / G.events.length) * 70 + (m[0] + m[1] + m[2]) / 10, '<div class="rev">' + meters() + "</div>"); }, i === G.events.length - 1 ? "交班" : "下一個時段"));
      }; });
    }
  }

  /* 7 證據配對 */
  function g7() {
    var i = 0, sum = 0; show();
    function show() {
      var r = G.rounds[i], sel = {}; say(r.q);
      $("#gbody").innerHTML = '<div class="case"><div class="meta"><span>要求 ' + (i + 1) + " / " + G.rounds.length + "</span><span>" + r.c + '</span></div><h2>' + r.q.t + '</h2><div class="evs">' + FW.shuffle(r.e.map(function (e, k) { return '<button data-k="' + k + '" aria-pressed="false">' + e[0] + "</button>"; })).join("") + '</div><div class="row"><button class="btn red" id="give" disabled>提交證據</button></div></div>';
      $$(".evs button").forEach(function (b) { b.onclick = function () { var k = b.dataset.k; sel[k] = !sel[k]; b.setAttribute("aria-pressed", sel[k]); FW.beep("tick"); $("#give").disabled = !Object.keys(sel).some(function (x) { return sel[x]; }); }; });
      $("#give").onclick = function () {
        var err = 0; $$(".evs button").forEach(function (b) { var e = r.e[+b.dataset.k], c = !!sel[b.dataset.k]; b.disabled = true; if (e[1]) b.classList.add("good"); else if (c) b.classList.add("wrong"); if (!!e[1] !== c) err++; });
        sum += Math.max(0, 100 - err * 34); $("#give").parentNode.remove(); if (err) no(); else ok(); $(".case").appendChild(why(!err, (err ? "綠框的三項才是有效證據。" : "") + r.why, function () { i++; i < G.rounds.length ? show() : end(sum / G.rounds.length); }, i === G.rounds.length - 1 ? "看結果" : "下一個要求"));
      };
    }
  }

  /* 8 大魔王稽核戰 */
  var LV = ["無稽核發現", "觀察事項", "次要不符合", "重大不符合"];
  function g8(p) {
    var i = 0, hp = 100, find = [], step = 100 / G.qs.length; FW.bubble($("#gsay"), G.hello[p], show); show(true);
    function arena() { return '<div class="arena"><figure><img alt="受稽人員" src="' + FW.WHO[p].img() + '"><figcaption>' + (p === "F" ? "阿花" : "阿發") + '</figcaption></figure><div class="hp"><b>大魔王的疑慮</b><span><i style="width:' + hp + '%"></i></span><em>' + Math.round(hp) + '</em></div><figure class="dv"><img alt="大魔王稽核員" src="assets/char/devil.webp"><figcaption>大魔王</figcaption></figure></div>'; }
    function show(hold) {
      if (hold === true) { $("#gbody").innerHTML = arena() + '<div class="row"><button class="btn red" id="go8">迎接第一題</button></div>'; $("#go8").onclick = function () { show(); }; return; }
      if ($("#go8") || i || !$(".case")) draw();
    }
    function draw() {
      var q = G.qs[i]; say(q.q); var body = q.type === "rows"
        ? '<div class="scroll"><table class="pickt"><thead><tr><th>選</th>' + q.head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" + q.rows.map(function (r, k) { return '<tr><td><input type="checkbox" id="rw' + k + '" aria-label="標示規則 ' + r[0] + ' 有問題"></td>' + r.slice(0, 7).map(function (c, j) { return '<td data-l="' + q.head[j] + '">' + c + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table></div><p class="note">稽核日期為 2026/12/22。</p><div class="row"><button class="btn red" id="give">指出問題</button></div>'
        : '<div class="opts">' + FW.shuffle(q.o.map(function (o, k) { return '<button data-k="' + k + '">' + o[0] + "</button>"; })).join("") + "</div>";
      $("#gbody").innerHTML = arena() + '<div class="case"><div class="meta"><span>第 ' + (i + 1) + " / " + G.qs.length + " 題</span><span>" + q.c + "</span></div><h2>" + q.q.t + "</h2>" + body + "</div>";
      if (q.type === "rows") {
        $$(".pickt tbody tr").forEach(function (tr) { tr.onclick = function (e) { var c = $("input", tr); if (e.target !== c) c.checked = !c.checked; tr.classList.toggle("on", c.checked); }; });
        $("#give").onclick = function () { var hit = 0, fa = 0, need = 0; q.rows.forEach(function (r, k) { var c = $("#rw" + k).checked; if (r[7]) need++; if (r[7] && c) hit++; if (!r[7] && c) fa++; $("#rw" + k).disabled = true; $$(".pickt tbody tr")[k].className = r[7] ? "bad" : ""; }); var lv = hit === need && !fa ? 0 : hit >= need - 1 && fa <= 1 ? 1 : 2; res(lv, lv === 0, q.why, ["受稽單位能自行識別規則缺失並提出改善計畫。", "規則審查有執行，惟未能完整識別問題規則，審查有效性有待加強。", "防火牆規則存在過寬、逾期及無申請紀錄等情形，受稽單位未能自行識別。"][lv]); };
      } else $$(".opts button").forEach(function (b) { b.onclick = function () {
        var o = q.o[+b.dataset.k], bi = q.best || 0, g = +b.dataset.k === bi; $$(".opts button").forEach(function (x) { x.disabled = true; x.classList.toggle("good", +x.dataset.k === bi); }); if (!g) b.classList.add("wrong"); res(o[1], g, "", o[2]);
      }; });
    }
    function res(lv, best, w, text) {
      var q = G.qs[i]; find.push({ c: q.c, lv: lv, t: text, tip: q.tip.t, best: best }); hp = Math.max(0, hp - (best ? step : lv === 1 ? step * 0.6 : lv === 2 ? step * 0.2 : 0));
      $(".hp i").style.width = hp + "%"; $(".hp em").textContent = Math.round(hp); $(".dv").classList.add(best ? "hurt" : "mad"); FW.beep(best ? "ok" : "no");
      var d = document.createElement("div"); d.className = "why " + (best ? "good" : "wrong"); d.innerHTML = "<b>判定：" + LV[lv] + "</b><p>" + (w ? w + "<br>" : "") + "稽核敘述：" + text + '</p><p class="tip">Allan 提醒：' + q.tip.t + '</p><button class="btn red">' + (i === G.qs.length - 1 ? "結束會議" : "下一題") + "</button>"; $(".case").appendChild(d); d.scrollIntoView({ block: "nearest", behavior: G3.reduce ? "auto" : "smooth" });
      var cur = i; d.querySelector(".btn").onclick = next; say(G.say[lv], function () { if (i === cur && $(".case .why")) say(q.tip); });
    }
    function next() { i++; if (i < G.qs.length) return draw(); var cnt = [0, 0, 0, 0]; find.forEach(function (f) { cnt[f.lv]++; }); var sc = 100 - hp, maj = cnt[3];
      if (maj) sc = Math.min(sc, 74); end(sc, '<div class="rev report"><h3>稽核發現報告</h3><ul class="cnt">' + LV.map(function (n, k) { return '<li class="l' + k + '"><b>' + cnt[k] + "</b>" + n + "</li>"; }).join("") + '</ul><div class="scroll"><table class="stack"><thead><tr><th>條款／控制項</th><th>判定</th><th>稽核敘述</th><th>建議</th></tr></thead><tbody>' + find.map(function (f) { return '<tr><td data-l="條款">' + f.c + '</td><td data-l="判定"><b class="lv l' + f.lv + '">' + LV[f.lv] + '</b></td><td data-l="敘述">' + f.t + '</td><td data-l="建議">' + f.tip + "</td></tr>"; }).join("") + '</tbody></table></div><p class="note">情境與公司皆為虛構。有重大不符合時最多一顆星；實際判定依驗證機構規定及稽核員專業判斷。</p></div>', sc >= 85 && !maj ? G.end.good : sc >= 60 ? G.end.mid : G.end.bad); }
  }
  window.Games = { open: open, close: close, match: match };
})();
