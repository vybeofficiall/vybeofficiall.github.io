/* VYBE ID core. Local profile mode remains available; cloud auth is provided separately. */
(function(){
 "use strict";
 const KEY="vybe_id_v1",VOTE_KEY="vybe_votes_v1",FAV_KEY="vybe_favorites_v1",PROFILE_KEY="vybe_profile_v1";
 const now=()=>Date.now();
 const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d;}catch{return d;}};
 const profile=read(PROFILE_KEY,{name:"VYBE Listener",createdAt:now()});
 let stats=read(KEY,{activeSeconds:0,xp:0,lastDay:"",dailySeconds:0});
 let votes=read(VOTE_KEY,{}),favorites=read(FAV_KEY,[]);
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(stats));localStorage.setItem(VOTE_KEY,JSON.stringify(votes));localStorage.setItem(FAV_KEY,JSON.stringify(favorites));localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));}catch(e){console.warn("VYBE local save unavailable",e);}};
 const levels=[{name:"NEW WAVE",min:0},{name:"RHYTHM SEEKER",min:60},{name:"VIBE EXPLORER",min:180},{name:"SOUND ENTHUSIAST",min:360},{name:"CHART INSIDER",min:600},{name:"VYBE ICON",min:1000},{name:"LEGENDARY SOUND",min:1600}];
 function getLevel(xp){let current=levels[0],next=null;for(const item of levels){if(xp>=item.min)current=item;else{next=item;break;}}return{current,next};}
 function getTimeText(sec){sec=Math.max(0,Math.floor(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?`${h} sa ${m} dk ${s} sn`:m?`${m} dk ${s} sn`:`${s} sn`;}
 function getVoteCount(id){const v=votes[id];return typeof v==="object"&&v?Number(v.count||0):Number(v||0);}
 function hasVoted(id){return !!votes[id];}
 function vote(id){if(hasVoted(id))return false;votes[id]={count:1,votedAt:now()};stats.xp+=5;save();return true;}
 function toggleFavorite(id){const i=favorites.indexOf(id);if(i>=0)favorites.splice(i,1);else favorites.push(id);save();return i<0;}
 function isFavorite(id){return favorites.includes(id);}
 function getTopArtist(){if(!window.VYBE_MUSIC||!window.VYBE_ARTISTS)return null;const totals={};VYBE_MUSIC.forEach(s=>{const v=votes[s.id];const recent=typeof v==="object"&&v&&v.votedAt&&now()-v.votedAt<=7*86400000?Number(v.count||0):0;totals[s.artistId]=(totals[s.artistId]||0)+recent;});const best=Object.entries(totals).sort((a,b)=>b[1]-a[1])[0];if(!best||best[1]===0)return null;return{artist:VYBE_ARTISTS.find(a=>a.id===best[0]),votes:best[1]};}
 function emit(){document.dispatchEvent(new CustomEvent("vybe:progress"));}
 // Only the visible tab accrues time. The delta is capped to avoid counting sleep/wake gaps.
 let last=now(),lastEmit=0,lastCloudPing=0,cloudBusy=false;
 function tick(){const t=now(),delta=Math.max(0,Math.min(2,(t-last)/1000));last=t;if(!document.hidden){stats.activeSeconds+=delta;stats.xp+=delta/60;const day=new Date().toISOString().slice(0,10);if(stats.lastDay!==day){stats.lastDay=day;stats.dailySeconds=0;}stats.dailySeconds+=delta;if(t-lastEmit>=950){lastEmit=t;save();emit();}if(t-lastCloudPing>=5000&&!cloudBusy&&window.VYBECloud?.configured){lastCloudPing=t;cloudBusy=true;VYBECloud.recordActivity().then(remote=>{if(Number.isFinite(remote)&&remote>0){stats.activeSeconds=remote;save();emit();}}).catch(()=>{}).finally(()=>{cloudBusy=false;});}}}
 document.addEventListener("visibilitychange",()=>{last=now();if(document.hidden&&window.VYBECloud?.configured&&!cloudBusy){cloudBusy=true;VYBECloud.recordActivity().then(remote=>{if(Number.isFinite(remote)&&remote>0){stats.activeSeconds=remote;save();emit();}}).catch(()=>{}).finally(()=>{cloudBusy=false;});}else if(!document.hidden)emit();});window.addEventListener("focus",()=>{last=now();});window.addEventListener("blur",()=>{last=now();save();});window.addEventListener("pagehide",()=>{tick();save();});
 setInterval(tick,250);
 window.VYBE={get profile(){return profile;},get stats(){return stats;},get favorites(){return favorites.slice();},get votes(){return{...votes};},levels,getLevel,getTimeText,getVoteCount,hasVoted,vote,toggleFavorite,isFavorite,getTopArtist,save};
 document.addEventListener("DOMContentLoaded",()=>{document.querySelectorAll("[data-vybe-profile-link]").forEach(a=>a.href="profile.html");document.querySelectorAll("[data-vybe-favorites-link]").forEach(a=>a.href="favorites.html");});
})();
