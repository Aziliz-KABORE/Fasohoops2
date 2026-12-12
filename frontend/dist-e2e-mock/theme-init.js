(function () {
  try {
    var stored = window.localStorage.getItem('fasohoops-theme');
    var prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (_e) {
    // Stockage inaccessible : on conserve le thème clair par défaut.
  }
})();
