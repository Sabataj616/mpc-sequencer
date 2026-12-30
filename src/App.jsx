import heroImg from "./assets/hero.png";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import "./App.css";

import { useEffect, useRef, useState } from "react";
import "./App.css";

// Define our 4 pads, their sound files, and their keyboard shortcuts
const DRUMS = [
  { id: "kick", label: "KICK", key: "a", file: "/sounds/Kick.mp3" },
  { id: "snare", label: "SNARE", key: "s", file: "/sounds/Snare.mp3" },
  { id: "hihat", label: "HI-HAT", key: "d", file: "/sounds/HiHat.mp3" },
  { id: "sample", label: "SAMPLE", key: "f", file: "/sounds/Sample.mp3" },
];

function App() {
  const audioCtxRef = useRef(null);
  const buffersRef = useRef({}); // Stores all 4 pre-decoded sounds in memory
  const [activePad, setActivePad] = useState(null); // Lights up the pad when hit
  const [grid, setGrid] = useState(
    Array.from({ length: 4 }, () => Array(16).fill(false))
  );

  // Helper to initialize AudioContext and pre-load all 4 audio buffers once
  const loadSounds = async () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext ||
        window.webkitAudioContext)();
    }
    const audioCtx = audioCtxRef.current;

    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }

    // Load any sound not already cached in buffersRef
    for (const drum of DRUMS) {
      if (!buffersRef.current[drum.id]) {
        const response = await fetch(drum.file);
        const arrayBuffer = await response.arrayBuffer();
        buffersRef.current[drum.id] = await audioCtx.decodeAudioData(
          arrayBuffer
        );
      }
    }
  };

  // Trigger a specific pad instantly from memory
  const playPad = async (drum) => {
    await loadSounds();

    const audioCtx = audioCtxRef.current;
    const buffer = buffersRef.current[drum.id];
    if (!buffer) return;

    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(audioCtx.destination);
    source.start(0);

    // Visual flash feedback for 120ms
    setActivePad(drum.id);
    setTimeout(() => setActivePad(null), 120);
  };

  // Listen for Mac keyboard presses (A, S, D, F)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.repeat) return; // Prevents machine-gun retriggering if you hold a key down
      const pressedKey = event.key.toLowerCase();
      const matchedDrum = DRUMS.find((drum) => drum.key === pressedKey);
      if (matchedDrum) {
        playPad(matchedDrum);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h1>MPC Sequencer - Week 1 Complete</h1>
      <p>
        Click pads or press <strong>A, S, D, F</strong> on your keyboard
      </p>

      <div
        style={{
          display: "flex",
          gap: "16px",
          justifyContent: "center",
          marginTop: "30px",
        }}
      >
        {DRUMS.map((drum) => {
          const isActive = activePad === drum.id;
          return (
            <button
              key={drum.id}
              onClick={() => playPad(drum)}
              style={{
                width: "120px",
                height: "120px",
                fontSize: "18px",
                fontWeight: "bold",
                cursor: "pointer",
                borderRadius: "10px",
                border: "2px solid #333",
                backgroundColor: isActive ? "#ff6b00" : "#222",
                color: "#fff",
                transform: isActive ? "scale(0.96)" : "scale(1)",
                transition: "all 0.08s ease",
              }}
            >
              <div>{drum.label}</div>
              <div style={{ fontSize: "12px", marginTop: "8px", opacity: 0.7 }}>
                [{drum.key.toUpperCase()}]
              </div>
            </button>
          );
        })}
      </div>
      {grid.map((row, rowIndex) => (
        <div key={rowIndex} style={{ display: "flex", gap: "4px" }}>
          {row.map((isActive, colIndex) => (
            <button key={colIndex}>{colIndex + 1}</button>
          ))}
        </div>
      ))}
    </div>
  );
}

export default App;
