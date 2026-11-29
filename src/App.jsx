
import React, { useRef, useState } from "react";
import {
  Upload,
  Play,
  Pause,
  Music2,
  AudioWaveform,
  SlidersHorizontal,
  Sparkles,
  Settings,
  Headphones,
  Plus,
  Trash2,
  Volume2,
  Download,
  Mic2,
  ChevronDown,
  WandSparkles
} from "lucide-react";

export default function App() {
  const [tracks, setTracks] = useState([]);
  const [playing, setPlaying] = useState(null);
  const [master, setMaster] = useState(80);
  const [aiPrompt, setAiPrompt] = useState("");
  const [activeTab, setActiveTab] = useState("Studio");
  const [message, setMessage] = useState(
    "Your studio is ready. Add audio to begin."
  );

  const audioRefs = useRef({});

  function addTracks(event) {
    const files = Array.from(event.target.files || []);

    const newTracks = files
      .filter(file => file.type.startsWith("audio/"))
      .map((file, index) => ({
        id: crypto.randomUUID(),
        name: file.name,
        url: URL.createObjectURL(file),
        volume: 80,
        muted: false,
        duration: 0
      }));

    setTracks(previous => [...previous, ...newTracks]);
    setMessage(`${newTracks.length} audio file(s) added.`);
    event.target.value = "";
  }

  function removeTrack(id) {
    const track = tracks.find(item => item.id === id);

    if (track) URL.revokeObjectURL(track.url);

    if (playing === id) setPlaying(null);

    setTracks(previous =>
      previous.filter(item => item.id !== id)
    );
  }

  async function togglePlayback(track) {
    const audio = audioRefs.current[track.id];

    if (!audio) return;

    if (playing === track.id) {
      audio.pause();
      setPlaying(null);
      return;
    }

    Object.values(audioRefs.current).forEach(item => {
      if (item) item.pause();
    });

    try {
      await audio.play();
      setPlaying(track.id);
    } catch {
      setMessage("Unable to play this audio file.");
    }
  }

  function updateVolume(id, value) {
    setTracks(previous =>
      previous.map(track =>
        track.id === id
          ? { ...track, volume: Number(value) }
          : track
      )
    );
  }

  function toggleMute(id) {
    setTracks(previous =>
      previous.map(track =>
        track.id === id
          ? { ...track, muted: !track.muted }
          : track
      )
    );
  }

  function requestAI() {
    if (!aiPrompt.trim()) {
      setMessage("Describe the sound you want first.");
      return;
    }

    setMessage(
      "AI mixing assistant interface is ready. AI processing requires a backend connection."
    );
  }

  return (
    <div className="app-shell">

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <AudioWaveform size={23} />
          </div>
          <span>EASY <b>MIX</b></span>
        </div>

        <div className="project-name">
          Untitled Project
          <ChevronDown size={15} />
        </div>

        <button className="icon-button" title="Settings">
          <Settings size={19} />
        </button>
      </header>

      <nav className="navigation">
        {["Studio", "Mixer", "AI Assistant"].map(tab => (
          <button
            key={tab}
            className={activeTab === tab ? "nav-item active" : "nav-item"}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "Studio" && <Music2 size={17} />}
            {tab === "Mixer" && <SlidersHorizontal size={17} />}
            {tab === "AI Assistant" && <Sparkles size={17} />}
            {tab}
          </button>
        ))}
      </nav>

      <main className="workspace">

        <section className="welcome-section">
          <div>
            <span className="eyebrow">YOUR MUSIC WORKSPACE</span>
            <h1>Make your sound <span>stand out.</span></h1>
            <p>Bring your audio together and shape your sound.</p>
          </div>

          <div className="welcome-icon">
            <Headphones size={48} />
          </div>
        </section>

        <section className="ai-panel">
          <div className="panel-heading">
            <div className="ai-symbol">
              <WandSparkles size={21} />
            </div>
            <div>
              <h2>AI Mixing Assistant</h2>
              <p>Describe the sound you're aiming for.</p>
            </div>
            <span className="beta-tag">BETA</span>
          </div>

          <textarea
            value={aiPrompt}
            onChange={event => setAiPrompt(event.target.value)}
            placeholder="Example: Give my vocals more clarity and warmth..."
          />

          <button className="primary-button" onClick={requestAI}>
            <Sparkles size={17} />
            Generate mix
          </button>
        </section>

        <section className="tracks-section">
          <div className="section-heading">
            <div>
              <h2>Audio Tracks</h2>
              <p>{tracks.length} audio tracks in your project</p>
            </div>

            <label className="upload-button">
              <Plus size={18} />
              Add audio
              <input
                type="file"
                accept="audio/*"
                multiple
                hidden
                onChange={addTracks}
              />
            </label>
          </div>

          {tracks.length === 0 ? (
            <label className="empty-state">
              <div className="upload-circle">
                <Upload size={28} />
              </div>
              <h3>Start with your audio</h3>
              <p>Upload vocals, instrumentals or other audio files.</p>
              <span className="secondary-button">
                <Plus size={17} /> Import audio
              </span>
              <input
                type="file"
                accept="audio/*"
                multiple
                hidden
                onChange={addTracks}
              />
            </label>
          ) : (
            <div className="track-list">
              {tracks.map((track, index) => (
                <div className="track-card" key={track.id}>
                  <div className="track-number">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="track-art">
                    <AudioWaveform size={22} />
                  </div>

                  <div className="track-info">
                    <strong>{track.name}</strong>
                    <span>Audio track {index + 1}</span>

                    <div className="volume-control">
                      <Volume2 size={14} />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={track.volume}
                        onChange={event =>
                          updateVolume(track.id, event.target.value)
                        }
                      />
                      <small>{track.volume}%</small>
                    </div>
                  </div>

                  <button
                    className="icon-button"
                    onClick={() => togglePlayback(track)}
                    title="Play or pause"
                  >
                    {playing === track.id
                      ? <Pause size={19} />
                      : <Play size={19} />}
                  </button>

                  <button
                    className="icon-button"
                    onClick={() => toggleMute(track.id)}
                    title="Mute"
                  >
                    <Volume2
                      size={18}
                      color={track.muted ? "#f87171" : "currentColor"}
                    />
                  </button>

                  <button
                    className="icon-button danger"
                    onClick={() => removeTrack(track.id)}
                    title="Remove track"
                  >
                    <Trash2 size={17} />
                  </button>

                  <audio
                    ref={element => {
                      audioRefs.current[track.id] = element;
                    }}
                    src={track.url}
                    onEnded={() => setPlaying(null)}
                    onError={() =>
                      setMessage("There was a problem loading this audio.")
                    }
                    onLoadedMetadata={event => {
                      const duration = event.currentTarget.duration;
                      setTracks(previous =>
                        previous.map(item =>
                          item.id === track.id
                            ? { ...item, duration }
                            : item
                        )
                      );
                    }}
                    onVolumeChange={event => {
                      event.currentTarget.volume = track.muted
                        ? 0
                        : track.volume / 100;
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="master-panel">
          <div className="master-title">
            <div>
              <h2>Master Output</h2>
              <p>Overall listening level</p>
            </div>
            <Volume2 size={22} />
          </div>

          <div className="master-slider">
            <span>0%</span>
            <input
              type="range"
              min="0"
              max="100"
              value={master}
              onChange={event => setMaster(Number(event.target.value))}
            />
            <strong>{master}%</strong>
          </div>
        </section>

        <div className="status-message">
          <span className="status-dot" />
          {message}
        </div>

      </main>

      <footer className="bottom-bar">
        <div>
          <Mic2 size={17} />
          <span>Easy Mix Studio</span>
        </div>
        <span>Version 0.1</span>
      </footer>

    </div>
  );
    }
              
