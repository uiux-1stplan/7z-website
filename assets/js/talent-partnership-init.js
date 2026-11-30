(() => {
  try {
    const savedLang = localStorage.getItem("z7-partnership-lang");
    const lang = savedLang === "en" ? "en" : "ar";
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  } catch (e) {
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
  }
  try {
    const savedTheme = localStorage.getItem("z7-partnership-theme");
    const theme = savedTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
  } catch (e) {
    document.documentElement.dataset.theme = "light";
    document.documentElement.classList.remove("dark");
  }
})();
