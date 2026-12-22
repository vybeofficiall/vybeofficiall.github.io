document.addEventListener("DOMContentLoaded",()=>{
  if(typeof VYBE_MUSIC==='undefined'||typeof VYBE_ARTISTS==='undefined')return;
  const tracks=VYBE_MUSIC,artists=VYBE_ARTISTS;
  const dayKey=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;};
  const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
  const pick=(seed,offset=0)=>tracks[(hash(seed+':'+offset)%tracks.length)];
  const dateLabel=document.getElementById('dailyDate');
  if(dateLabel)dateLabel.textContent=new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
  const daily=pick(dayKey(),1);
  const title=document.getElementById('dailySongTitle'),artist=document.getElementById('dailySongArtist'),link=document.getElementById('dailySongLink'),art=document.getElementById('dailySongArt');
  if(title&&artist&&link&&art){
    title.textContent=daily.title;artist.textContent=daily.artist;link.href=`song.html?id=${encodeURIComponent(daily.id)}`;
    if(window.VYBEArtwork)VYBEArtwork.apply(art,daily.title,daily.artist);
  }
  let a=pick(dayKey(),8),b=pick(dayKey(),19),guard=0;
  while(b.id===a.id&&guard++<8)b=pick(dayKey(),guard+19);
  const setDuel=(suffix,song)=>{
    const t=document.getElementById('duelTitle'+suffix),ar=document.getElementById('duelArtist'+suffix),im=document.getElementById('duelArt'+suffix);
    if(t)t.textContent=song.title;if(ar)ar.textContent=song.artist;
    if(im&&window.VYBEArtwork)VYBEArtwork.apply(im,song.title,song.artist);
  };
  setDuel('A',a);setDuel('B',b);
  const grid=document.getElementById('weeklyDiscoveryGrid');
  if(grid){
    const now=new Date(),week=Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-Date.UTC(now.getFullYear(),0,1))/604800000);
    const chosen=[pick('week-'+week,4),pick('week-'+week,17),pick('week-'+week,29)];
    grid.replaceChildren();
    chosen.forEach((s,i)=>{
      const card=document.createElement('a');card.className='weekly-discovery-card';card.href=`song.html?id=${encodeURIComponent(s.id)}`;
      const cover=document.createElement('div');cover.className='weekly-discovery-art';cover.textContent=s.initials||'♫';
      const copy=document.createElement('div');copy.className='weekly-discovery-copy';
      const kicker=document.createElement('span');kicker.textContent=['VYBE PICK','HIDDEN GEM','ON REPEAT'][i];
      const h=document.createElement('h3');h.textContent=s.title;
      const p=document.createElement('p');p.textContent=s.artist;
      copy.append(kicker,h,p);card.append(cover,copy);grid.append(card);
      if(window.VYBEArtwork)VYBEArtwork.apply(cover,s.title,s.artist);
    });
  }
  const artistGrid=document.querySelector('.artist-mini-grid');
  if(artistGrid){
    const featured=['UZI','BLOK3','Ezhel','The Weeknd','Taylor Swift','Semicenk','Drake','Duman'];
    const chosen=featured.map(n=>artists.find(a=>a.name===n)).filter(Boolean);
    artistGrid.replaceChildren();
    chosen.forEach(a=>{
      const card=document.createElement('a');card.href=`artist.html?id=${encodeURIComponent(a.id)}`;card.className='artist-mini-card';
      const avatar=document.createElement('div');avatar.className='artist-avatar';avatar.textContent=a.initials;avatar.dataset.artistPhoto=a.name;
      const strong=document.createElement('strong');strong.textContent=a.name.toUpperCase();
      const span=document.createElement('span');span.textContent=a.genre.toUpperCase();
      card.append(avatar,strong,span);artistGrid.append(card);
      if(window.VYBEImages)VYBEImages.apply(avatar,a.name);
    });
  }
  const weeklyLabel=document.getElementById('weeklyStarText');
  if(weeklyLabel){
    const top=window.VYBE?.getTopArtist?.();
    weeklyLabel.textContent=top&&top.artist?`${top.artist.name} is leading your local demo votes over the last 7 days with ${top.votes} vote(s).`:"Your weekly spotlight is ready. Vote for songs to shape your personal VYBE experience.";
  }
});
