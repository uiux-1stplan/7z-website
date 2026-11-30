(() => {
  try {
    const savedLang = localStorage.getItem("z7-partnership-lang") || localStorage.getItem("z7-lang");
    const lang = savedLang === "ar" ? "ar" : "en";
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  } catch (e) {
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
  }
  try {
    const theme = localStorage.getItem("z7-theme") || localStorage.getItem("7z-course-theme") || "dark";
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
  } catch (e) {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.classList.add("dark");
  }
})();
