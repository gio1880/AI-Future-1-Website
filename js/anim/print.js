/* Printing the Innovation slides: show every animation as its finished picture, then put it back. */
(function () {
	function each(fn) {
		document.querySelectorAll("[data-anim]").forEach(function (el) {
			var a = el.__afBloom || el.AF1AnimCtl || el.__aUpright || el.aTwolight || el.__afDarkhood;
			if (a) fn(a);
		});
	}
	window.addEventListener("beforeprint", function () {
		each(function (a) {
			a.reset();
			if (a.finish) a.finish();
			else if (a.render) a.render(a.end || a.duration);
			else if (a.duration.main) a.seek("main", a.duration.main);
			else a.seek(a.duration);
		});
	});
	window.addEventListener("afterprint", function () { each(function (a) { a.reset(); }); });
})();
