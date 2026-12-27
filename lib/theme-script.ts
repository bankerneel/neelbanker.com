/**
 * Runs before first paint so the page never flashes the wrong theme. Light for everyone who hasn't chosen, whatever
 * their system setting. A stored choice wins. Both root layouts use it; the static homepage has its own copy inline.
 */
export const themeScript = `(function(){var r=document.documentElement,t=null;r.classList.add('js');try{t=localStorage.getItem('nb-theme')}catch(e){}r.dataset.theme=t==='dark'?'dark':'light'})()`
