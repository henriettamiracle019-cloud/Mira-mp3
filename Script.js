const audioPlayer = document.getElementById("audioPlayer");
const fileInput = document.getElementById("fileInput");
const trackList = document.getElementById("trackList");
const emptyLibrary = document.getElementById("emptyLibrary");

const trackTitle = document.getElementById("trackTitle");
const trackArtist = document.getElementById("trackArtist");
const playButton = document.getElementById("playButton");
const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");

const progressBar = document.getElementById("progressBar");
const currentTimeElement = document.getElementById("currentTime");
const durationElement = document.getElementById("duration");
const volumeBar = document.getElementById("volumeBar");

const shuffleButton = document.getElementById("shuffleButton");
const repeatButton = document.getElementById("repeatButton");
const spotifyButton = document.getElementById("spotifyButton");
const connectionStatus = document.getElementById("connectionStatus");
const record = document.querySelector(".record");

let tracks = [];
let currentTrackIndex = -1;
let isShuffleEnabled = false;
let isRepeatEnabled = false;

audioPlayer.volume = Number(volumeBar.value);

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getTrackName(fileName) {
  return fileName.replace(/\.[^/.]+$/, "");
}

function createTrackObject(file) {
  return {
    file,
    title: getTrackName(file.name),
    artist: "Local file",
    url: URL.createObjectURL(file)
  };
}

function setDefaultTrack() {
  trackTitle.textContent = "Calm Down";
  trackArtist.textContent = "Rema";
}

function loadTrack(index, shouldPlay = false) {
  if (!tracks.length || !tracks[index]) {
    setDefaultTrack();
    return;
  }

  currentTrackIndex = index;
  const track = tracks[index];

  audioPlayer.src = track.url;
  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;

  progressBar.value = 0;
  currentTimeElement.textContent = "0:00";
  durationElement.textContent = "0:00";

  renderTrackList();

  if (shouldPlay) {
    playCurrentTrack();
  }
}

async function playCurrentTrack() {
  if (!audioPlayer.src) {
    connectionStatus.textContent = "Add a music file first";
    return;
  }

  try {
    await audioPlayer.play();
    updatePlayButton(true);
    connectionStatus.textContent = "Playing";
  } catch (error) {
    console.error("Playback could not start:", error);
    connectionStatus.textContent = "Playback blocked";
  }
}

function pauseCurrentTrack() {
  audioPlayer.pause();
  updatePlayButton(false);
  connectionStatus.textContent = "Paused";
}

function updatePlayButton(isPlaying) {
  playButton.innerHTML = isPlaying ? "&#10074;&#10074;" : "&#9654;";
  playButton.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
  playButton.setAttribute("title", isPlaying ? "Pause" : "Play");
  record.classList.toggle("is-playing", isPlaying);
}

function playNextTrack() {
  if (!tracks.length) {
    return;
  }

  let nextIndex;

  if (isShuffleEnabled && tracks.length > 1) {
    do {
      nextIndex = Math.floor(Math.random() * tracks.length);
    } while (nextIndex === currentTrackIndex);
  } else {
    nextIndex = (currentTrackIndex + 1) % tracks.length;
  }

  loadTrack(nextIndex, true);
}

function playPreviousTrack() {
  if (!tracks.length) {
    return;
  }

  if (audioPlayer.currentTime > 3) {
    audioPlayer.currentTime = 0;
    return;
  }

  const previousIndex =
    (currentTrackIndex - 1 + tracks.length) % tracks.length;

  loadTrack(previousIndex, true);
}

function renderTrackList() {
  trackList.innerHTML = "";
  emptyLibrary.hidden = tracks.length > 0;

  tracks.forEach((track, index) => {
    const item = document.createElement("div");
    item.className = "track-item";

    if (index === currentTrackIndex) {
      item.classList.add("active");
    }

    const number = document.createElement("span");
    number.className = "track-number";
    number.textContent = String(index + 1);

    const details = document.createElement("div");
    details.className = "track-details";

    const title = document.createElement("strong");
    title.textContent = track.title;

    const artist = document.createElement("span");
    artist.textContent = track.artist;

    details.append(title, artist);

    const playTrackButton = document.createElement("button");
    playTrackButton.className = "track-play";
    playTrackButton.type = "button";
    playTrackButton.innerHTML = "&#9654;";
    playTrackButton.setAttribute("aria-label", `Play ${track.title}`);
    playTrackButton.addEventListener("click", () => {
      if (currentTrackIndex === index && !audioPlayer.paused) {
        pauseCurrentTrack();
      } else {
        loadTrack(index, true);
      }
    });

    item.append(number, details, playTrackButton);

    item.addEventListener("dblclick", () => {
      loadTrack(index, true);
    });

    trackList.appendChild(item);
  });
}

fileInput.addEventListener("change", (event) => {
  const selectedFiles = Array.from(event.target.files).filter((file) =>
    file.type.startsWith("audio/") ||
    /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(file.name)
  );

  if (!selectedFiles.length) {
    connectionStatus.textContent = "No audio files selected";
    return;
  }

  const newTracks = selectedFiles.map(createTrackObject);
  tracks = [...tracks, ...newTracks];

  renderTrackList();

  if (currentTrackIndex === -1) {
    loadTrack(0, false);
  }

  connectionStatus.textContent = `${tracks.length} file${
    tracks.length === 1 ? "" : "s"
  } ready`;

  fileInput.value = "";
});

playButton.addEventListener("click", () => {
  if (audioPlayer.paused) {
    playCurrentTrack();
  } else {
    pauseCurrentTrack();
  }
});

previousButton.addEventListener("click", playPreviousTrack);
nextButton.addEventListener("click", playNextTrack);

shuffleButton.addEventListener("click", () => {
  isShuffleEnabled = !isShuffleEnabled;
  shuffleButton.classList.toggle("active", isShuffleEnabled);
  shuffleButton.setAttribute(
    "aria-pressed",
    String(isShuffleEnabled)
  );
});

repeatButton.addEventListener("click", () => {
  isRepeatEnabled = !isRepeatEnabled;
  repeatButton.classList.toggle("active", isRepeatEnabled);
  repeatButton.setAttribute(
    "aria-pressed",
    String(isRepeatEnabled)
  );
});

volumeBar.addEventListener("input", () => {
  audioPlayer.volume = Number(volumeBar.value);
});

progressBar.addEventListener("input", () => {
  if (!Number.isFinite(audioPlayer.duration)) {
    return;
  }

  audioPlayer.currentTime =
    (Number(progressBar.value) / 100) * audioPlayer.duration;
});

audioPlayer.addEventListener("loadedmetadata", () => {
  durationElement.textContent = formatTime(audioPlayer.duration);
});

audioPlayer.addEventListener("timeupdate", () => {
  if (Number.isFinite(audioPlayer.duration) && audioPlayer.duration > 0) {
    progressBar.value =
      (audioPlayer.currentTime / audioPlayer.duration) * 100;
  }

  currentTimeElement.textContent = formatTime(audioPlayer.currentTime);
});

audioPlayer.addEventListener("play", () => {
  updatePlayButton(true);
  connectionStatus.textContent = "Playing";
  renderTrackList();
});

audioPlayer.addEventListener("pause", () => {
  updatePlayButton(false);

  if (audioPlayer.currentTime < audioPlayer.duration) {
    connectionStatus.textContent = "Paused";
  }

  renderTrackList();
});

audioPlayer.addEventListener("ended", () => {
  if (isRepeatEnabled) {
    audioPlayer.currentTime = 0;
    playCurrentTrack();
  } else {
    playNextTrack();
  }
});

spotifyButton.addEventListener("click", () => {
  window.open("https://open.spotify.com/", "_blank", "noopener,noreferrer");
  connectionStatus.textContent = "Spotify opened";
});

setDefaultTrack();
renderTrackList();
