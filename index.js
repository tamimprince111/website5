const audio = document.getElementById("audio");
const songGrid = document.getElementById("songGrid");
const favoriteGrid = document.getElementById("favoriteGrid");

const playBtn = document.getElementById("play");
const search = document.getElementById("search");
const progress = document.getElementById("progress");

let songs = [];
let favorites = [];
let currentIndex = -1;

const emojis = ["🎸", "🎹", "🎧", "🎤", "🎵", "🎷"];

function renderSongs() {
  const query = search.value.toLowerCase();

  const filtered = songs
    .map((song, index) => ({...song, index}))
    .filter(song =>
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query)
    );

  document.getElementById("songCount").textContent =
    `${filtered.length} Songs`;

  songGrid.innerHTML = filtered.length
    ? filtered.map(song => `
      <div class="song-card">
        <div class="cover" onclick="playSong(${song.index})">
          ${song.emoji}
        </div>
        <h3>${escapeHTML(song.title)}</h3>
        <p>${escapeHTML(song.artist)}</p>
        <div class="song-actions">
          <button onclick="playSong(${song.index})">▶ Play</button>
          <button class="heart"
            onclick="toggleFavorite(${song.index})">
            ${favorites.includes(song.id) ? "♥" : "♡"}
          </button>
        </div>
      </div>
    `).join("")
    : "<p>No songs found. Upload some music!</p>";

  renderFavorites();
}

function renderFavorites() {
  const favSongs = songs.filter(song =>
    favorites.includes(song.id)
  );

  favoriteGrid.innerHTML = favSongs.length
    ? favSongs.map(song => {
      const index = songs.indexOf(song);
      return `
        <div class="song-card">
          <div class="cover" onclick="playSong(${index})">
            ${song.emoji}
          </div>
          <h3>${escapeHTML(song.title)}</h3>
          <p>${escapeHTML(song.artist)}</p>
          <div class="song-actions">
            <button onclick="playSong(${index})">▶ Play</button>
            <button class="heart"
              onclick="toggleFavorite(${index})">♥</button>
          </div>
        </div>`;
    }).join("")
    : "<p>No favorite songs yet.</p>";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function playSong(index) {
  if (!songs[index]) return;

  currentIndex = index;
  const song = songs[index];

  audio.src = song.url;
  audio.play().then(() => {
    playBtn.textContent = "Ⅱ";
  }).catch(() => {
    playBtn.textContent = "▶";
  });

  document.getElementById("currentTitle").textContent =
    song.title;
  document.getElementById("currentArtist").textContent =
    song.artist;
  document.getElementById("miniCover").textContent =
    song.emoji;

  updateHeart();
}

function updateHeart() {
  const song = songs[currentIndex];
  document.getElementById("playerHeart").textContent =
    song && favorites.includes(song.id) ? "♥" : "♡";
}

playBtn.addEventListener("click", () => {
  if (currentIndex === -1) {
    if (songs.length) playSong(0);
    return;
  }

  if (audio.paused) {
    audio.play();
    playBtn.textContent = "Ⅱ";
  } else {
    audio.pause();
    playBtn.textContent = "▶";
  }
});

document.getElementById("next").onclick = () => {
  if (songs.length) {
    playSong((currentIndex + 1) % songs.length);
  }
};

document.getElementById("prev").onclick = () => {
  if (songs.length) {
    playSong((currentIndex - 1 + songs.length) % songs.length);
  }
};

audio.addEventListener("ended", () => {
  if (songs.length) {
    playSong((currentIndex + 1) % songs.length);
  }
});

audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;

  progress.value =
    (audio.currentTime / audio.duration) * 100;

  document.getElementById("currentTime").textContent =
    formatTime(audio.currentTime);

  document.getElementById("duration").textContent =
    formatTime(audio.duration);
});

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${min}:${String(sec).padStart(2, "0")}`;
}

progress.addEventListener("input", () => {
  if (audio.duration) {
    audio.currentTime =
      (progress.value / 100) * audio.duration;
  }
});

document.getElementById("volume").addEventListener(
  "input", e => {
    audio.volume = Number(e.target.value);
  }
);

function toggleFavorite(index) {
  const id = songs[index].id;

  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
  } else {
    favorites.push(id);
  }

  renderSongs();
  updateHeart();
}

document.getElementById("playerHeart").onclick = () => {
  if (currentIndex !== -1) {
    toggleFavorite(currentIndex);
  }
};

search.addEventListener("input", renderSongs);


document.getElementById("fileInput").addEventListener(
  "change", event => {
    const files = Array.from(event.target.files);

    files.forEach(file => {
      if (!file.type.startsWith("audio/")) return;

      songs.push({
        id: crypto.randomUUID(),
        title: file.name.replace(/\.[^/.]+$/, ""),
        artist: "My Music",
        emoji: emojis[songs.length % emojis.length],
        url: URL.createObjectURL(file)
      });
    });

    renderSongs();
    event.target.value = "";
  }
);