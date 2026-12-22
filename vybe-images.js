/* Artist portraits are loaded from Wikipedia's public summary API. Images remain hosted by their original source. */
(function(){
  const cache=new Map();
  const titles={
    'UZI':'UZI (rapper)','Ezhel':'Ezhel','Sefo':'Sefo (rapper)','Murda':'Murda (rapper)','Lvbel C5':'Lvbel C5','Motive':'Motive (rapper)','Ati242':'Ati242',
    'Drake':'Drake (musician)','The Weeknd':'The Weeknd','Travis Scott':'Travis Scott','Kendrick Lamar':'Kendrick Lamar','Dua Lipa':'Dua Lipa','Billie Eilish':'Billie Eilish',
    'Tarkan':'Tarkan (singer)','Mabel Matiz':'Mabel Matiz','Sezen Aksu':'Sezen Aksu','Edis':'Edis (singer)','Simge':'Simge (singer)',
    'Ceza':'Ceza (rapper)','Sagopa Kajmer':'Sagopa Kajmer','Güneş':'Güneş (singer)','Çakal':'Çakal (rapper)','Reckol':'Reckol','Mert Demir':'Mert Demir (singer)','BLOK3':'Blok3','Semicenk':'Semicenk','Zeynep Bastık':'Zeynep Bastık','Melike Şahin':'Melike Şahin','Gazapizm':'Gazapizm','Şehinşah':'Şehinşah','Ben Fero':'Ben Fero','Khontkar':'Khontkar','Hadise':'Hadise','Emir Can İğrek':'Emir Can İğrek','Duman':'Duman (band)','Eminem':'Eminem','Rihanna':'Rihanna','Taylor Swift':'Taylor Swift','Bruno Mars':'Bruno Mars','SZA':'SZA','Post Malone':'Post Malone','A$AP Rocky':'A$AP Rocky'
  };
  async function get(name){
    if(cache.has(name))return cache.get(name);
    const title=titles[name]||name;
    const task=(async()=>{for(const lang of ['en','tr']){try{const r=await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,{headers:{accept:'application/json'}});if(!r.ok)continue;const d=await r.json();const image=d.thumbnail?.source||d.originalimage?.source;if(image)return image;}catch{}}return null;})();
    cache.set(name,task);return task;
  }
  async function apply(el,name){
    const url=await get(name);if(!url||!el.isConnected)return;
    el.style.backgroundImage=`linear-gradient(180deg,transparent,#06130c88),url("${url}")`;
    el.classList.add('has-artist-photo');
    const initials=el.querySelector('.artist-photo-initials');if(initials)initials.hidden=true;
    el.dataset.imageSource='Wikipedia';
  }
  window.VYBEImages={get,apply,titles};
})();
