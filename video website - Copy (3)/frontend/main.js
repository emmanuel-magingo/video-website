const mainVideo = document.getElementById('mainVideo');
const titleEl = document.getElementById('title');
const descEl = document.getElementById('desc');
const likeBtn = document.getElementById('likeBtn');
const likeCount = document.getElementById('likeCount');
const subscribeBtn = document.getElementById('subscribeBtn');
const sidebar = document.querySelector('.sidebar');
const searchInput = document.getElementById('searchInput');
const themeBtn = document.getElementById('themeBtn');

const playBtn = document.getElementById('playBtn');
const pauseBtn = document.getElementById('pauseBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const volumeSlider = document.getElementById('volumeSlider');
const progressBar = document.getElementById('progressBar');

let currentVideo = null;
let count = 0;
let subscribed = false;
let videosList = [];

// Fetch videos kutoka backend
fetch('http://localhost:3000/videos')
  .then(res => res.json())
  .then(videos => {
    videosList = videos;
    loadVideo(videos[0]); // load first video

    // Sidebar thumbnails
    videos.forEach(video => {
      const card = document.createElement('div');
      card.classList.add('card');
      card.innerHTML = `<img src="${video.thumb}"><p>${video.title}</p>`;
      card.addEventListener('click', () => loadVideo(video, card));
      sidebar.appendChild(card);
    });

    // Highlight first thumbnail
    sidebar.querySelector('.card').classList.add('active');
  });

// Function load video
function loadVideo(video, thumbCard = null) {
  currentVideo = video;
  mainVideo.src = video.src;
  mainVideo.play();
  titleEl.innerText = video.title;
  descEl.innerText = video.description;
  likeCount.innerText = video.likes + " Likes";
  count = video.likes;

  // Like button updates backend
  likeBtn.onclick = () => {
    fetch(`http://localhost:3000/videos/${video.id}/like`, { method: 'POST' })
      .then(res => res.json())
      .then(updated => {
        likeCount.innerText = updated.likes + " Likes";
        count = updated.likes;
      });
  }

  // Highlight active thumbnail
  if(thumbCard){
    document.querySelectorAll('.sidebar .card').forEach(c => c.classList.remove('active'));
    thumbCard.classList.add('active');
  }
}

// Subscribe button
subscribeBtn.addEventListener('click', () => {
  subscribed = !subscribed;
  subscribeBtn.innerText = subscribed ? "Subscribed ✔️" : "Subscribe 🔴";
});

// Video controls
playBtn.addEventListener('click', () => mainVideo.play());
pauseBtn.addEventListener('click', () => mainVideo.pause());
fullscreenBtn.addEventListener('click', () => mainVideo.requestFullscreen());
volumeSlider.addEventListener('input', () => mainVideo.volume = volumeSlider.value);

// Progress bar
mainVideo.addEventListener('timeupdate', () => {
  progressBar.value = (mainVideo.currentTime / mainVideo.duration) * 100;
});
progressBar.addEventListener('input', () => {
  mainVideo.currentTime = (progressBar.value / 100) * mainVideo.duration;
});

// Dark mode toggle
let darkMode = false;
themeBtn.addEventListener('click', () => {
  darkMode = !darkMode;
  document.body.classList.toggle('dark-mode');
  themeBtn.innerText = darkMode ? "☀️ Light Mode" : "🌙 Dark Mode";
});

// Search sidebar videos
searchInput.addEventListener('keyup', () => {
  const filter = searchInput.value.toLowerCase();
  document.querySelectorAll('.sidebar .card').forEach((card, idx) => {
    const text = videosList[idx].title.toLowerCase();
    card.style.display = text.includes(filter) ? '' : 'none';
  });
});