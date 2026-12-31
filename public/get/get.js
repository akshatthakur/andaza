const at = i => document.getElementById(i);
at('mark').onclick = e => { e.preventDefault(); at('said').textContent = 'Drag it up to your bookmarks bar. It works from there.'; };
at('copy').onclick = async () => { await navigator.clipboard.writeText('chrome://extensions'); at('copy').textContent = 'copied'; setTimeout(() => at('copy').textContent = 'copy', 1500); };
