(() => {
  const button=document.getElementById('usage-toggle');
  const status=document.getElementById('usage-status');
  const key='mimirs-well:exclude';
  function show(){
    const off=localStorage.getItem(key)==='yes';
    button.textContent=off?'Allow statistics again':'Exclude this browser';
    status.textContent=off?'This browser is excluded.':'This browser allows statistics unless privacy controls block them.';
    button.hidden=false;
  }
  function unavailable(){
    button.hidden=true;
    status.textContent='Storage is unavailable. The Well skips statistics when it cannot read this preference.';
  }
  button.addEventListener('click',()=>{
    try {
      if(localStorage.getItem(key)==='yes') localStorage.removeItem(key);
      else localStorage.setItem(key,'yes');
      show();
    } catch { unavailable(); }
  });
  if(navigator.globalPrivacyControl || navigator.doNotTrack==='1') status.textContent='Your browser privacy signal excludes this browser.';
  else try {show();} catch {unavailable();}
})();
