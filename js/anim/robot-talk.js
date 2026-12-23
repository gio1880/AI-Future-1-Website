/* Three animations for the Robot Design talk (bioglow-robot-judging.html).
 *   <div class="visual" data-robot-anim="nudge">   two robots get bumped: one drifts, one steers back
 *   <div class="visual" data-robot-anim="homing">  the arm goes down to its stop and its angle becomes 0
 *   <div class="visual" data-robot-anim="runa">    each Run A line lights up while a small robot does that move
 * Plain JavaScript + SVG, no internet. Press Play. "Reduce motion" and printing show the finished picture.
 * Run A numbers: Run_A.py, saved Dec 21, 2026. If Run A changes, change RUN below.
 */
(function () {
	"use strict";
	var BLUE = "#073e77", INK = "#0b1220", RED = "#c21f33", GREEN = "#1d7a33";
	function ease(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
	function n1(x) { return Math.round(x * 10) / 10; }
	function text(x, y, size, fill, s, extra) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="800" fill="' + fill + '" ' + (extra || "") + ">" + s + "</text>"; }
	/* The robot from above, facing right, middle at 0,0. */
	function robot(color) {
		return '<rect x="-24" y="-28" width="30" height="9" rx="3" fill="' + INK + '"/><rect x="-24" y="19" width="30" height="9" rx="3" fill="' + INK + '"/>' +
			'<rect x="-34" y="-20" width="64" height="40" rx="8" fill="' + color + '" stroke="' + INK + '" stroke-width="3"/><path d="M8 -10L22 0L8 10Z" fill="' + INK + '"/>';
	}

	/* ---------- slide 11: bump ---------- */
	function nudge() {
		var DUR = 6, HIT = 1.7, X0 = 80, V = 137, Y = [66, 238], paths = [[], []], N = 300;
		var head = [function (s) { return s < 0 ? 0 : 9 * ease(s / 0.2); },
			function (s) { return s < 0 ? 0 : s < 0.2 ? 9 * ease(s / 0.2) : 9 * Math.exp(-(s - 0.2) / 0.42) * Math.cos((s - 0.2) * 3.2); }];
		head.forEach(function (h, k) {
			var y = Y[k];
			for (var i = 0; i <= N; i++) { var t = DUR * i / N, d = h(t - HIT); paths[k].push([X0 + V * t, y, d]); y += V * DUR / N * Math.tan(d * Math.PI / 180); }
		});
		var hx = X0 + V * HIT, m = "";
		Y.forEach(function (y, k) {
			m += '<line x1="40" y1="' + y + '" x2="975" y2="' + y + '" stroke="#7d8a99" stroke-width="3" stroke-dasharray="4 10" stroke-linecap="round"/>' +
				'<path class="p' + k + '" fill="none" stroke="' + (k ? GREEN : RED) + '" stroke-width="5" stroke-linecap="round"/><g class="r' + k + '">' + robot(k ? "#8fd19e" : "#f3b3ba") + "</g>";
		});
		m += text(40, 24, 24, RED, "No fixing") + text(40, 196, 24, GREEN, "With P and D") + '<g class="hit" text-anchor="middle">' + text(n1(hx), 28, 24, INK, "bump!") + text(n1(hx), 200, 24, INK, "bump!") + "</g>" +
			'<g class="end" text-anchor="end">' + text(975, 40, 24, RED, "It keeps going the wrong way") + text(975, 292, 24, GREEN, "It points the right way again") + "</g>";
		return { box: "0 0 1000 304", dur: DUR, markup: m, label: "Two robots drive along a line and both get bumped. The robot with no fixing keeps going the wrong way. The robot with P and D steers back until it points the right way again.",
			draw: function (q, t) {
				var i = Math.round(N * t / DUR);
				paths.forEach(function (p, k) {
					q("p" + k).setAttribute("d", "M" + p.slice(0, i + 1).map(function (a) { return n1(a[0]) + " " + n1(a[1]); }).join("L"));
					q("r" + k).setAttribute("transform", "translate(" + n1(p[i][0]) + " " + n1(p[i][1]) + ") rotate(" + n1(p[i][2]) + ")");
				});
				q("hit").setAttribute("opacity", t >= HIT ? 1 : 0); q("end").setAttribute("opacity", ease((t - 4.6) / 0.5));
			} };
	}

	/* ---------- slide 13: homing ---------- */
	function homing() {
		var PX = 150, PY = 190, m = '<rect x="80" y="205" width="150" height="70" rx="12" fill="#fff" stroke="' + BLUE + '" stroke-width="5"/>' +
			'<rect x="345" y="204" width="26" height="71" rx="5" fill="' + RED + '"/>' + text(385, 262, 26, RED, "stop") +
			'<g class="arm"><path d="M0 0H225" stroke="#2a9d8f" stroke-width="20" stroke-linecap="round"/></g><circle cx="150" cy="190" r="18" fill="#fece00" stroke="' + INK + '" stroke-width="4"/>' +
			text(740, 34, 26, INK, "Arm angle", 'text-anchor="middle"') + '<rect class="box" x="640" y="48" width="200" height="104" rx="16" fill="#fff" stroke="' + BLUE + '" stroke-width="5"/>' +
			'<text class="num" x="740" y="122" font-size="68" font-weight="800" text-anchor="middle" fill="' + INK + '"></text>' +
			'<g transform="translate(530,206)"><rect width="420" height="66" rx="10" fill="#fff6d6" stroke="#b8962e" stroke-width="4"/>';
		for (var i = 0; i < 7; i++) m += '<line x1="' + (20 + i * 60) + '" y1="0" x2="' + (20 + i * 60) + '" y2="' + (i % 2 ? 18 : 30) + '" stroke="' + INK + '" stroke-width="3"/>';
		m += text(20, 56, 22, INK, "0", 'text-anchor="middle"') + '<path class="mark" d="M-13 -24H13L0 -4Z" fill="#2a9d8f"/></g>' + '<text class="cap" x="740" y="312" font-size="26" font-weight="700" text-anchor="middle" fill="' + INK + '"></text>';
		return { box: "0 0 1000 326", dur: 6.4, markup: m, label: "The arm goes down gently until it touches its stop. The code calls that spot 0. Then the arm moves up and the angle counts from 0.",
			draw: function (q, t) {
				var down = ease((t - 0.5) / 2.2), up = ease((t - 4.2) / 1.6), a = t < 4 ? 46 * (1 - down) : 40 * up, zero = t >= 3.1;
				q("arm").setAttribute("transform", "translate(" + PX + " " + PY + ") rotate(" + n1(-a) + ")");
				q("num").textContent = zero ? Math.round(a) + "°" : "?";
				q("box").setAttribute("fill", zero && t < 4 ? "#fece00" : "#fff");
				q("mark").setAttribute("opacity", zero ? 1 : 0); q("mark").setAttribute("transform", "translate(" + n1(20 + a * 6) + " 0)");
				q("cap").textContent = t < 0.5 ? "Where is the arm? The robot doesn’t know yet." : t < 2.7 ? "Go down gently…" : t < 3.1 ? "It touched the stop!" : t < 4.2 ? "Call this spot 0" : "Now it counts from 0, like a ruler";
			} };
	}

	/* ---------- slide 15: Run A ---------- */
	/* [code on the screen, kind, amount, seconds in the animation] */
	var RUN = [
		['start("RUN A")', "", 0, 0.35], ["left_arm(132, speed=30)", "L", 132, 0.6], ["drive(866, 60)", "d", 866, 1], ["turn(14)", "t", 14, 0.4],
		["left_arm(39, speed=100)", "L", 39, 0.5], ["drive(50, 40)", "d", 50, 0.3], ["turn(-12)", "t", -12, 0.4], ["drive(-194, 30)", "d", -194, 0.5],
		["turn(-48)", "t", -48, 0.5], ["right_arm(-90, speed=100)", "R", -90, 0.5], ["drive(210, 30)", "d", 210, 0.5], ["right_arm(-20, speed=50)", "R", -20, 0.5],
		["drive(-200, 70)", "d", -200, 0.45], ["turn(49)", "t", 49, 0.45], ["drive(-700, 60)", "d", -700, 0.85], ["finish()", "", 0, 0.2]
	];
	function runa() {
		var K = 0.84, OX = 112, OY = 166, s = { x: 0, y: 0, h: 0, L: null, R: null }, steps = [], t0 = 0;
		/* On a phone the code gets 2 wide columns, so the letters stay readable. */
		var phone = window.innerWidth < 560, rows = phone ? [0, 8] : [0, 6, 11], CW = phone ? 492 : 328, RH = phone ? 47 : 34, FS = phone ? 31 : 20.5, H = phone ? 392 : 216;
		RUN.forEach(function (r) {
			var e = { x: s.x, y: s.y, h: s.h, L: s.L, R: s.R }, a = s.h * Math.PI / 180;
			if (r[1] === "d") { e.x += r[2] * Math.sin(a); e.y += r[2] * Math.cos(a); } else if (r[1] === "t") e.h += r[2]; else if (r[1]) e[r[1]] = r[2];
			steps.push({ a: s, b: e, t: t0, d: r[3], kind: r[1] }); s = e; t0 += r[3];
		});
		function X(p) { return n1(OX + p.y * K); } function Y(p) { return n1(OY + p.x * K); }
		var m = '<rect x="4" y="4" width="992" height="232" rx="16" fill="#fff" stroke="#c9d6e3" stroke-width="3"/><circle cx="' + OX + '" cy="' + OY + '" r="9" fill="' + BLUE + '"/>' + text(24, 222, 20, BLUE, "start") +
			text(24, 38, 22, INK, '<tspan class="al"></tspan>') + text(24, 68, 22, INK, '<tspan class="ar"></tspan>') +
			'<path class="trail" fill="none" stroke="#6f9fce" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><g class="bot"><rect class="aL" x="24" y="-19" width="30" height="9" rx="4" stroke="' + INK + '" stroke-width="2"/><rect class="aR" x="24" y="10" width="30" height="9" rx="4" stroke="' + INK + '" stroke-width="2"/>' + robot("#fece00") + "</g>" +
			'<rect x="4" y="248" width="992" height="' + H + '" rx="16" fill="' + INK + '"/><g font-family="ui-monospace,Consolas,monospace">';
		RUN.forEach(function (r, i) {
			var c = 0; while (i >= rows[c + 1]) c++;
			var x = 12 + c * CW, y = 256 + (i - rows[c]) * RH;
			m += '<rect class="b' + i + '" x="' + x + '" y="' + y + '" width="' + (CW - 8) + '" height="' + (RH - 2) + '" rx="7" fill="#fece00"/><text class="c' + i + '" x="' + (x + 9) + '" y="' + (y + RH * 0.69) + '" font-size="' + FS + '" font-weight="700">' + r[0].replace(/"/g, "&quot;") + "</text>";
		});
		return { box: "0 0 1000 " + (252 + H), dur: t0 + 0.05, markup: m + "</g>", label: "All of Run A. Each line of code lights up while a small robot does that move: forward 866 millimeters, small turns, arm moves, and back to the start.",
			draw: function (q, t) {
				var i = 0; while (i < steps.length - 1 && t >= steps[i].t + steps[i].d) i++;
				var over = t >= t0, S = steps[i], u = over ? 1 : ease((t - S.t) / S.d), p = { x: S.a.x + (S.b.x - S.a.x) * u, y: S.a.y + (S.b.y - S.a.y) * u, h: S.a.h + (S.b.h - S.a.h) * u };
				q("bot").setAttribute("transform", "translate(" + X(p) + " " + Y(p) + ") rotate(" + n1(p.h) + ")");
				q("trail").setAttribute("d", "M" + steps.slice(0, i + 1).map(function (z) { return X(z.a) + " " + Y(z.a); }).join("L") + "L" + X(p) + " " + Y(p));
				["L", "R"].forEach(function (k) {
					var on = !over && S.kind === k, v = u >= 1 || !on ? S.b[k] : on && S.a[k] === null ? S.b[k] * u : S.a[k] + (S.b[k] - S.a[k]) * u;
					q("a" + k).setAttribute("fill", on ? "#e8590c" : "#9aa7b5"); var e = q(k === "L" ? "al" : "ar");
					e.textContent = (k === "L" ? "left arm " : "right arm ") + (v === null ? "waiting" : Math.round(v) + "°"); e.setAttribute("fill", on ? "#b8400a" : INK);
				});
				RUN.forEach(function (r, k) { var on = !over && t > 0 && k === i; q("b" + k).setAttribute("opacity", on ? 1 : 0); q("c" + k).setAttribute("fill", on ? INK : k < i || over ? "#fff" : "#aebccb"); });
			} };
	}

	/* ---------- Play button, print, reduced motion ---------- */
	var SCENES = { nudge: nudge, homing: homing, runa: runa };
	function mount(el) {
		var sc = SCENES[el.getAttribute("data-robot-anim")](), raf = 0, now = 0, state = "idle", back = null;
		el.innerHTML = '<svg viewBox="' + sc.box + '" role="img" class="svgtext">' + sc.markup + '</svg><button type="button" class="anim-btn">▶ Play</button>';
		var svg = el.querySelector("svg"), btn = el.querySelector("button"), cache = {};
		svg.setAttribute("aria-label", sc.label);
		function q(c) { return cache[c] || (cache[c] = svg.querySelector("." + c)); }
		function set(t, s) { now = t; state = s; sc.draw(q, t); btn.textContent = s === "playing" ? "Playing…" : s === "done" ? "↻ Play again" : "▶ Play"; }
		function stop() { cancelAnimationFrame(raf); raf = 0; }
		function reset() { stop(); set(0, "idle"); }
		function finish() { stop(); set(sc.dur, "done"); }
		function play() {
			stop();
			if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
			var z = performance.now(); set(0, "playing");
			(function step(t) { var s = Math.max(0, (t - z) / 1000); if (s >= sc.dur) return finish(); set(s, "playing"); raf = requestAnimationFrame(step); })(z);
		}
		btn.addEventListener("click", function (e) { e.stopPropagation(); play(); btn.blur(); });
		btn.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") e.stopPropagation(); });
		var slide = el.closest(".slide");
		if (slide) new MutationObserver(function () { if (!slide.classList.contains("active") && state !== "idle") reset(); }).observe(slide, { attributes: true, attributeFilter: ["class"] });
		window.addEventListener("beforeprint", function () { back = state; finish(); });
		window.addEventListener("afterprint", function () { if (back !== "done") reset(); });
		reset();
		el.robotAnim = { play: play, reset: reset, finish: finish, seek: function (t) { stop(); set(Math.min(t, sc.dur), t >= sc.dur ? "done" : "idle"); }, duration: sc.dur, state: function () { return state; } };
	}
	document.querySelectorAll("[data-robot-anim]").forEach(mount);
})();
