(function () {
  var t = "dark";
  try {
    var s = localStorage.getItem("nn-cheatsheet-theme");
    if (s === "light" || s === "dark") t = s;
    else if (window.matchMedia("(prefers-color-scheme: light)").matches) t = "light";
  } catch (e) {}
  document.documentElement.setAttribute("data-theme", t);
})();
