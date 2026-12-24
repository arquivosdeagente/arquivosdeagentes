window.nexTxt = function (v) {
  var k = "nex-texto",
    r = document.documentElement;
  if (v) {
    r.style.setProperty("--txt", v);
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  } else {
    try {
      v = localStorage.getItem(k);
    } catch (e) {}
    v = v || r.style.getPropertyValue("--txt") || "1";
    r.style.setProperty("--txt", v);
  }
  return v;
};
nexTxt();

/* Em celular/tablet, o teclado encolhe a janela e o navegador passa a achar que está deitado.
   Com o aparelho em pé, as regras de orientação continuam valendo como "em pé". */
(function () {
  var orig = new WeakMap();
  window.nexRetrato = function () {
    if (!matchMedia("(pointer: coarse)").matches) return false;
    var o = screen.orientation && screen.orientation.type;
    if (o) return o.indexOf("portrait") === 0;
    return typeof window.orientation === "number" && window.orientation % 180 === 0;
  };
  function ajustar(regras, em) {
    for (var i = 0; i < regras.length; i++) {
      var r = regras[i];
      if (r.media && r.cssRules) {
        var t = orig.has(r) ? orig.get(r) : r.media.mediaText;
        if (t.indexOf("orientation") > -1) {
          orig.set(r, t);
          var n = em
            ? t
                .replace(/\(orientation:\s*landscape\)/g, "(max-width: 0px)")
                .replace(/\(orientation:\s*portrait\)/g, "(min-width: 0px)")
            : t;
          if (r.media.mediaText !== n) r.media.mediaText = n;
        }
      }
      if (r.cssRules) ajustar(r.cssRules, em);
    }
  }
  function aplicar() {
    var em = nexRetrato();
    for (var i = 0; i < document.styleSheets.length; i++) {
      try {
        ajustar(document.styleSheets[i].cssRules, em);
      } catch (e) {}
    }
  }
  document.addEventListener("DOMContentLoaded", aplicar);
  document.addEventListener("focusin", aplicar);
  addEventListener("orientationchange", aplicar);
  addEventListener("resize", aplicar);
  if (screen.orientation && screen.orientation.addEventListener)
    screen.orientation.addEventListener("change", aplicar);
})();
