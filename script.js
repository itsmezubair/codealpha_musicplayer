// --- Song Data ---
const songs = [
    {
        id: 1,
        title: "Lost in the City Lights",
        artist: "Oleksii Kaplunskyi",
        src: "https://cdn.pixabay.com/audio/2022/05/27/audio_18087374f9.mp3",
        cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        duration: "1:57"
    },
    {
        id: 2,
        title: "Forest Lullaby",
        artist: "Lesfm",
        src: "https://cdn.pixabay.com/audio/2022/01/21/audio_31b31317d7.mp3",
        cover: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        duration: "2:18"
    },
    {
        id: 3,
        title: "The Best Time",
        artist: "FASSounds",
        src: "https://cdn.pixabay.com/audio/2022/03/10/audio_c8c8a731ad.mp3",
        cover: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        duration: "2:13"
    },
    {
        id: 4,
        title: "Ethereal Vistas",
        artist: "Denys Kyshchuk",
        src: "https://cdn.pixabay.com/audio/2023/10/24/audio_34e0622709.mp3",
        cover: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        duration: "2:25"
    },
    {
        id: 5,
        title: "Summer Walk",
        artist: "Olexy",
        src: "https://cdn.pixabay.com/audio/2022/02/07/audio_d0c6ff1cbd.mp3",
        cover: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        duration: "1:36"
    }
];

// --- DOM Elements ---
const audio = new Audio();
const playPauseBtn = document.getElementById('play-pause-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const shuffleBtn = document.getElementById('shuffle-btn');
const repeatBtn = document.getElementById('repeat-btn');
const progressBar = document.getElementById('progress-bar');
const progressWrapper = document.getElementById('progress-wrapper');
const currentTimeEl = document.getElementById('current-time');
const totalDurationEl = document.getElementById('total-duration');
const volumeSlider = document.getElementById('volume-slider');
const muteBtn = document.getElementById('mute-btn');
const albumArt = document.getElementById('album-art');
const songTitle = document.getElementById('song-title');
const artistName = document.getElementById('artist-name');
const favBtn = document.getElementById('fav-btn');
const playlistList = document.getElementById('playlist-list');
const searchInput = document.getElementById('search-input');
const themeToggle = document.getElementById('theme-toggle');
const miniPlayer = document.getElementById('mini-player');
const miniPlayPauseBtn = document.getElementById('mini-play-pause-btn');
const miniAlbumArt = document.getElementById('mini-album-art');
const miniSongTitle = document.getElementById('mini-song-title');
const miniArtistName = document.getElementById('mini-artist-name');

// --- State Variables ---
let currentSongIndex = 0;
let isPlaying = false;
let isShuffle = false;
let repeatMode = 'none'; // none, one, all
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

// --- Initialization ---
function init() {
    loadSong(songs[currentSongIndex]);
    renderPlaylist(songs);
    applyTheme();
    updateFavoriteUI();
    
    // Set initial volume
    audio.volume = volumeSlider.value;
}

// --- Load Song ---
function loadSong(song) {
    songTitle.textContent = song.title;
    artistName.textContent = song.artist;
    albumArt.src = song.cover;
    audio.src = song.src;
    
    // Mini player update
    miniSongTitle.textContent = song.title;
    miniArtistName.textContent = song.artist;
    miniAlbumArt.src = song.cover;

    // Highlight active in playlist
    const items = document.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
        if (index === currentSongIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    updateFavoriteUI();
}

// --- Play / Pause ---
function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

function playSong() {
    isPlaying = true;
    audio.play();
    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    miniPlayPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
    albumArt.classList.add('playing');
    miniPlayer.classList.add('show');
}

function pauseSong() {
    isPlaying = false;
    audio.pause();
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    miniPlayPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
    albumArt.classList.remove('playing');
}

// --- Navigation ---
function nextSong() {
    if (isShuffle) {
        currentSongIndex = Math.floor(Math.random() * songs.length);
    } else {
        currentSongIndex++;
        if (currentSongIndex > songs.length - 1) {
            currentSongIndex = 0;
        }
    }
    loadSong(songs[currentSongIndex]);
    if (isPlaying) playSong();
}

function prevSong() {
    currentSongIndex--;
    if (currentSongIndex < 0) {
        currentSongIndex = songs.length - 1;
    }
    loadSong(songs[currentSongIndex]);
    if (isPlaying) playSong();
}

// --- Progress Bar ---
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (isNaN(duration)) return;
    
    const progressPercent = (currentTime / duration) * 100;
    progressBar.style.width = `${progressPercent}%`;

    // Time update
    currentTimeEl.textContent = formatTime(currentTime);
    totalDurationEl.textContent = formatTime(duration);
}

function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    audio.currentTime = (clickX / width) * duration;
}

function formatTime(time) {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

// --- Volume Control ---
function setVolume() {
    audio.volume = volumeSlider.value;
    if (audio.volume === 0) {
        muteBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
    } else if (audio.volume < 0.5) {
        muteBtn.innerHTML = '<i class="fas fa-volume-down"></i>';
    } else {
        muteBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
    }
}

function toggleMute() {
    if (audio.volume > 0) {
        audio.volume = 0;
        volumeSlider.value = 0;
        muteBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
    } else {
        audio.volume = 0.7;
        volumeSlider.value = 0.7;
        muteBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
    }
}

// --- Advanced Features ---
function toggleShuffle() {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active');
}

function toggleRepeat() {
    if (repeatMode === 'none') {
        repeatMode = 'all';
        repeatBtn.classList.add('active');
        repeatBtn.innerHTML = '<i class="fas fa-redo-alt"></i>';
    } else if (repeatMode === 'all') {
        repeatMode = 'one';
        repeatBtn.innerHTML = '<i class="fas fa-redo"></i> <span>1</span>';
    } else {
        repeatMode = 'none';
        repeatBtn.classList.remove('active');
        repeatBtn.innerHTML = '<i class="fas fa-redo-alt"></i>';
    }
}

function handleSongEnd() {
    if (repeatMode === 'one') {
        audio.currentTime = 0;
        playSong();
    } else if (repeatMode === 'all') {
        nextSong();
    } else {
        if (currentSongIndex === songs.length - 1 && !isShuffle) {
            pauseSong();
        } else {
            nextSong();
        }
    }
}

// --- Playlist ---
function renderPlaylist(songList) {
    playlistList.innerHTML = '';
    songList.forEach((song, index) => {
        const item = document.createElement('div');
        item.classList.add('playlist-item');
        if (index === currentSongIndex) item.classList.add('active');
        
        item.innerHTML = `
            <img src="${song.cover}" alt="${song.title}" class="item-img">
            <div class="item-info">
                <h4>${song.title}</h4>
                <p>${song.artist}</p>
            </div>
            <div class="item-duration">${song.duration}</div>
        `;
        
        item.addEventListener('click', () => {
            currentSongIndex = songs.findIndex(s => s.id === song.id);
            loadSong(songs[currentSongIndex]);
            playSong();
        });
        
        playlistList.appendChild(item);
    });
}

function searchSongs() {
    const term = searchInput.value.toLowerCase();
    const filteredSongs = songs.filter(song => 
        song.title.toLowerCase().includes(term) || 
        song.artist.toLowerCase().includes(term)
    );
    renderPlaylist(filteredSongs);
}

// --- Favorites ---
function toggleFavorite() {
    const currentSong = songs[currentSongIndex];
    const index = favorites.indexOf(currentSong.id);
    
    if (index === -1) {
        favorites.push(currentSong.id);
        favBtn.classList.add('active');
        favBtn.innerHTML = '<i class="fas fa-heart"></i>';
    } else {
        favorites.splice(index, 1);
        favBtn.classList.remove('active');
        favBtn.innerHTML = '<i class="far fa-heart"></i>';
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function updateFavoriteUI() {
    const currentSong = songs[currentSongIndex];
    if (favorites.includes(currentSong.id)) {
        favBtn.classList.add('active');
        favBtn.innerHTML = '<i class="fas fa-heart"></i>';
    } else {
        favBtn.classList.remove('active');
        favBtn.innerHTML = '<i class="far fa-heart"></i>';
    }
}

// --- Theme Toggle ---
function toggleTheme() {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    updateThemeIcon();
}

function applyTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    }
    updateThemeIcon();
}

function updateThemeIcon() {
    const isLight = document.body.classList.contains('light-theme');
    themeToggle.innerHTML = isLight ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

// --- Event Listeners ---
playPauseBtn.addEventListener('click', togglePlay);
miniPlayPauseBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);
shuffleBtn.addEventListener('click', toggleShuffle);
repeatBtn.addEventListener('click', toggleRepeat);
audio.addEventListener('timeupdate', updateProgress);
progressWrapper.addEventListener('click', setProgress);
volumeSlider.addEventListener('input', setVolume);
muteBtn.addEventListener('click', toggleMute);
favBtn.addEventListener('click', toggleFavorite);
searchInput.addEventListener('input', searchSongs);
themeToggle.addEventListener('click', toggleTheme);
audio.addEventListener('ended', handleSongEnd);

// --- Keyboard Support ---
document.addEventListener('keydown', (e) => {
    switch(e.code) {
        case 'Space':
            e.preventDefault();
            togglePlay();
            break;
        case 'ArrowRight':
            nextSong();
            break;
        case 'ArrowLeft':
            prevSong();
            break;
        case 'ArrowUp':
            e.preventDefault();
            volumeSlider.value = Math.min(1, parseFloat(volumeSlider.value) + 0.1);
            setVolume();
            break;
        case 'ArrowDown':
            e.preventDefault();
            volumeSlider.value = Math.max(0, parseFloat(volumeSlider.value) - 0.1);
            setVolume();
            break;
    }
});

// --- Initialize ---
init();