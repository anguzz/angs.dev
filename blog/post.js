// Turns the Markdown inside a post into the page: header, title, contents and read time.
// Posts are written in Markdown, see template.html. marked.js does the conversion (v18.4.4, MIT).
(() => {
  // Set theme before first paint: saved choice, else OS preference.
  try {
    const saved = localStorage.getItem('theme');
    document.documentElement.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  } catch {}

  const themeButton = '<button class="theme-btn" type="button" aria-label="Toggle dark mode"><svg class="moon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"/></svg><svg class="sun" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clip-rule="evenodd"/></svg></button>';

  document.addEventListener('DOMContentLoaded', () => {
    const title = document.title.replace(' · Angel Santoyo', '');
    const date = document.querySelector('meta[name="date"]').content; // YYYY-MM-DD
    const niceDate = new Date(date).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' });

    const body = document.createElement('div');
    body.innerHTML = marked.parse(document.getElementById('post').textContent);
    const minutes = Math.max(1, Math.round(body.textContent.trim().split(/\s+/).length / 200));

    // Give headings an id so they can be linked, and list the ## ones under Contents.
    const contents = document.createElement('ul');
    const used = {};
    for (const h of body.querySelectorAll('h2, h3, h4')) {
      const id = h.textContent.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
      used[id] = (used[id] || 0) + 1;
      h.id = used[id] > 1 ? id + '-' + (used[id] - 1) : id;
      if (h.tagName !== 'H2') continue;
      const link = document.createElement('a');
      link.href = '#' + h.id;
      link.textContent = h.textContent;
      contents.appendChild(document.createElement('li')).append(link);
    }

    document.body.innerHTML = `
      <div class="wrap">
        <header>
          <a class="brand" href="../index.html">Angel Santoyo</a>
          <nav aria-label="Main">
            <a href="../blog/index.html" aria-current="page">Blog</a>
            <a href="../links.html">Cool Links</a>
            <a href="../music.html">Music Journal</a>
            ${themeButton}
          </nav>
        </header>
        <main>
          <article class="post">
            <p class="back"><a href="../blog/index.html">← All posts</a></p>
            <h1 class="page-title"></h1>
            <p class="subtitle"><time datetime="${date}">${niceDate}</time> · ${minutes} min read</p>
            <details class="toc"><summary>Contents</summary></details>
          </article>
        </main>
      </div>
      <footer id="year"></footer>`;
    document.querySelector('h1').textContent = title;
    const toc = document.querySelector('.toc');
    if (contents.children.length) toc.append(contents); else toc.remove();
    document.querySelector('.post').append(...body.childNodes);

    // main.js needs the header to exist first (theme button, footer year).
    document.body.appendChild(document.createElement('script')).src = '../main.js';

    // The headings didn't exist when the page loaded, so jump to #section now.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  });
})();
