'use strict';
const form = document.querySelector('#filters');
const sections = [...document.querySelectorAll('details')].map(section => ({
  section, segment:document.querySelector('.bar .'+section.id),
  rows:[...section.querySelectorAll('li')].map(li => ({
    li, title:normalize(li.querySelector('a').textContent), families:li.dataset.family.split(' ')
  }))
}));
function normalize(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu,'');
}
function update() {
  const query=normalize(form.elements.q.value);
  const family=form.elements.family.value;
  let total=0, expanded=0;
  for (const {section,segment,rows} of sections) {
    let count=0;
    for (const {li,title,families} of rows) {
      li.hidden = !title.includes(query) || Boolean(family && !families.includes(family));
      if (!li.hidden) {
        count++;
        if(li.dataset.status==='expanded') expanded++;
      }
    }
    total+=count;
    section.hidden=count===0;
    section.querySelector('.amount').textContent=count;
    segment.style.flexGrow=count;
    section.open = query ? count>0 : section.id==='both';
  }
  document.querySelector('#tally').textContent=total ?
    total+(total===1?' project':' projects')+' · '+expanded+' expanded · '+(total-expanded)+' pending review' :
    'No matches. Try another project name or clear the filters.';
}
form.addEventListener('input',update);
form.addEventListener('submit',event=>event.preventDefault());
form.addEventListener('reset',event=>{
  event.preventDefault();
  form.elements.family.value='';
  form.elements.q.value='';
  update();
});
form.hidden=false;
update();
