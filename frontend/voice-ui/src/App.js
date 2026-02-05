import { useRef, useState } from "react";

function App() {
  const recognitionRef = useRef(null);

  const [lang, setLang] = useState("en-US");
  const [you, setYou] = useState("");
  const [agent, setAgent] = useState("");
  const [loading, setLoading] = useState(false);

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Please use Chrome or Edge browser");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = async (event) => {
      const text = event.results[0][0].transcript;
      setYou(text);
      setLoading(true);

      try {
        const res = await fetch("http://127.0.0.1:8000/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: text,
            lang: lang,
          }),
        });

        if (!res.ok) {
          throw new Error("Backend error");
        }

        const data = await res.json();
        setAgent(data.reply);
      } catch (err) {
        alert("Backend not reachable or error occurred");
      }

      setLoading(false);
    };

    recognition.onerror = (e) => {
      alert("Speech recognition error: " + e.error);
      setLoading(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  return (
    <div style={{ padding: 30, fontFamily: "Arial" }}>
      <h2>Multilingual Voice Assistant (Gemini)</h2>

      <label>
        Language:&nbsp;
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          style={{ padding: 8, fontSize: 16 }}
        >
          <option value="en-US">English</option>
          <option value="hi-IN">Hindi</option>
          <option value="te-IN">Telugu</option>
        </select>
      </label>

      <br /><br />

      <button
        onClick={startListening}
        style={{
          padding: 15,
          fontSize: 18,
          backgroundColor: "#4CAF50",
          color: "white",
          border: "none",
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        Ask Question
      </button>

      <div style={{ marginTop: 30 }}>
        <p><b>You:</b> {you}</p>
        {loading ? (
          <p><b>Agent:</b> Thinking...</p>
        ) : (
          <p><b>Agent:</b> {agent}</p>
        )}
      </div>
    </div>
  );
}

export default App;
