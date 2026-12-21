// Only public, build-time page names and fixed event labels leave the site.
(() => {
  'use strict';
  const site = 'mimirs-well';
  const page = document.currentScript.dataset.page;
  // Local diagnostic output only. Nothing from the URL is sent.
  let notice;
  function report(message) {
    if (location.hash !== '#usage-check') return;
    notice ??= document.createElement('p');
    notice.textContent = 'Visit counter · ' + message;
    notice.setAttribute('role','status');
    document.body.prepend(notice);
  }
  if (!site || location.origin !== 'https://raypeloquin.github.io' ||
      !location.pathname.startsWith('/mimirs-well/') ||
      !/^[a-z0-9_-]+\.html$/i.test(page)) return report('Outside the public site.');
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return report('Privacy signal honored.');
  if (navigator.webdriver) return report('Automated browser excluded.');
  try {
    if (localStorage.getItem('mimirs-well:exclude') === 'yes') return report('Browser excluded.');
  } catch { return report('Storage unavailable.'); }

  const seen = new Set();
  function send(label, event = true) {
    if (seen.has(label)) return;
    seen.add(label);
    const url = new URL('https://' + site + '.goatcounter.com/count');
    url.searchParams.set('p', label);
    if (event) url.searchParams.set('e','1');
    if (label === 'well-visit') url.searchParams.set('t','Estimated visits across the Well');
    fetch(url, {method:'GET', mode:'no-cors', credentials:'omit', referrerPolicy:'no-referrer',
      keepalive:true, cache:'no-store', redirect:'follow'})
      .then(()=>report('Request sent. Confirm the count in GoatCounter.'))
      .catch(()=>report('Request blocked or network unavailable.'));
  }
  const actions = {
    'combine.html': {'copy':'bench-copy-brief','download':'bench-download-brief'},
    'equation-bench.html': {'guided-load':'equation-load-example','copy-equation':'equation-copy','download-equation':'equation-download'},
    'urainium-model.html': {'run':'sister-flow-play','test':'sister-flow-ticks','save':'sister-flow-save'},
    'index.html': {'load-more':'projects-show-more','load-pending':'pending-show-more'}
  };
  function project(path) {
    if (/^records\/[a-z0-9-]+\.html$/.test(path)) send('project-' + path.slice(8,-5));
  }
  function start() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', start);
    send('/mimirs-well/' + (page==='index.html'?'':page), false);
    // A shared event path lets GoatCounter deduplicate this visit across pages.
    send('well-visit');
    document.addEventListener('click', e=>{
      if (!e.isTrusted) return;
      const item=e.target.closest('button,a[href]');
      if (!item || item.disabled) return;
      const action=actions[page]?.[item.id];
      if (typeof action==='string') send(action);
      // Count only published links. Never read input, search, query or hash values.
      const href=item.getAttribute('href');
      if (href==='evidence/well-evidence.zip') send('evidence-zip-click');
      if (href) project(href);
    },true);
    if (page==='index.html') {
      const opened=()=>project(document.getElementById('record-permalink')?.getAttribute('href') || '');
      document.addEventListener('well-record-opened',opened);
      if(document.querySelector('dialog.record-dialog[open]')) opened();
    }
    if (page==='catalog.html'||page==='maturity.html') {
      document.addEventListener('input',e=>{
        if (e.isTrusted && e.target.matches('select,input[type="search"]'))
          send((page==='catalog.html'?'catalog':'maturity')+'-filter');
      });
    }
  }
  report('Waiting for a visible page.');
  document.addEventListener('visibilitychange',start);
  start();
})();
