(() => {
 const form = document.querySelector('main form');
 const rows = [...document.querySelectorAll('li[data-state]')];
 const search = form.querySelector('input');
 const coverage = form.querySelector('select');
 function filter() {
   const term = search.value.trim().toLowerCase();
   let count = 0;
   for (const row of rows) {
     row.hidden = (coverage.value !== 'All' && row.dataset.state !== coverage.value) ||
       !row.querySelector('a').textContent.toLowerCase().includes(term);
     if (!row.hidden) count++;
   }
   form.querySelector('output').textContent = count + ' of ' + rows.length;
 }
 form.addEventListener('submit', e => e.preventDefault());
 form.addEventListener('input', filter);
 form.hidden = false;
 filter();
})();
