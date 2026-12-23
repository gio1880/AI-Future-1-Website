/*
  The experts who helped AI Future 1 with SpectraFloat (BIOGLOW 2026–27).
  This is the ONLY place their names are written. bioglow-judging.html and
  bioglow-innovation.html both read it.

  - To hide every person's name and show their role instead, set SHOW_NAMES to false.
  - To hide just one person, set that person's "name" to "" (their "anon" text is shown).
  - Companies and groups have no "anon" because they are not people.
  - Named cards show photo, "bio" and "quote". A hidden person's card shows only "said" (no photo, bio or quote).
  - Quotes are exact words from the call recording or the expert's email. The coach confirmed the experts' OK (Dec 23, 2026).
*/
window.AF1_EXPERTS = {
	SHOW_NAMES: true,

	outreach: { emailed: "about 10", replied: 7, calls: 2 },

	people: {
		sarah: {
			name: "Sarah Goodrich",
			bio: "Works in the state program that tracks blooms and warns people. Asked us: can a buoy warn people early?",
			quote: "So lovely to speak with you and your group!!",
			anon: "A bloom scientist at NY State DEC",
			role: "Harmful Algal Blooms Program",
			org: "NY State Department of Environmental Conservation (DEC)",
			orgUrl: "https://dec.ny.gov/environmental-protection/water/water-quality/harmful-algal-blooms",
			how: "Video call · Oct 14",
			said: "Boat and lab tests are slow and cost a lot. Small lakes bloom too. She asked us: can a buoy warn people early?"
		},
		gobler: {
			name: "Dr. Christopher Gobler",
			photo: "img/bioglow/experts/gobler.webp",
			bio: "Studies harmful algae blooms. Has lived on Long Island his whole life.",
			about: "On the 2021 sound-wave test:",
			quote: "The sonication device was largely unsuccessful in 2021.",
			anon: "A Stony Brook University scientist",
			role: "Distinguished Professor · science advisor to the Lake Agawam Conservancy",
			org: "Stony Brook University, School of Marine and Atmospheric Sciences",
			orgUrl: "https://www.stonybrook.edu/somas/",
			how: "Email · Oct 30",
			said: "The sound-wave buoys tried on Lake Agawam in 2021 were “largely unsuccessful.” The lake’s own buoy has an online data page."
		},
		magyar: {
			name: "Meghan Magyar",
			photo: "img/bioglow/experts/magyar.webp",
			bio: "Leads the group that takes care of our lake.",
			about: "On the hydrogen peroxide test:",
			quote: "worked incredibly well, but the positive effects only lasted a short time, a few days!",
			anon: "A member of the Lake Agawam Conservancy",
			role: "Director and President",
			org: "Lake Agawam Conservancy (they take care of the lake)",
			orgUrl: "https://lakeagawam.org/",
			how: "Email · Oct 30",
			said: "Hydrogen peroxide worked well on the lake, but only for a few days. She sent our email to their science advisor."
		},
		shining: {
			name: "Shining Wang",
			photo: "img/bioglow/experts/shining.webp",
			bio: "Studies electrical engineering. Won the New Jersey FLL state championship with a team in 2020.",
			about: "On our 3D buoy model:",
			quote: "This is a really good CAD though.",
			anon: "An engineering student at Columbia",
			role: "Hardware co-lead, AQUAS team",
			org: "AQUAS, a Columbia University student robotics team",
			orgUrl: "https://news.columbia.edu/node/7632",
			how: "Video call · Oct 18",
			said: "AQUAS builds a sensor buoy, a robot boat and a bloom-forecast model for NYC lakes, with NYC Parks. She looked at our 3D model: make it low and wide, and leave room for wires."
		},
		goes: {
			name: "Dr. Joaquim Goes",
			photo: "img/bioglow/experts/goes.webp",
			bio: "Studies how plankton responds to climate change. Introduced us to the AQUAS team.",
			anon: "A Columbia University scientist",
			role: "Research professor",
			org: "Columbia University, Lamont-Doherty Earth Observatory",
			orgUrl: "https://lamont.columbia.edu/",
			how: "Email · Oct 8",
			said: "He studies blooms from space, and he introduced us to the AQUAS team."
		},
		sukowski: {
			name: "Carolyn Sukowski",
			bio: "Teaches people how to keep Long Island’s water clean.",
			quote: "What a great program!",
			anon: "A water educator at Cornell Cooperative Extension",
			role: "Natural Resource Education Specialist",
			org: "Cornell Cooperative Extension of Suffolk County",
			orgUrl: "https://ccesuffolk.org/marine/water-quality",
			how: "Email · Oct 7",
			said: "She wrote back and asked us to send our questions by email."
		}
	},

	groups: {
		lgsonic: {
			name: "Ally Berry",
			bio: "LG Sonic’s buoys were on Lake Agawam in 2021.",
			quote: "This sounds like a great project.",
			role: "Project Manager",
			org: "LG Sonic US",
			orgUrl: "https://www.lgsonic.com/",
			how: "Email · Oct 23",
			said: "Their buoys were on Lake Agawam in 2021. They said yes to a call with our team."
		},
		atlas: {
			name: "Jordan",
			bio: "Offered to answer our sensor questions.",
			quote: "Youth robotics, very nice work Mr. G!",
			role: "Water-sensor company in Queens",
			org: "Atlas Scientific, Long Island City",
			orgUrl: "https://atlas-scientific.com/",
			how: "Email · Oct 12",
			said: "They wrote back and asked us to email our sensor questions."
		}
	},

	// Card order on both pages.
	order: ["sarah", "shining", "goes", "magyar", "gobler", "lgsonic", "atlas", "sukowski"]
};

/* Helpers used by both pages. */
window.AF1_EXPERTS.get = function (id) {
	var e = this.people[id] || this.groups[id];
	if (!e) return null;
	var person = !!this.people[id];
	var shown = person && (!this.SHOW_NAMES || !e.name) ? e.anon : e.name;
	return { id: id, person: person, title: shown, role: e.role, org: e.org, orgUrl: e.orgUrl, how: e.how, said: e.said,
		named: !this.isAnon(id), photo: e.photo, bio: e.bio, about: e.about, quote: e.quote };
};

window.AF1_EXPERTS.isAnon = function (id) {
	var p = this.people[id];
	return !!p && (!this.SHOW_NAMES || !p.name);
};

/* Fills every element with data-expert-name="id" with the name (or role) to show.
   data-mid: the name sits mid-sentence, so a role starts with a small letter ("with a Stony Brook…").
   data-named-only="id": shown only while that person's name is shown (hides repeated words). */
window.AF1_EXPERTS.fillNames = function (root) {
	var self = this;
	root = root || document;
	root.querySelectorAll("[data-expert-name]").forEach(function (el) {
		var id = el.getAttribute("data-expert-name"), e = self.get(id);
		if (!e) return;
		var t = e.title;
		if (self.isAnon(id) && el.hasAttribute("data-mid")) t = t.charAt(0).toLowerCase() + t.slice(1);
		el.textContent = t;
	});
	root.querySelectorAll("[data-named-only]").forEach(function (el) {
		if (self.isAnon(el.getAttribute("data-named-only"))) el.hidden = true;
	});
};

/* Card layout that both pages share: a small round photo (or initials) beside the name. */
window.AF1_EXPERTS.addStyles = function () {
	if (document.getElementById("xcard-style")) return;
	var s = document.createElement("style");
	s.id = "xcard-style";
	s.textContent =
		".xcard .xtop{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:center;margin-bottom:6px}" +
		".xcard .xface{width:58px;height:58px;border-radius:50%;object-fit:cover;background:#dfe8f2;color:#073e77;display:grid;place-items:center;font-weight:800;font-size:20px;-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
		".xcard .xtop .xorg{margin:2px 0 0;line-height:1.25}" +
		".xcard .xquote{margin:6px 0 0;font-size:14px;line-height:1.35}" +
		".xcard .xquote q{font-weight:700;color:#073e77}" +
		".xgrid[data-cards='all'] .xcard .xhow{display:none}" +
		".xgrid[data-cards='all'] .xcard .xquote{font-size:clamp(12px,1.05vw,15px);line-height:1.3}" +
		".xgrid.two .xcard .xquote,.xgrid.one .xcard .xquote{font-size:clamp(15px,1.5vw,20px)}";
	document.head.appendChild(s);
};

/* Builds one expert card. */
window.AF1_EXPERTS.card = function (id) {
	var e = this.get(id);
	function el(tag, cls, text) {
		var n = document.createElement(tag);
		if (cls) n.className = cls;
		if (text) n.textContent = text;
		return n;
	}
	this.addStyles();
	var div = el("article", "xcard" + (e.person ? "" : " group"));
	var top = el("div", "xtop"), words = el("div");
	if (e.named) {
		var face;
		if (e.photo) {
			face = el("img", "xface");
			face.src = e.photo;
			face.alt = e.title;
			face.width = face.height = 58;
		} else {
			face = el("span", "xface", e.title.replace("Dr. ", "").split(" ").map(function (w) { return w[0]; }).join(""));
			face.setAttribute("aria-hidden", "true");
		}
		top.append(face);
	}
	var org = el("a", "xorg", e.org);
	org.href = e.orgUrl;
	org.target = "_blank";
	org.rel = "noreferrer";
	words.append(el("h3", "", e.title), el("p", "xrole", e.role), org);
	top.append(words);
	div.append(top, el("p", "xhow", e.how), el("p", "xsaid", e.named && e.bio ? e.bio : e.said));
	if (e.named && e.quote) {
		var p = el("p", "xquote");
		if (e.about) p.append(el("span", "xabout", e.about + " "));
		p.append(el("q", "", e.quote));
		div.append(p);
	}
	return div;
};

window.AF1_EXPERTS.fillCards = function (container, ids) {
	var self = this;
	(ids || this.order).forEach(function (id) { container.appendChild(self.card(id)); });
};
