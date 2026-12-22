/* VYBE artwork helper. Cover images are loaded from Apple's public iTunes Search API; VYBE does not rehost them. */
(function(){
  const cache=new Map(), storagePrefix='vybe_artwork_v1:';
  const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/gi,'').toLowerCase();
  async function lookup(title,artist){
    const key=norm(title)+'|'+norm(artist);
    if(cache.has(key))return cache.get(key);
    try{
      const saved=JSON.parse(localStorage.getItem(storagePrefix+key)||'null');
      if(saved&&saved.expires>Date.now()){cache.set(key,Promise.resolve(saved.url||null));return saved.url||null;}
    }catch{}
    const task=(async()=>{
      try{
        const url='https://itunes.apple.com/search?media=music&entity=song&limit=25&term='+encodeURIComponent(title+' '+artist);
        const r=await fetch(url);if(!r.ok)return null;
        const data=await r.json();const rows=data.results||[];
        const t=norm(title),a=norm((artist||'').split(/\s+(?:feat\.?|ft\.?|&|with)\s+/i)[0]);
        const hit=rows.find(x=>norm(x.trackName)===t&&norm(x.artistName).includes(a));
        const artwork=hit?(hit.artworkUrl600||hit.artworkUrl100||'').replace('100x100bb','600x600bb').replace('100x100','600x600'):null;
        try{localStorage.setItem(storagePrefix+key,JSON.stringify({url:artwork,expires:Date.now()+7*86400000}));}catch{}
        return artwork;
      }catch{return null;}
    })();
    cache.set(key,task);return task;
  }
  async function load(el,title,artist){
    const url=await lookup(title,artist);
    if(!el.isConnected)return;
    if(url){el.style.backgroundImage=`linear-gradient(180deg,rgba(0,0,0,.02),rgba(0,0,0,.32)),url("${url}")`;el.classList.add('has-cover-art');el.dataset.vybeArtwork='done';}
    else el.dataset.vybeArtwork='missing';
  }
  const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      observer.unobserve(entry.target);
      const el=entry.target;
      load(el,el.dataset.vybeTitle,el.dataset.vybeArtist);
    });
  },{rootMargin:'220px 0px',threshold:.01}):null;
  function apply(el,title,artist){
    if(!el||el.dataset.vybeArtwork)return;
    el.dataset.vybeArtwork='queued';el.dataset.vybeTitle=title;el.dataset.vybeArtist=artist;
    if(observer)observer.observe(el);else load(el,title,artist);
  }
  window.VYBEArtwork={lookup,apply};
})();
