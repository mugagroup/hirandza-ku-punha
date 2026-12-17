document.addEventListener('DOMContentLoaded', () => {
  const audio = document.getElementById('audioElement');
  const playerCard = document.getElementById('musicPlayer');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const restartBtn = document.getElementById('restartBtn');
  const forwardBtn = document.getElementById('forwardBtn');
  const muteBtn = document.getElementById('muteBtn');
  const progressBar = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const progressThumb = document.getElementById('progressThumb');
  const currentTimeEl = document.getElementById('currentTime');
  const totalTimeEl = document.getElementById('totalTime');
  const statusPillText = document.querySelector('.status-pill__text');
  const downloadBtn = document.getElementById('downloadBtn');

  let isDragging = false;

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const syncPlayState = (playing) => {
    playerCard.classList.toggle('is-playing', playing);
    playPauseBtn.classList.toggle('is-playing', playing);
    playPauseBtn.setAttribute('aria-pressed', String(playing));
    playPauseBtn.setAttribute('aria-label', playing ? 'Pausar música' : 'Reproduzir música');
    statusPillText.textContent = playing ? 'Tocando agora' : 'Single 2026';
  };

  const updateProgressUI = (ratio) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    const pct = `${(clamped * 100).toFixed(2)}%`;
    progressFill.style.width = pct;
    progressThumb.style.left = pct;
    progressBar.setAttribute('aria-valuenow', String(Math.round(clamped * 100)));
  };

  const seekFromClientX = (clientX) => {
    const rect = progressBar.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    updateProgressUI(ratio);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = ratio * audio.duration;
      currentTimeEl.textContent = formatTime(audio.currentTime);
    }
  };

  audio.addEventListener('loadedmetadata', () => {
    totalTimeEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', () => {
    if (isDragging || !audio.duration) return;
    const ratio = audio.currentTime / audio.duration;
    updateProgressUI(ratio);
    currentTimeEl.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener('play', () => syncPlayState(true));
  audio.addEventListener('pause', () => syncPlayState(false));
  audio.addEventListener('ended', () => {
    syncPlayState(false);
    updateProgressUI(0);
    currentTimeEl.textContent = '0:00';
  });

  playPauseBtn.addEventListener('click', async () => {
    if (audio.paused) {
      try {
        await audio.play();
      } catch (err) {
        console.error('Playback failed:', err);
      }
    } else {
      audio.pause();
    }
  });

  restartBtn.addEventListener('click', () => {
    audio.currentTime = 0;
    updateProgressUI(0);
    currentTimeEl.textContent = '0:00';
  });

  forwardBtn.addEventListener('click', () => {
    if (!Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
  });

  muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    muteBtn.classList.toggle('is-muted', audio.muted);
    muteBtn.setAttribute('aria-pressed', String(audio.muted));
    muteBtn.setAttribute('aria-label', audio.muted ? 'Ativar áudio' : 'Silenciar áudio');
  });

  // Pointer scrubbing on progress bar
  progressBar.addEventListener('pointerdown', (e) => {
    isDragging = true;
    progressBar.setPointerCapture(e.pointerId);
    seekFromClientX(e.clientX);
  });

  progressBar.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    seekFromClientX(e.clientX);
  });

  progressBar.addEventListener('pointerup', () => {
    isDragging = false;
  });

  progressBar.addEventListener('pointercancel', () => {
    isDragging = false;
  });

  // Keyboard accessibility for progress slider
  progressBar.addEventListener('keydown', (e) => {
    if (!Number.isFinite(audio.duration)) return;
    if (e.key === 'ArrowRight') {
      audio.currentTime = Math.min(audio.duration, audio.currentTime + 3);
    } else if (e.key === 'ArrowLeft') {
      audio.currentTime = Math.max(0, audio.currentTime - 3);
    }
  });

  // Subtle download feedback
  downloadBtn.addEventListener('click', () => {
    const label = downloadBtn.querySelector('span:last-child');
    if (!label) return;
    const original = label.textContent;
    label.textContent = 'BAIXANDO MP3...';
    setTimeout(() => {
      label.textContent = original;
    }, 1800);
  });
});
