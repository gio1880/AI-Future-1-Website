/* Bloom forecast results for the Innovation page, from our notebook bloom-forecast.ipynb.
   Water: US Geological Survey sensor 422305121553803, Upper Klamath Lake, Oregon. Weather: Open-Meteo.
   This is practice data from another lake. It is NOT from our buoy and NOT from Lake Agawam. */
window.FORECAST_LAB = {
	level: 10, bloomDays: 64, noBloomDays: 105, earlyDays: 37,
	/* summer 2025, hidden from the models. rule: true = a simple rule, not AI */
	test: [
		{ name: "Always say no", rule: true, caught: 0, early: 0, wrong: 0, right: 62 },
		{ name: "Today's level", rule: true, caught: 27, early: 0, wrong: 4, right: 76 },
		{ name: "Small tree", caught: 44, early: 17, wrong: 11, right: 82 },
		{ name: "Logistic regression", caught: 50, early: 24, wrong: 9, right: 86 },
		{ name: "Random forest", caught: 53, early: 26, wrong: 9, right: 88 }
	],
	/* 14 summers, each one hidden in turn */
	all: [
		{ name: "Today's level", rule: true, caught: 61, early: 0, wrong: 30, right: 82 },
		{ name: "Small tree", caught: 81, early: 53, wrong: 78, right: 88 },
		{ name: "Logistic regression", caught: 83, early: 56, wrong: 77, right: 88 },
		{ name: "Random forest", caught: 87, early: 67, wrong: 95, right: 89 }
	],
	/* blue-green glow (RFU) for every day from May 1 to October 31, 2025. null = the sensor has no reading */
	start: "2025-05-01",
	glow: [0.27,0.26,0.33,0.33,0.33,0.3,0.25,0.3,0.26,0.25,0.26,0.24,0.29,0.32,0.31,0.36,0.38,0.39,0.45,0.47,0.52,0.91,1.31,1.41,0.89,1.58,1.3,2.57,2.68,2.4,2.26,1.33,1.5,1.77,1.7,1.47,1.03,0.73,0.72,0.54,0.91,0.77,1.25,0.92,1.37,1.57,1.82,2.01,1.9,2.08,1.77,2.2,4.83,6.68,8.19,8.71,6.59,12.48,11.01,11.8,13.96,12.12,8.76,9.74,11.36,12.54,14.71,16.67,7.59,1.81,8.39,6.9,9.45,19.63,9.7,9.58,6.19,4.03,4.83,6.6,9.79,6.12,15.24,11.81,16.53,5.3,8.58,6.18,12.42,18.24,7.97,2.77,6.02,10.01,10.31,7.68,14.25,8.11,11.59,15.83,14.43,18.07,9.35,8.55,12.81,4.83,8.18,7.22,2.49,3.38,2.22,7.17,11.07,15.21,21.56,9.73,11.73,6.03,3.97,4.64,2.25,13.28,10.17,13.46,15.75,9.08,6.25,7.34,4.46,5.03,4.4,1.74,1.54,1.19,4.77,6.65,2.59,3.15,7.31,5.58,9.02,8.59,2.59,4.48,4.92,7.55,4.68,2.49,4.21,6.12,4.56,2.9,3.2,3.34,2.85,4.47,6.07,5.17,5.68,6.6,6.14,3.99,2.2,2.34,1.99,4.04,3.71,3.61,2.43,1.18,7.45,2.71,null,null,null,null,null,null,null,null,null,null,null,null],
	/* random forest, same days: c = bloom day caught, m = missed, f = false alarm, . = correctly quiet, space = not tested */
	days: "....................................................mmcccccccccccccfcmcccffffccccccccccccccmccccccccccccff.cmmmmccccccmmmcccf..f.........................................               "
};
