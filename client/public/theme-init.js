// Sets the theme before first paint to avoid a flash. Kept as a separate file so the strict content security policy allows it.
try {
  var t = localStorage.getItem('bb_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', t);
} catch (e) {}
