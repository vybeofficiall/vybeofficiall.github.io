document.addEventListener('DOMContentLoaded', () => {
  const $ = id => document.getElementById(id);
  const keys = ['A', 'B'];
  const setup = $('battleSetup');
  const game = $('battleGame');
  const finish = $('battleFinish');
  const roundButtons = [...document.querySelectorAll('[data-rounds]')];
  const genreButtons = [...document.querySelectorAll('[data-genre]')];
  const artistById = new Map((typeof VYBE_ARTISTS !== 'undefined' ? VYBE_ARTISTS : []).map(a => [a.id, a]));
  const state = { rounds: 10, genre: 'all', round: 0, pair: [], used: new Set(), picks: [], locked: false, pool: [] };
  const genreNames = { all: 'TÜM TÜRLER', 'turkish-rap': 'TÜRKÇE RAP', turkish: 'TÜRKÇE MÜZİK', global: 'GLOBAL', rap: 'RAP' };

  function getPool(genre) {
    const songs = typeof VYBE_MUSIC !== 'undefined' && Array.isArray(VYBE_MUSIC) ? VYBE_MUSIC : [];
    if (genre === 'all') return songs.slice();
    if (genre === 'turkish-rap') return songs.filter(s => s.category === 'rap' && artistById.get(s.artistId)?.country === 'Türkiye');
    if (genre === 'turkish') return songs.filter(s => s.category === 'turkish');
    if (genre === 'global') return songs.filter(s => s.category === 'global');
    if (genre === 'rap') return songs.filter(s => s.category === 'rap');
    return songs.slice();
  }

  function updateSetup() {
    const pool = getPool(state.genre);
    $('battleSetupSummary').textContent = `${state.rounds} ROUND · ${genreNames[state.genre]}`;
    $('battlePoolNote').textContent = `${pool.length} şarkı bu seçime uygun. ${pool.length >= state.rounds * 2 ? 'Şarkılar mümkün olduğunca tekrar etmeden eşleşecek.' : 'Kütüphanedeki şarkı sayısına göre bazıları tekrar karşılaşabilir.'}`;
    $('battleSetupHint').textContent = `Her round'da iki farklı şarkı karşılaşacak · Toplam ${state.rounds} seçim.`;
    $('startBattle').disabled = pool.length < 2;
  }

  roundButtons.forEach(button => button.addEventListener('click', () => {
    state.rounds = Number(button.dataset.rounds);
    roundButtons.forEach(b => b.classList.toggle('is-selected', b === button));
    updateSetup();
  }));
  genreButtons.forEach(button => button.addEventListener('click', () => {
    state.genre = button.dataset.genre;
    genreButtons.forEach(b => b.classList.toggle('is-selected', b === button));
    updateSetup();
  }));

  function shuffled(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function nextPair() {
    const unused = state.pool.filter(s => !state.used.has(s.id));
    if (state.pool.length < 2) return null;
    let pair;
    if (unused.length >= 2) {
      pair = shuffled(unused).slice(0, 2);
    } else if (unused.length === 1) {
      const opponentPool = state.pool.filter(s => s.id !== unused[0].id);
      pair = [unused[0], shuffled(opponentPool)[0]];
    } else {
      pair = shuffled(state.pool).slice(0, 2);
    }
    pair.forEach(s => state.used.add(s.id));
    return pair;
  }

  function renderPair() {
    state.pair = nextPair();
    if (!state.pair) return finishTournament();
    state.round += 1;
    state.locked = false;
    $('battleResult').hidden = true;
    $('battleRound').textContent = `ROUND ${String(state.round).padStart(2, '0')} / ${String(state.rounds).padStart(2, '0')}`;
    const percent = Math.round(((state.round - 1) / state.rounds) * 100);
    $('battleProgressLabel').textContent = `ROUND ${String(state.round).padStart(2, '0')} / ${state.rounds}`;
    $('battleProgressPercent').textContent = `${percent}% COMPLETED`;
    $('battleProgressBar').style.width = `${percent}%`;
    keys.forEach((key, index) => {
      const song = state.pair[index];
      $('battleTitle' + key).textContent = song.title;
      $('battleArtist' + key).textContent = song.artist;
      $('battleTag' + key).textContent = (song.genre || song.category || 'MUSIC').toUpperCase();
      $('battleInitial' + key).textContent = song.initials || song.artist.slice(0, 3).toUpperCase();
      $('battleArt' + key).style.background = `linear-gradient(145deg,hsl(${(song.title.length * 43) % 360} 55% 12%),#0c9c63)`;if(window.VYBEArtwork)VYBEArtwork.apply($('battleArt' + key),song.title,song.artist);
      $('vote' + key).disabled = false;
      $('preview' + key).disabled = false;
      $('preview' + key).textContent = '▶ PREVIEW 10S';
    });
  }

  function startTournament() {
    state.pool = getPool(state.genre);
    if (state.pool.length < 2) return;
    state.round = 0;
    state.used.clear();
    state.picks = [];
    setup.hidden = true;
    finish.hidden = true;
    game.hidden = false;
    $('battleRound').textContent = 'TOURNAMENT IN PROGRESS';
    renderPair();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function choose(key) {
    if (state.locked) return;
    state.locked = true;
    const winner = state.pair[key === 'A' ? 0 : 1];
    state.picks.push(winner);
    try {
      const saved = JSON.parse(localStorage.getItem('vybe_battle_tournaments_v1') || '[]');
      saved.push({ songId: winner.id, title: winner.title, artist: winner.artist, genre: state.genre, date: new Date().toISOString() });
      localStorage.setItem('vybe_battle_tournaments_v1', JSON.stringify(saved.slice(-500)));
    } catch (error) { /* Storage may be unavailable; the current tournament still works. */ }
    if (window.VYBEPreview) window.VYBEPreview.stop();
    $('battleWinner').textContent = `YOU PICKED ${winner.title.toUpperCase()}`;
    $('battleMessage').textContent = `${winner.artist} seçimin kaydedildi. ${state.round < state.rounds ? 'Sıradaki eşleşmeye hazırsan devam et.' : 'Turnuvanın son roundunu tamamladın!'}`;
    $('nextBattle').textContent = state.round < state.rounds ? 'NEXT ROUND →' : 'SEE RESULTS →';
    $('battleResult').hidden = false;
    keys.forEach(k => $('vote' + k).disabled = true);
  }

  function finishTournament() {
    game.hidden = true;
    finish.hidden = false;
    $('battleRound').textContent = 'TOURNAMENT COMPLETED';
    $('battleProgressBar').style.width = '100%';
    $('finishRounds').textContent = String(state.picks.length);
    $('finishGenre').textContent = genreNames[state.genre];
    const counts = new Map();
    state.picks.forEach(song => counts.set(song.artist, (counts.get(song.artist) || 0) + 1));
    const topArtist = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    $('finishTopArtist').textContent = topArtist ? topArtist[0] : '—';
    $('battleFinishText').textContent = `${state.picks.length} round tamamladın. En çok seçtiğin sanatçı: ${topArtist ? topArtist[0] : '—'}. Yeni bir turnuva oluşturabilirsin.`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('startBattle').addEventListener('click', startTournament);
  $('voteA').addEventListener('click', () => choose('A'));
  $('voteB').addEventListener('click', () => choose('B'));
  $('nextBattle').addEventListener('click', () => state.round < state.rounds ? renderPair() : finishTournament());
  $('restartBattle').addEventListener('click', () => {
    finish.hidden = true;
    setup.hidden = false;
    $('battleRound').textContent = 'TOURNAMENT SETUP';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  keys.forEach(key => {
    $('preview' + key).addEventListener('click', () => {
      const song = state.pair[key === 'A' ? 0 : 1];
      if (song && window.VYBEPreview) window.VYBEPreview.play(song.title, song.artist, $('preview' + key));
    });
    $('battleCard' + key).addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !game.hidden && !state.locked) {
        const song = state.pair[key === 'A' ? 0 : 1];
        if (song && window.VYBEPreview) window.VYBEPreview.play(song.title, song.artist);
      }
    });
    $('battleCard' + key).addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && window.VYBEPreview) window.VYBEPreview.stop();
    });
  });

  updateSetup();
});
