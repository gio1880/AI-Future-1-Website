/* Forecast charts for the Innovation page. Data: innovation-lab-data.js. No internet needed. */
(function () {
	"use strict";
	var D = window.FORECAST_LAB; if (!D) return;
	var BLUE = "#2f6fb0", ORANGE = "#c4570a", RULE = "#8a97a8", INK = "#0b1220", SOFT = "#4a5a6e", GRID = "#dfe5ec", AXIS = "#8a97a8";
	function $(id) { return document.getElementById(id); }
	function r1(x) { return Math.round(x * 10) / 10; }
	function text(x, y, s, a, o) { return '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (a || "middle") + '" font-size="13" fill="' + SOFT + '" ' + (o || "") + ">" + s + "</text>"; }
	function line(x1, y1, x2, y2, c, w, o) { return '<path d="M' + r1(x1) + " " + r1(y1) + "L" + r1(x2) + " " + r1(y2) + '" stroke="' + c + '" stroke-width="' + (w || 1) + '" ' + (o || "") + "/>"; }
	function hit(x, y, w, h, tip) { return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="transparent" data-tip="' + tip + '"/>'; }
	function svg(w, h, label, body) { return '<svg viewBox="0 0 ' + r1(w) + " " + r1(h) + '" role="img" aria-label="' + label + '">' + body + "</svg>"; }

	var tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; document.body.appendChild(tip);
	function showTip(e) {
		var m = e.target.closest && e.target.closest("[data-tip]"); if (!m) { tip.hidden = true; return; }
		tip.textContent = m.getAttribute("data-tip"); tip.hidden = false;
		tip.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - tip.offsetWidth - 8, e.clientX - tip.offsetWidth / 2)) + "px";
		tip.style.top = Math.max(8, e.clientY - tip.offsetHeight - 14) + "px";
	}
	["pointermove", "pointerdown"].forEach(function (n) { document.addEventListener(n, showTip); });

	/* ---- summer 2025: three panels, one scale, so a day is the same length in all of them ---- */
	function bars(el) {
		var W = Math.max(300, el.clientWidth), phone = W < 700, L = phone ? 122 : 146, row = 32, s = "";
		var P = [
			{ k: "caught", t: "Bloom days caught", max: D.bloomDays, ticks: [0, 20, 40, 64], of: " of 64 bloom days caught", c: BLUE },
			{ k: "early", t: "Caught early", max: D.earlyDays, ticks: [0, 20, 37], of: " of 37 early bloom days caught, while the glow was still low", c: BLUE },
			{ k: "wrong", t: "False alarms", max: 20, ticks: [0, 10, 20], of: " false alarms, on 105 days with no bloom coming", c: ORANGE }
		], gap = 38, day = phone ? (W - L - 34) / 64 : (W - L - 2 * gap - 30) / (64 + 37 + 20), h = D.test.length * row, x = L, y = 34;
		P.forEach(function (p, n) {
			if (phone) { x = L; y = 34 + n * (h + 84); }
			s += text(phone ? 0 : x, y - 14, p.t, "start", 'font-weight="700" style="fill:' + INK + ';font-size:14px"');
			p.ticks.forEach(function (t) { s += line(x + t * day, y, x + t * day, y + h, t ? GRID : AXIS) + text(x + t * day, y + h + 17, t); });
			s += text(x + p.max * day / 2, y + h + 35, "days");
			D.test.forEach(function (m, i) {
				var w = m[p.k] * day, by = y + i * row + 7, r = Math.min(4, w), c = p.k === "wrong" ? ORANGE : m.rule ? RULE : BLUE;
				if (phone || !n) s += text(L - 9, by + 13.5, m.name, "end", 'style="fill:' + INK + '"');
				if (w) s += '<path d="M' + r1(x) + " " + by + "h" + r1(w - r) + "q" + r + " 0 " + r + " " + r + "v" + (18 - 2 * r) + "q0 " + r + " " + -r + " " + r + "H" + r1(x) + 'Z" fill="' + c + '"/>';
				s += text(x + w + 6, by + 13.5, m[p.k], "start", 'font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke" style="fill:' + INK + '"');
				s += hit(x, by - 7, p.max * day, row, m.name + ": " + m[p.k] + p.of);
			});
			x += p.max * day + gap;
		});
		el.innerHTML = svg(W, phone ? 34 + 3 * (h + 84) - 38 : y + h + 40, "Bar charts for summer 2025. The table below has every number.", s);
	}

	/* ---- summer 2025, day by day ---- */
	var KIND = { c: "warned, and a bloom day came in the next 5 days", m: "no warning, but a bloom day came (missed)", f: "warned, but no bloom day came (false alarm)", ".": "no warning, and no bloom day came", " ": "not enough readings to test" };
	function date(i) { var d = new Date(D.start + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + i); return d; }
	var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"];
	function summer(el) {
		var W = Math.max(300, el.clientWidth), L = 40, R = 8, n = D.glow.length, B = 214, top = 34, MAX = 25, H = 296, s = "", dw = (W - L - R) / n, i, pen = 0, p = "";
		var x = function (i) { return L + (i + .5) * dw; }, y = function (v) { return B - v / MAX * (B - top); };
		for (i = 0; i <= MAX; i += 5) s += line(L, y(i), W - R, y(i), i ? GRID : AXIS) + text(L - 7, y(i) + 4, i, "end");
		s += text(0, 16, "Blue-green glow (RFU)", "start");
		for (i = 0; i < n; i++) { if (date(i).getUTCDate() === 1) s += line(L + i * dw, B, L + i * dw, B + 5, AXIS) + text(L + i * dw + 15 * dw, B + 19, MON[date(i).getUTCMonth()]); }
		D.glow.forEach(function (v, i) { if (v === null) { pen = 0; return; } p += (pen ? "L" : "M") + r1(x(i)) + " " + r1(y(v)); pen = 1; });
		s += '<path d="' + p + '" fill="none" stroke="' + BLUE + '" stroke-width="2" stroke-linejoin="round"/>';
		s += line(L, y(D.level), W - R, y(D.level), INK, 1.5, 'stroke-dasharray="6 4"') + text(W - R - 2, y(D.level) - 7, "our bloom level: 10", "end", 'font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke" style="fill:' + INK + '"');
		var S = 242;
		D.days.split("").forEach(function (k, i) {
			if (k === "c" || k === "f") s += '<rect x="' + r1(L + i * dw) + '" y="' + S + '" width="' + r1(Math.max(1, dw - (W > 600 ? 1 : .4))) + '" height="22" fill="' + (k === "c" ? BLUE : ORANGE) + '"/>';
			if (k === "m") s += '<rect x="' + r1(L + i * dw) + '" y="' + (S + 26) + '" width="' + r1(Math.max(1, dw - (W > 600 ? 1 : .4))) + '" height="12" fill="' + INK + '"/>';
			s += hit(L + i * dw, top, dw, H - top, MON[date(i).getUTCMonth()] + " " + date(i).getUTCDate() + ", 2025. Glow: " + (D.glow[i] === null ? "no reading" : D.glow[i]) + ". " + KIND[k].charAt(0).toUpperCase() + KIND[k].slice(1) + ".");
		});
		s += line(L, S + 24, W - R, S + 24, GRID);
		el.innerHTML = svg(W, H, "Line chart: blue-green glow in Upper Klamath Lake, Oregon, from May to October 2025, next to our bloom level of 10. Marks below show the days the random forest warned, gave a false alarm or missed.", s);
	}

	/* ---- 14 summers: the trade between catching blooms and false alarms ---- */
	function trade(el) {
		var W = Math.max(290, el.clientWidth), L = 52, R = 16, T = 30, B = 236, s = "", i;
		var x = function (v) { return L + v / 100 * (W - L - R); }, y = function (v) { return B - (v - 50) / 50 * (B - T); };
		for (i = 50; i <= 100; i += 10) s += line(L, y(i), W - R, y(i), i > 50 ? GRID : AXIS) + text(L - 7, y(i) + 4, i + "%", "end");
		for (i = 0; i <= 100; i += 20) s += line(x(i), T, x(i), B, i ? GRID : AXIS) + text(x(i), B + 18, i);
		s += text(0, 14, "Bloom days caught (axis starts at 50%)", "start") + text((L + W - R) / 2, B + 38, "False alarms in 14 summers");
		var pos = { "Today's level": [10, 5, "start"], "Small tree": [0, 23, "middle"], "Logistic regression": [-11, -4, "end"], "Random forest": [0, -13, "middle"] };
		D.all.forEach(function (m) {
			var q = pos[m.name], X = x(m.wrong), Y = y(m.caught);
			s += '<circle cx="' + r1(X) + '" cy="' + r1(Y) + '" r="6" fill="' + (m.rule ? RULE : BLUE) + '" stroke="#fff" stroke-width="2"/>';
			s += text(Math.min(X + q[0], q[2] === "middle" ? W - 50 : W), Y + q[1], m.name, q[2], 'stroke="#fff" stroke-width="4" paint-order="stroke" style="fill:' + INK + '"');
			s += '<circle cx="' + r1(X) + '" cy="' + r1(Y) + '" r="14" fill="transparent" data-tip="' + m.name + ": caught " + m.caught + "% of bloom days, " + m.wrong + ' false alarms in 14 summers"/>';
		});
		el.innerHTML = svg(W, B + 44, "Dot chart for 14 summers: models that caught more bloom days also gave more false alarms. The table below has the numbers.", s);
	}

	$("fc-table").innerHTML = D.test.map(function (m) { return "<tr><td><b>" + m.name + "</b></td><td>" + m.right + "%</td><td>" + m.caught + " of 64</td><td>" + m.early + " of 37</td><td>" + m.wrong + "</td></tr>"; }).join("");
	$("fc-table-all").innerHTML = D.all.map(function (m) { return "<tr><td><b>" + m.name + "</b></td><td>" + m.right + "%</td><td>" + m.caught + "%</td><td>" + m.early + "%</td><td>" + m.wrong + "</td></tr>"; }).join("");
	function draw() { bars($("fc-bars")); summer($("fc-summer")); trade($("fc-trade")); }
	draw();
	var w0 = innerWidth, wait; addEventListener("resize", function () { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(wait); wait = setTimeout(draw, 150); });
	addEventListener("beforeprint", function () { document.querySelectorAll("details").forEach(function (d) { if (!d.open) { d.open = true; d.dataset.p = 1; } }); });
	addEventListener("afterprint", function () { document.querySelectorAll("details[data-p]").forEach(function (d) { d.open = false; delete d.dataset.p; }); });
})();
