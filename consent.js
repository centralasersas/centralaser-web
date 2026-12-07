(function () {
  var KEY = "centralaser-consent";
  var banner = document.getElementById("consent-banner");
  var accept = document.getElementById("consent-accept");
  var reject = document.getElementById("consent-reject");

  function loadFonts() {
    if (document.getElementById("gf-css")) return;
    var pre1 = document.createElement("link");
    pre1.rel = "preconnect";
    pre1.href = "https://fonts.googleapis.com";
    var pre2 = document.createElement("link");
    pre2.rel = "preconnect";
    pre2.href = "https://fonts.gstatic.com";
    pre2.crossOrigin = "anonymous";
    var css = document.createElement("link");
    css.id = "gf-css";
    css.rel = "stylesheet";
    css.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Rajdhani:wght@600;700&display=swap";
    document.head.append(pre1, pre2, css);
  }

  function choice(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
    if (banner) banner.hidden = true;
    if (value === "accepted") loadFonts();
  }

  var saved = "";
  try { saved = localStorage.getItem(KEY) || ""; } catch (e) {}
  if (saved === "accepted") loadFonts();
  else if (banner && saved !== "rejected") banner.hidden = false;

  if (accept) accept.addEventListener("click", function () { choice("accepted"); });
  if (reject) reject.addEventListener("click", function () { choice("rejected"); });

  document.querySelectorAll("[data-map]").forEach(function (box) {
    var button = box.querySelector("[data-map-load]");
    var frame = box.querySelector("iframe");
    if (!button || !frame) return;
    button.addEventListener("click", function () {
      var src = frame.getAttribute("data-src");
      if (src && !frame.getAttribute("src")) frame.setAttribute("src", src);
      button.hidden = true;
      frame.hidden = false;
    });
  });
})();
