/* Charts, gear calculator and run explorer for the Robot Design page. Data: robot-lab-data.js (our saved runs). No internet needed. */
(function () {
	"use strict";
	var D = window.ROBOT_LAB; if (!D) return;
	var BLUE = "#2f6fb0", ORANGE = "#c4570a", INK = "#0b1220", SOFT = "#4a5a6e", GRID = "#dfe5ec", AXIS = "#8a97a8";
	function $(id) { return document.getElementById(id); }
	function r1(x) { return Math.round(x * 10) / 10; }
	function num(x) { return String(r1(x)).replace("-", "−"); }
	function signed(x) { x = r1(x); return (x > 0 ? "+" : "") + num(x); }
	function text(x, y, s, a, o) { o = o || ""; return '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (a || "middle") + '" font-size="12.5" fill="' + SOFT + '" ' + o + ">" + s + "</text>"; }
	function line(x1, y1, x2, y2, c, w, o) { return '<path d="M' + r1(x1) + " " + r1(y1) + "L" + r1(x2) + " " + r1(y2) + '" stroke="' + c + '" stroke-width="' + (w || 1) + '" ' + (o || "") + "/>"; }
	function svg(w, h, label, body) { return '<svg viewBox="0 0 ' + r1(w) + " " + r1(h) + '" role="img" aria-label="' + label + '">' + body + "</svg>"; }
	function dayName(d) { return ({ "10": "Oct ", "11": "Nov ", "12": "Dec " })[d.slice(5, 7)] + +d.slice(8); }

	/* one small tooltip for every chart: marks carry data-tip */
	var tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; document.body.appendChild(tip);
	function showTip(e) {
		var m = e.target.closest && e.target.closest("[data-tip]"); if (!m) { tip.hidden = true; return; }
		tip.textContent = m.getAttribute("data-tip"); tip.hidden = false;
		var b = e.type === "focusin" ? m.getBoundingClientRect() : { left: e.clientX, width: 0, top: e.clientY };
		tip.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - tip.offsetWidth - 8, b.left + b.width / 2 - tip.offsetWidth / 2)) + "px";
		tip.style.top = Math.max(8, b.top - tip.offsetHeight - 12) + "px";
	}
	["pointermove", "pointerdown", "focusin"].forEach(function (n) { document.addEventListener(n, showTip); });

	/* ---- long drives: two histograms ---- */
	function hist(el, vals, lo, step, n, unit, title) {
		var W = Math.max(280, el.clientWidth), H = 220, L = 40, B = 178, bins = [], i, max = 0;
		for (i = 0; i < n; i++) bins.push(0);
		vals.forEach(function (v) { bins[Math.max(0, Math.min(n - 1, Math.floor((v - lo) / step + 1e-9)))]++; });
		bins.forEach(function (b) { max = Math.max(max, b); });
		var top = Math.ceil(max / 10) * 10, bw = (W - L - 24) / n, s = "", y = function (v) { return B - v / top * 140; };
		for (i = 0; i <= top; i += 10) s += line(L, y(i), W - 6, y(i), i ? GRID : AXIS) + text(L - 7, y(i) + 4, i, "end");
		bins.forEach(function (b, k) {
			var x = L + k * bw, w = Math.min(24, bw - 2), a = lo + k * step, h = B - y(b), X = x + (bw - w) / 2, r = Math.min(4, h);
			if (b) s += '<path d="M' + r1(X) + " " + B + "V" + r1(B - h + r) + "q0 " + -r + " " + r + " " + -r + "h" + r1(w - 2 * r) + "q" + r + " 0 " + r + " " + r + "V" + B + 'Z" fill="' + BLUE + '"/>';
			s += '<rect x="' + r1(x) + '" y="30" width="' + r1(bw) + '" height="' + (B - 30) + '" fill="transparent" data-tip="' + num(a) + " to " + num(a + step) + unit + ": " + b + (b === 1 ? " drive" : " drives") + '"/>';
		});
		var every = Math.round((n * step) / 4 / step);
		for (i = 0; i <= n; i += every) s += line(L + i * bw, B, L + i * bw, B + 5, AXIS) + text(L + i * bw, B + 19, num(lo + i * step) + unit);
		s += text(L - 28, 16, "Number of drives", "start") + text((W + L) / 2, H - 6, title);
		el.innerHTML = svg(W, H, title + ". " + vals.length + " drives, from " + num(Math.min.apply(0, vals)) + " to " + num(Math.max.apply(0, vals)) + unit, s);
	}

	/* ---- turns: every turn is a dot, one row for each day ---- */
	function strip(el) {
		var W = Math.max(300, el.clientWidth), phone = W < 560, L = phone ? 52 : 64, R = phone ? 62 : 110, row = 34, top = 34, MAX = 15, H = top + D.turns.length * row + 34, s = "";
		var x = function (v) { return L + v / MAX * (W - L - R); }, i;
		for (i = 0; i <= MAX; i += 5) s += line(x(i), top - 6, x(i), H - 34, i ? GRID : AXIS) + text(x(i), H - 18, i + "°");
		s += text(x(MAX / 2), H - 2, "How far the turn missed") + text(W - 4, 20, phone ? "over 15°" : "missed by over 15°", "end");
		D.turns.forEach(function (d, k) {
			var y = top + k * row + row / 2, all = d.miss.map(function (v) { return [v, 0]; }).concat(d.last.map(function (v) { return [v, 1]; })), over = 0, stack = {};
			s += text(L - 8, y + 4, dayName(d.day), "end", 'fill="' + INK + '"');
			all.forEach(function (a) {
				if (a[0] > MAX) { over++; return; }
				var b = Math.round(x(a[0]) / 3), n = stack[b] = (stack[b] || 0) + 1, dy = (n % 2 ? 1 : -1) * Math.floor(n / 2) * 2.4;
				s += '<circle cx="' + r1(x(a[0])) + '" cy="' + r1(y + Math.max(-12, Math.min(12, dy))) + '" r="2.4" fill="' + (a[1] ? ORANGE : BLUE) + '" fill-opacity=".62"/>';
			});
			s += line(x(d.median), y - 14, x(d.median), y + 14, INK, 2.5);
			if (over) s += text(W - 4, y + 4, over + (phone ? "" : over === 1 ? " turn" : " turns"), "end", 'font-weight="700"');
			s += '<rect x="0" y="' + (y - row / 2) + '" width="' + W + '" height="' + row + '" fill="transparent" data-tip="' + dayName(d.day) + ": " + d.n + " turns. Middle miss " + d.median.toFixed(1) + "°, average " + d.mean.toFixed(1) + "°, worst " + d.max + "°. " + d.within2 + " of " + d.n + ' were within 2°."/>';
		});
		el.innerHTML = svg(W, H, "Dot chart: how far every turn missed, one row for each practice day. The table below has the numbers.", s);
	}
	function turnTable() {
		$("turn-table").innerHTML = D.turns.map(function (d) { return "<tr><td class=num>" + dayName(d.day) + "</td><td>" + d.n + "</td><td>" + d.median.toFixed(2) + "°</td><td>" + d.mean.toFixed(2) + "°</td><td>" + d.within2 + " of " + d.n + "</td><td>" + d.max.toFixed(1) + "°</td></tr>"; }).join("");
	}

	/* ---- gear calculator ---- */
	function gears() {
		var a = $("gear-in"), out = function () {
			var v = +a.value; $("gear-deg").textContent = v + "°"; $("gear-l").textContent = r1(v * 0.6) + "°"; $("gear-r").textContent = r1(v * 5 / 3) + "°";
		};
		a.addEventListener("input", out); out();
	}

	/* ---- run explorer ---- */
	var run, i = 0, timer = 0, P, reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
	function miss(s) { return s.c === "square" ? null : s.m - s.p; }
	function unit(s) { return s.c === "drive" || s.c === "square" ? " mm" : "°"; }
	function state(s) {
		if (!s.ok) return ["bad", "■ Stuck"]; if (s.c === "square") return ["ok", "● Lined up"];
		var e = Math.abs(miss(s)), lim = s.c === "drive" ? [3, 8] : s.c === "turn" ? [1, 2.5] : [2, 5];
		return e <= lim[0] ? ["ok", "● Good"] : e <= lim[1] ? ["mid", "▲ Close"] : ["bad", "■ Off"];
	}
	function name(s) { return s.c === "square" ? "back into the wall" : s.c + "(" + s.p + (s.s !== null && s.s !== 100 ? (s.c === "drive" ? ", " : ", speed=") + s.s : "") + ")"; }
	function path(steps) {
		var a = { x: 0, y: 0, h: 0 }, b = { x: 0, y: 0, h: 0 }, out = [{ a: a, b: b }];
		steps.forEach(function (s) {
			a = { x: a.x, y: a.y, h: a.h }; b = { x: b.x, y: b.y, h: b.h };
			if (s.c === "turn") { a.h += s.p; b.h = s.h; }
			if (s.c === "drive") {
				var t = a.h * Math.PI / 180, u = (b.h + s.h) / 2 * Math.PI / 180;
				a.x += s.p * Math.cos(t); a.y += s.p * Math.sin(t); b.x += s.m * Math.cos(u); b.y += s.m * Math.sin(u); b.h = s.h;
			}
			out.push({ a: a, b: b });
		});
		return out;
	}
	function pts(list, k, n) { return "M" + list.slice(0, n + 1).map(function (p) { return r1(p[k].x) + " " + r1(p[k].y); }).join("L"); }
	function field() {
		var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, W = Math.max(280, $("ex-map").clientWidth), g = "", v;
		P.forEach(function (p) { [p.a, p.b].forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }); });
		x0 = Math.floor((x0 - 120) / 100) * 100; x1 = Math.ceil((x1 + 120) / 100) * 100; y0 = Math.floor((y0 - 110) / 100) * 100; y1 = Math.ceil((y1 + 110) / 100) * 100;
		if (W > 480) { var add = Math.max(0, Math.ceil(((y1 - y0) * 1.5 - (x1 - x0)) / 200)) * 100; x0 -= add; x1 += add; }
		var k = (x1 - x0) / W, u = function (n) { return r1(n * k); };
		for (v = x0; v <= x1; v += 100) g += line(v, y0, v, y1, v % 500 ? "#e8edf3" : "#c6d0dc", u(1));
		for (v = y0; v <= y1; v += 100) g += line(x0, v, x1, v, v % 500 ? "#e8edf3" : "#c6d0dc", u(1));
		var p = P[i], done = i === run.steps.length;
		g += '<path d="' + pts(P, "a", P.length) + '" fill="none" stroke="' + ORANGE + '" stroke-width="' + u(2) + '" stroke-dasharray="' + u(7) + " " + u(5) + '"/>' +
			'<path d="' + pts(P, "b", i) + '" fill="none" stroke="' + BLUE + '" stroke-width="' + u(3) + '" stroke-linejoin="round"/>' +
			'<circle r="' + u(5) + '" fill="' + INK + '"/>' + '<text x="' + u(8) + '" y="' + u(20) + '" font-size="' + u(12.5) + '" fill="' + INK + '">start</text>';
		g += '<g class="bot" style="transform:translate(' + r1(p.b.x) + "px," + r1(p.b.y) + "px) rotate(" + r1(p.b.h) + 'deg)"><rect x="' + u(-15) + '" y="' + u(-11) + '" width="' + u(30) + '" height="' + u(22) + '" rx="' + u(3) + '" fill="#fece00" stroke="' + INK + '" stroke-width="' + u(1.8) + '"/><path d="M' + u(2) + " " + u(-6) + "L" + u(11) + " 0L" + u(2) + " " + u(6) + 'Z" fill="' + INK + '"/></g>';
		var bar = x1 - 230, by = y1 - 30;
		g += line(bar, by, bar + 200, by, INK, u(2)) + '<text x="' + (bar + 100) + '" y="' + (by - u(6)) + '" text-anchor="middle" font-size="' + u(12.5) + '" fill="' + INK + '">200 mm</text>';
		var old = $("ex-map").querySelector(".bot"), from = old && old.style.transform;
		$("ex-map").innerHTML = '<svg viewBox="' + [x0, y0, x1 - x0, y1 - y0].join(" ") + '" role="img" aria-label="' + run.name + ": planned path and measured path after step " + i + " of " + run.steps.length + '">' + g + "</svg>";
		var bot = $("ex-map").querySelector(".bot");
		if (from && !reduce.matches && !done && bot.animate) bot.animate([{ transform: from }, { transform: bot.style.transform }], { duration: 280, easing: "ease-in-out" });
	}
	function missChart() {
		var el = $("ex-miss"), W = Math.max(280, el.clientWidth), L = 78, n = run.steps.length, bw = (W - L - 6) / n, s = "", rows = [["drive", "Drives", 6, " mm"], ["turn", "Turns", 6, "°"], ["arm", "Arms", 10, "°"]], h = 66;
		rows.forEach(function (q, k) {
			var y = 34 + k * h; s += text(0, y - 3, q[1], "start", 'font-weight="700"') + text(0, y + 13, "± " + q[2] + q[3], "start") + line(L, y, W, y, AXIS) + line(L, y - 24, W, y - 24, GRID) + line(L, y + 24, W, y + 24, GRID);
			run.steps.forEach(function (st, j) {
				if (st.c.indexOf(q[0]) < 0) return;
				var e = miss(st), c = Math.max(-q[2], Math.min(q[2], e)), x = L + (j + 0.5) * bw, yy = y - c / q[2] * 24, big = Math.abs(e) > q[2];
				s += line(x, y, x, yy, BLUE, 2) + '<circle cx="' + r1(x) + '" cy="' + r1(yy) + '" r="4" fill="' + BLUE + '" stroke="#fff" stroke-width="1.5"/>';
				if (big) s += text(x + (j > n / 2 ? -8 : 8), yy + (c < 0 ? 5 : 4), signed(e) + q[3], j > n / 2 ? "end" : "start", 'font-weight="700"');
			});
		});
		if (i) s = '<rect x="' + r1(L + (i - 1) * bw) + '" y="4" width="' + r1(bw) + '" height="' + (h * 3 - 4) + '" fill="#fece00" fill-opacity=".45"/>' + s;
		run.steps.forEach(function (st, j) { s += '<rect class="hit" data-step="' + (j + 1) + '" x="' + r1(L + j * bw) + '" y="0" width="' + r1(bw) + '" height="' + h * 3 + '" fill="transparent" data-tip="Step ' + (j + 1) + ": " + name(st) + (miss(st) === null ? "" : ", missed by " + signed(miss(st)) + unit(st)) + '"/>'; if (bw > 19 || (j + 1) % 5 === 0) s += text(L + (j + 0.5) * bw, h * 3 + 12, j + 1); });
		s += text(0, h * 3 + 12, "Step", "start");
		el.innerHTML = svg(W, h * 3 + 18, run.name + ": how far each drive, turn and arm move missed its plan. The table below has every number.", s);
	}
	function show(n) {
		i = Math.max(0, Math.min(run.steps.length, n)); $("ex-range").value = i;
		var s = run.steps[i - 1];
		$("ex-step").textContent = "Step " + i + " of " + run.steps.length;
		$("ex-cmd").textContent = s ? name(s) : "Ready to start";
		$("ex-plan").textContent = !s || s.c === "square" ? "–" : num(s.p) + unit(s);
		$("ex-got").textContent = s ? num(s.m) + unit(s) : "–";
		var e = s ? miss(s) : null; $("ex-err").textContent = e === null ? "–" : signed(e) + unit(s);
		$("ex-time").textContent = s ? (s.ms / 1000).toFixed(2) + " s" : "–";
		var st = s ? state(s) : ["", "–"]; $("ex-state").className = st[0]; $("ex-state").textContent = st[1];
		var slip = s && s.c === "turn" && Math.abs(s.w - s.m) > 4;
		$("ex-slip").textContent = slip ? "Wheels turned enough for " + num(s.w) + "°, but the gyro measured " + num(s.m) + "°. That is a sign of slipping wheels." : "";
		field(); missChart();
		$("ex-table").querySelectorAll("tr").forEach(function (t, k) { t.classList.toggle("on", k === i - 1); });
	}
	function stop() { clearInterval(timer); timer = 0; $("ex-play").textContent = "▶ Play"; }
	function pick(n) {
		stop(); run = D.runs[n]; P = path(run.steps); $("ex-range").max = run.steps.length;
		$("ex-pick").querySelectorAll("button").forEach(function (b, k) { b.setAttribute("aria-pressed", k === n); });
		$("ex-why").textContent = dayLong(run.id) + ". " + run.why + " Battery " + (run.battery / 1000).toFixed(2) + " V.";
		$("ex-table").innerHTML = run.steps.map(function (s, k) { var st = state(s); return "<tr><td>" + (k + 1) + "</td><td><code>" + name(s) + "</code></td><td>" + (s.c === "square" ? "–" : num(s.p) + unit(s)) + "</td><td>" + num(s.m) + unit(s) + "</td><td>" + (miss(s) === null ? "–" : signed(miss(s)) + unit(s)) + '</td><td class="' + st[0] + '">' + st[1] + "</td></tr>"; }).join("");
		$("ex-map").innerHTML = ""; show(run.steps.length);
	}
	function dayLong(id) { return "December " + +id.slice(8, 10) + ", " + (+id.slice(11, 13) % 12 || 12) + ":" + id.slice(13, 15) + (+id.slice(11, 13) < 12 ? " AM" : " PM"); }
	function explorer() {
		$("ex-pick").innerHTML = D.runs.map(function (r) { return '<button type="button">' + r.name + " · " + dayName(r.id.slice(0, 10)) + "</button>"; }).join("");
		$("ex-pick").querySelectorAll("button").forEach(function (b, k) { b.addEventListener("click", function () { pick(k); }); });
		$("ex-range").addEventListener("input", function () { stop(); show(+this.value); });
		$("ex-prev").addEventListener("click", function () { stop(); show(i - 1); });
		$("ex-next").addEventListener("click", function () { stop(); show(i + 1); });
		$("ex-play").addEventListener("click", function () {
			if (timer) return stop(); if (i >= run.steps.length) show(0);
			this.textContent = "❚❚ Pause"; timer = setInterval(function () { show(i + 1); if (i >= run.steps.length) stop(); }, reduce.matches ? 1000 : 520);
		});
		$("ex-miss").addEventListener("click", function (e) { var h = e.target.closest("[data-step]"); if (h) { stop(); show(+h.getAttribute("data-step")); } });
		pick(0);
	}
	function charts() {
		hist($("h-head"), D.drives.head, -1, 0.25, 8, "°", "Heading at the end, compared with the plan");
		hist($("h-dist"), D.drives.dist, -3, 0.5, 8, " mm", "Distance, compared with the plan");
		strip($("turn-strip"));
	}
	charts(); turnTable(); gears(); explorer();
	var w0 = innerWidth, wait; addEventListener("resize", function () { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(wait); wait = setTimeout(function () { charts(); show(i); }, 150); });
	addEventListener("beforeprint", function () { stop(); show(run.steps.length); document.querySelectorAll("details").forEach(function (d) { if (!d.open) { d.open = true; d.dataset.p = 1; } }); });
	addEventListener("afterprint", function () { document.querySelectorAll("details[data-p]").forEach(function (d) { d.open = false; delete d.dataset.p; }); });
})();
