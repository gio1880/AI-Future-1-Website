/* Draws AI Future 1's saved robot data as algae. Same file for the poster and the website.
   chains(): one cell = one saved run, one chain = one practice day (blue-green algae grow in chains like this).
   shell():  one rib = one arm move, in order, clockwise (a round diatom, an alga with a glass shell). */
(function (root) {
	var MON = { "10": "Oct", "11": "Nov", "12": "Dec", "01": "Jan", "02": "Feb" };
	function day(d) { return MON[d.slice(5, 7)] + " " + (+d.slice(8)); }
	function f(n) { return Math.round(n * 10) / 10; }
	function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
	var GRADE = ["on target", "a little off", "big miss", "nothing to score"];

	var CSS = ".rc text{fill:#eaf6f4}.rc .dim{fill:#a9cdd0}" +
		".rc .thread{fill:none;stroke:#2f6f78;stroke-linecap:round}" +
		".rc .c circle,.rc .c path{transition:fill .7s,opacity .7s}" +
		".rc .g0 .b{fill:#25b88a}.rc .g1 .b{fill:#ffd447}.rc .g2 .b,.rc .g2 .x{fill:#ff4d5e}" +
		".rc .g3 .b{fill:#0a3040;stroke:#7fb0b6}.rc .k{fill:#04202e}" +
		".rc .het .b{fill:#f6f1e6;stroke:#073e77}.rc .het text{fill:#073e77}" +
		".rc .r0{stroke:#25b88a}.rc .r1{stroke:#ffd447}.rc .r2{stroke:#ff4d5e}.rc .rib path{fill:none;transition:stroke .7s}" +
		".rc.off .g0 .b,.rc.off .g1 .b,.rc.off .g2 .b{fill:#4d8a80}.rc.off .g2 .x,.rc.off .g1 .k,.rc.off .g2 .k{opacity:0}" +
		".rc.off .rib path{stroke:#4d8a80}";

	/* One cell. Shape changes with the grade too, so it also works without color. */
	function cell(x, y, r, g, attr) {
		var s = '<g class="c g' + g + '"' + (attr || "") + ">";
		if (g === 2) {
			var p = "";
			for (var i = 0; i < 20; i++) { var a = i * Math.PI / 10, q = r * (i % 2 ? 1.0 : 1.42); p += (i ? "L" : "M") + f(x + q * Math.cos(a)) + " " + f(y + q * Math.sin(a)); }
			s += '<path class="x" d="' + p + 'Z"/>';
		}
		s += '<circle class="b" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(g === 3 ? r * .82 : r) + '"' + (g === 3 ? ' stroke-width="' + f(r * .16) + '"' : "") + "/>";
		if (g === 1) s += '<circle class="k" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * .3) + '"/>';
		if (g === 2) s += '<path class="k" d="M' + f(x - r * .55) + " " + f(y - r * .14) + "h" + f(r * 1.1) + "v" + f(r * .28) + "h" + f(-r * 1.1) + 'z"/>';
		return s + "</g>";
	}
	function het(x, y, r, n) {
		return '<g class="het"><circle class="b" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" stroke-width="' + f(r * .22) + '"/>' +
			'<text x="' + f(x) + '" y="' + f(y + r * .42) + '" text-anchor="middle" font-size="' + f(r * 1.2) + '" font-weight="800">' + n + "</text></g>";
	}

	/* o: width, left (label column), pitch, dayGap, foldGap, wave, label, changes {day: n}, notes {day: [{x,dy,t,size}]} */
	function chains(runs, o) {
		var days = [], by = {};
		runs.forEach(function (r, i) { if (!by[r[0]]) { by[r[0]] = []; days.push(r[0]); } by[r[0]].push([r, i]); });
		var y = o.top || o.dayGap * .55, out = "", R = o.pitch * .44, L = o.left, W = o.width - o.pitch;
		days.forEach(function (d, k) {
			var v = by[d], n = v.length, ch = o.changes && o.changes[d], pts = [], step = 2, wl = o.waveLen || 620;
			var need = n * o.pitch + (ch ? o.pitch * 1.75 : 0) - o.pitch, len = 0, row = 0, x = L, dir = 1, px, py;
			function yy(x, row) { return y + row * o.foldGap + o.wave * Math.sin(x / wl * 2 * Math.PI + k * 1.3); }
			px = x; py = yy(x, 0); pts.push([px, py, 0]);
			function add(nx, ny) { len += Math.hypot(nx - px, ny - py); px = nx; py = ny; pts.push([nx, ny, len]); }
			while (len < need) {
				x += step * dir;
				if ((dir > 0 && x > W - o.foldGap / 2) || (dir < 0 && x < L + o.foldGap / 2)) {
					if (need - len < o.foldGap * 1.1 && dir > 0) { add(x, yy(x, row)); continue; } /* a short tail stays straight */
					var y1 = yy(x, row), y2 = yy(x, row + 1), h = (y2 - y1) / 2;
					for (var a = 0; a <= 40; a++) { var t = -Math.PI / 2 + a / 40 * Math.PI; add(x + dir * h * Math.cos(t), y1 + h + h * Math.sin(t)); }
					row++; dir = -dir;
				} else add(x, yy(x, row));
			}
			var j = 0;
			function at(s) { while (j < pts.length - 1 && pts[j][2] < s) j++; return pts[j]; }
			var s0 = 0, body = "", path = "";
			if (ch) { var h0 = at(o.pitch * .3); body += het(h0[0], h0[1], R * 1.75, ch); s0 = o.pitch * 1.75; }
			v.forEach(function (e, i) {
				var p = at(s0 + i * o.pitch), r = e[0];
				path += (i ? "L" : "M") + f(p[0]) + " " + f(p[1]);
				body += cell(p[0], p[1], R, r[2], ' data-i="' + e[1] + '"');
			});
			out += '<path class="thread" stroke-width="' + f(R * .9) + '" d="' + path + '"/>' + body;
			var ly = yy(L, 0);
			out += '<text x="0" y="' + f(y + o.label * .1) + '" font-size="' + o.label + '" font-weight="800">' + day(d) + "</text>" +
				'<text class="dim" x="0" y="' + f(y + o.label * .95) + '" font-size="' + f(o.label * .68) + '">' + n + (n === 1 ? " run" : " runs") + "</text>";
			((o.notes && o.notes[d]) || []).forEach(function (q) {
				out += '<text x="' + q.x + '" y="' + f(y + (q.dy || 0)) + '" font-size="' + q.size + '"' + (q.b ? ' font-weight="800"' : ' class="dim"') + ">" + esc(q.t) + "</text>";
			});
			y += row * o.foldGap + o.dayGap;
		});
		return { svg: out, height: y - o.dayGap * .45 };
	}

	/* o: cx, cy, r, inner, label, title, minLabel */
	function shell(moves, o) {
		var days = [], by = {}, n = moves.length;
		moves.forEach(function (m, i) { if (!by[m[0]]) { by[m[0]] = []; days.push(m[0]); } by[m[0]].push([m, i]); });
		var gap = .028, unit = (2 * Math.PI - gap * days.length) / n, a = -Math.PI / 2 + gap / 2, out = "", groups = ["", "", ""], rim = "", lab = "";
		function P(q, t) { return f(o.cx + q * Math.cos(t)) + " " + f(o.cy + q * Math.sin(t)); }
		days.forEach(function (d) {
			var v = by[d], a0 = a;
			v.forEach(function (e) {
				var m = e[0], miss = Math.min(90, Math.abs(m[2] - m[1])), frac = m[3] === 0 ? 1 : 1 - .75 * miss / 90, t = a + unit / 2;
				groups[m[3]] += "M" + P(o.inner, t) + "L" + P(o.inner + (o.r - o.inner) * frac, t);
				a += unit;
			});
			rim += '<path d="M' + P(o.r * 1.035, a0) + "A" + f(o.r * 1.035) + " " + f(o.r * 1.035) + " 0 " + (a - a0 > Math.PI ? 1 : 0) + " 1 " + P(o.r * 1.035, a) + '"/>';
			if (v.length >= (o.minLabel || 40)) {
				var t = (a0 + a) / 2, c = Math.cos(t), q = o.r * 1.09;
				lab += '<text x="' + f(o.cx + q * c) + '" y="' + f(o.cy + q * Math.sin(t) + o.label * (.35 + .4 * Math.sin(t))) + '" font-size="' + o.label + '" font-weight="700" text-anchor="' + (c > .25 ? "start" : c < -.25 ? "end" : "middle") + '">' + day(d) + "</text>";
			}
			a += gap;
		});
		var w = f(Math.max(.6, unit * o.r * .62)), rings = "";
		for (var k = 1; k < 9; k++) rings += '<circle cx="' + o.cx + '" cy="' + o.cy + '" r="' + f(o.inner + (o.r - o.inner) * k / 9) + '"/>';
		out += '<circle cx="' + o.cx + '" cy="' + o.cy + '" r="' + f(o.r * 1.035) + '" fill="#06303f"/>';
		out += '<g class="rib" stroke-width="' + w + '">' + [0, 1, 2].map(function (g) { return '<path class="r' + g + '" d="' + groups[g] + '"/>'; }).join("") + "</g>";
		out += '<g fill="none" stroke="#06303f" stroke-width="' + f(o.r * .013) + '">' + rings + "</g>"; /* shell pattern only, no data */
		out += '<g fill="none" stroke="#bfe6e2" stroke-width="' + f(o.r * .018) + '" stroke-linecap="round">' + rim + "</g>" + lab;
		out += '<circle cx="' + o.cx + '" cy="' + o.cy + '" r="' + f(o.inner * .94) + '" fill="#04202e" stroke="#bfe6e2" stroke-width="' + f(o.r * .012) + '"/>' +
			'<text x="' + o.cx + '" y="' + f(o.cy + o.inner * .1) + '" text-anchor="middle" font-size="' + f(o.inner * .52) + '" font-weight="800">' + n.toLocaleString("en-US") + "</text>" +
			'<text class="dim" x="' + o.cx + '" y="' + f(o.cy + o.inner * .43) + '" text-anchor="middle" font-size="' + f(o.inner * .205) + '">' + o.title + "</text>";
		return out;
	}
	root.RunCells = { chains: chains, shell: shell, cell: cell, het: het, css: CSS, day: day, grade: GRADE };
})(typeof module !== "undefined" ? module.exports : window);
