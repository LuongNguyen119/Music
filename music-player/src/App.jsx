import { useState, useRef, useEffect, useCallback } from "react";
import "./App.css";

const RAW = [
  {
    title: "Lao Tâm Khổ Tứ Remix",
    artist: "Thanh Hưng x Lương Nguyên",
    file: "Music/LuongNguyen/Lao Tâm Khổ Tứ Trop.mp3",
  },
  {
    title: "Vui Lắm Nhà Remix",
    artist: "Hương Ly x Jombie x Lương Nguyễn",
    file: "Music/LuongNguyen/Vui Lam Nha new.mp3",
  },
  {
    title: "Một Lần Toan Tính Remix",
    artist: "Lan Anh x Lương Nguyễn",
    file: "Music/LuongNguyen/Một Lần Toan Tính.mp3",
  },
  {
    title: "Sau Này Em Cưới Ai Rồi Remix",
    artist: "Kiều Chi x Lương Nguyễn",
    file: "Music/LuongNguyen/Sau Này Em Cưới Ai Rồi.mp3",
  },
  {
    title: "Bên Ấy Em Có Ai Rồi Remix",
    artist: "TVk x Lê Gia Quân x ACV",
    file: "Music/Music_1/Bên Ấy Em Có Ai Rồi Remix  - TVk x Lê Gia Quân x ACV .mp3",
  },
  {
    title: "Chấp Niệm Trong Em Remix",
    artist: "Ngân Ngân x OXI x H2O",
    file: "Music/Music_1/Chấp Niệm Trong Em Remix - Ngân Ngân x OXI x H2O.mp3",
  },
  {
    title: "Yên Phận Đi Nhé Remix",
    artist: "Khánh Cường",
    file: "Music/Music_1/Yên Phận Đi Nhé Remix  Khánh Cường.mp3",
  },
];

const playlist = RAW.map((item) => ({
  ...item,
  src: "/" + item.file.split("/").map(encodeURIComponent).join("/"),
  album: "Single",
}));

const COLORS = [
  ["#e91e63", "#f06292"],
  ["#9c27b0", "#ba68c8"],
  ["#673ab7", "#9575cd"],
  ["#3f51b5", "#7986cb"],
  ["#2196f3", "#64b5f6"],
];

function formatTime(sec) {
  if (!sec || isNaN(sec) || !isFinite(sec)) return "--:--";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ":" + s.toString().padStart(2, "0");
}

function App() {
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState(0);
  const [isLiked, setIsLiked] = useState({});
  const [durations, setDurations] = useState({});
  const audioRef = useRef(null);
  const progressRef = useRef(null);

  const song = playlist[current] || playlist[0];
  const colorIdx = current % COLORS.length;
  const gradStart = COLORS[colorIdx][0];
  const gradEnd = COLORS[colorIdx][1];

  const handleTimeUpdate = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      setProgress(audio.currentTime);
      if (audio.duration && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    } catch (_) {}
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (audio.duration && isFinite(audio.duration)) {
        setDuration(audio.duration);
        setDurations((prev) => ({ ...prev, [current]: audio.duration }));
      }
    } catch (_) {}
  }, [current]);

  const handleEnded = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (repeatMode === 1) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } else if (repeatMode === 2) {
      setCurrent((prev) => (prev + 1) % playlist.length);
    } else {
      setCurrent((prev) => {
        if (prev < playlist.length - 1) return prev + 1;
        setIsPlaying(false);
        return prev;
      });
    }
  }, [repeatMode]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = song.src;
    audio.load();
    setProgress(0);
    setDuration(0);
    if (isPlaying) {
      audio.play().catch(() => {});
    }
  }, [current]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const handleSeek = (e) => {
    if (!progressRef.current || !duration) return;
    const rect = progressRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = x / rect.width;
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = percent * duration;
    }
  };

  const playSong = (index) => {
    setCurrent(index);
    setIsPlaying(true);
  };

  const prev = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
    } else {
      setCurrent((p) => (p - 1 + playlist.length) % playlist.length);
    }
  };

  const next = () => {
    if (isShuffle) {
      let nextIdx;
      do {
        nextIdx = Math.floor(Math.random() * playlist.length);
      } while (nextIdx === current && playlist.length > 1);
      setCurrent(nextIdx);
    } else {
      setCurrent((p) => (p + 1) % playlist.length);
    }
  };

  const toggleLike = (e, i) => {
    e.stopPropagation();
    setIsLiked((prev) => ({ ...prev, [i]: !prev[i] }));
  };

  const progressPercent = duration ? (progress / duration) * 100 : 0;

  return (
    <div className="app">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        preload="metadata"
      />

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff">
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
            </svg>
          </div>
          <span>Music Player</span>
        </div>

        <nav className="sidebar-nav">
          <a className="nav-item active">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
            </svg>
            <span>Trang chủ</span>
          </a>
          <a className="nav-item">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M15 6H3v2h12V6zm0 4H3v2h12v-2zM3 16h8v-2H3v2zM17 6v8.18c-.31-.11-.65-.18-1-.18-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3V8h3V6h-5z" />
            </svg>
            <span>Playlist</span>
          </a>
          <a className="nav-item">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span>Bài hát yêu thích</span>
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <div className="content-header">
          <div className="header-left">
            <h2>Danh sách phát</h2>
            <p className="header-sub">{playlist.length} bài hát</p>
          </div>
          <div className="header-actions">
            <button
              className={"header-btn" + (isShuffle ? " active" : "")}
              onClick={() => setIsShuffle((v) => !v)}
              title="Trộn bài"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
              </svg>
            </button>
            <button
              className={"header-btn" + (repeatMode > 0 ? " active" : "")}
              onClick={() => setRepeatMode((v) => (v + 1) % 3)}
              title={["Không lặp", "Lặp 1 bài", "Lặp tất cả"][repeatMode]}
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
              </svg>
              {repeatMode === 1 && <span className="repeat-dot" />}
            </button>
          </div>
        </div>

        {/* Table Header */}
        <div className="table-header">
          <div className="col-index">#</div>
          <div className="col-title">BÀI HÁT</div>
          <div className="col-album">ALBUM</div>
          <div className="col-duration">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
            </svg>
          </div>
        </div>

        {/* Song List */}
        <div className="song-list">
          {playlist.map((item, i) => {
            const ci = i % COLORS.length;
            return (
              <div
                key={i}
                className={"song-row" + (i === current ? " playing" : "")}
                onClick={() => playSong(i)}
              >
                <div className="col-index">
                  {i === current && isPlaying ? (
                    <div className="eq-bars">
                      <span />
                      <span />
                      <span />
                    </div>
                  ) : (
                    <span className="idx-num">{i + 1}</span>
                  )}
                </div>
                <div className="col-title">
                  <div
                    className="song-thumb"
                    style={{
                      background:
                        "linear-gradient(135deg, " +
                        COLORS[ci][0] +
                        ", " +
                        COLORS[ci][1] +
                        ")",
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="rgba(255,255,255,0.8)"
                    >
                      <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                    </svg>
                  </div>
                  <div className="song-meta">
                    <div className="song-name">{item.title}</div>
                    <div className="song-artist-name">{item.artist}</div>
                  </div>
                </div>
                <div className="col-album">{item.album}</div>
                <div className="col-actions">
                  <button
                    className={"like-btn" + (isLiked[i] ? " liked" : "")}
                    onClick={(e) => toggleLike(e, i)}
                    title="Yêu thích"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="currentColor"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </button>
                  <span className="song-duration">
                    {durations[i] ? formatTime(durations[i]) : "--:--"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Player */}
      <div className="bottom-player">
        <audio
          ref={audioRef}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleEnded}
          preload="metadata"
        />

        {/* Left: Song Info */}
        <div className="player-left">
          <div
            className="player-thumb"
            style={{
              background:
                "linear-gradient(135deg, " + gradStart + ", " + gradEnd + ")",
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="rgba(255,255,255,0.8)"
            >
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
            </svg>
          </div>
          <div className="player-info">
            <div className="player-song-name">{song.title}</div>
            <div className="player-song-artist">{song.artist}</div>
          </div>
          <button
            className={"like-btn small" + (isLiked[current] ? " liked" : "")}
            onClick={(e) => toggleLike(e, current)}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </button>
        </div>

        {/* Center: Controls */}
        <div className="player-center">
          <div className="player-controls">
            <button
              className={"ctrl-btn" + (isShuffle ? " active" : "")}
              onClick={() => setIsShuffle((v) => !v)}
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z" />
              </svg>
            </button>
            <button className="ctrl-btn" onClick={prev}>
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="currentColor"
              >
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
              </svg>
            </button>
            <button
              className="play-btn"
              onClick={() => setIsPlaying((v) => !v)}
              style={{
                background:
                  "linear-gradient(135deg, " + gradStart + ", " + gradEnd + ")",
              }}
            >
              {isPlaying ? (
                <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
                  <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="28" height="28" fill="#fff">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            <button className="ctrl-btn" onClick={next}>
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="currentColor"
              >
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </button>
            <button
              className={"ctrl-btn" + (repeatMode > 0 ? " active" : "")}
              onClick={() => setRepeatMode((v) => (v + 1) % 3)}
            >
              <div className="repeat-wrap">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="currentColor"
                >
                  <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
                </svg>
                {repeatMode === 1 && <span className="repeat-dot" />}
              </div>
            </button>
          </div>
          <div className="player-progress">
            <span className="time-current">{formatTime(progress)}</span>
            <div
              className="progress-bar"
              ref={progressRef}
              onClick={handleSeek}
            >
              <div className="progress-bg" />
              <div
                className="progress-fill"
                style={{
                  width: progressPercent + "%",
                  background:
                    "linear-gradient(90deg, " +
                    gradStart +
                    ", " +
                    gradEnd +
                    ")",
                }}
              />
            </div>
            <span className="time-total">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right: Volume */}
        <div className="player-right">
          <button className="ctrl-btn" onClick={() => setIsMuted((v) => !v)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              {isMuted || volume === 0 ? (
                <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
              ) : volume < 0.5 ? (
                <path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z" />
              ) : (
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
              )}
            </svg>
          </button>
          <div className="volume-bar-wrap">
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(parseFloat(e.target.value));
                setIsMuted(false);
              }}
              className="volume-range"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
