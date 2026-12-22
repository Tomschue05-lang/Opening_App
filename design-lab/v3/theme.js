/* Setzt das Design vor dem ersten Bild (CSP: kein Inline-Skript). */
(function () { var t; try { t = localStorage.getItem("v3-theme"); } catch (e) {} document.documentElement.dataset.theme = ["standard", "modern", "neon"].indexOf(t) < 0 ? "standard" : t; })();
