import { useEffect, useRef, useState } from "react";

import VideoCall from "./components/VideoCall";
import ChatPanel from "./components/ChatPanel";

import type { ChatMessage } from "./components/ChatPanel";
import type { SpeechRecognition } from "./types/speech";

import { sendMessage } from "./services/ChatService";
import { createSpeechRecognition } from "./services/SpeechRecognitionService";
import { TextToSpeechService } from "./services/TextToSpeechService";
import VoiceSettings from "./components/VoiceSettings";

import "./App.css";

function App() {

    // ==============================
    // 1. STATE
    // ==============================

    const [sessionId, setSessionId] = useState(
        () => crypto.randomUUID()
    );

    const [messages, setMessages] =
        useState<ChatMessage[]>([]);

    const [input, setInput] = useState("");

    const [isThinking, setIsThinking] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);

    const [showSubtitles, setShowSubtitles] = useState(true);
    const [lastReply, setLastReply] = useState("");

    const [microphoneSupported, setMicrophoneSupported] =
        useState(false);

    const [speechError, setSpeechError] = useState("");

    const [voices, setVoices] =
        useState<SpeechSynthesisVoice[]>([]);

    const [selectedVoice, setSelectedVoice] =
        useState<string>(() =>
            localStorage.getItem("mcai-voice") ?? ""
        );

    const [speechRate, setSpeechRate] =
        useState<number>(() => {
            const saved = Number(
                localStorage.getItem("mcai-speech-rate")
            );

            return saved >= 0.6 && saved <= 1.2
                ? saved
                : 0.9;
        });
    // ==============================
    // 2. REFS
    // ==============================

    const recognitionRef =
        useRef<SpeechRecognition | null>(null);

    const ttsRef =
        useRef<TextToSpeechService | null>(null);

    const sessionRef = useRef(sessionId);

    const isThinkingRef = useRef(false);

    const pendingTranscriptRef = useRef("");

    const cancelSpeechRef = useRef(false);

    // Prevent outdated TTS callbacks
    const speechGenerationRef = useRef(0);

    // ==============================
    // 3. SESSION
    // ==============================

    useEffect(() => {
        sessionRef.current = sessionId;
    }, [sessionId]);

    // ==============================
    // 4. TEXT TO SPEECH
    // ==============================

    useEffect(() => {

        const tts = new TextToSpeechService();

        ttsRef.current = tts;

        return () => {
            tts.stop();
            ttsRef.current = null;
        };

    }, []);

    function stopSpeaking() {

        speechGenerationRef.current++;

        ttsRef.current?.stop();

        setIsSpeaking(false);
    }

    function speakReply(text: string) {

        if (!ttsRef.current || !text.trim()) {
            return;
        }

        stopSpeaking();

        const generation = speechGenerationRef.current;

        ttsRef.current.speak(text, {

            voiceURI: selectedVoice,
            rate: speechRate,
            pitch: 1,
            volume: 1,

            onStart: () => {
                if (generation === speechGenerationRef.current) {
                    setIsSpeaking(true);
                }
            },

            onEnd: () => {
                if (generation === speechGenerationRef.current) {
                    setIsSpeaking(false);
                }
            },

            onError: (error) => {
                if (generation === speechGenerationRef.current) {
                    console.error("TTS Error:", error);
                    setIsSpeaking(false);
                }
            }
        });
    }

    function handleReplay() {

        if (!lastReply.trim() || isThinking || isListening) {
            return;
        }

        speakReply(lastReply);
    }

    function handlePreviewVoice() {

        speakReply(
            "Hello! I'm MC.AI, your English speaking teacher. " +
            "Let's practice English together."
        );
    }

    function handleStopSpeaking() {
        stopSpeaking();
    }

    // ==============================
    // 5. SEND MESSAGE TO GEMINI
    // ==============================

    async function submitMessage(text: string) {

        const normalized = text.trim();

        if (!normalized || isThinkingRef.current) {
            return;
        }

        isThinkingRef.current = true;
        setIsThinking(true);

        setSpeechError("");

        const requestSessionId = sessionRef.current;

        const userMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: normalized
        };

        setMessages(prev => [...prev, userMessage]);

        setInput("");

        try {

            const result = await sendMessage({
                sessionId: requestSessionId,
                message: normalized
            });

            // Ignore replies from ended sessions
            if (sessionRef.current !== requestSessionId) {
                return;
            }

            const aiMessage: ChatMessage = {
                id: crypto.randomUUID(),
                role: "model",
                content: result.reply
            };

            setMessages(prev => [...prev, aiMessage]);

            setLastReply(result.reply);

            // Automatically speak Gemini response
            speakReply(result.reply);

        } catch (error) {

            console.error("Chat API Error:", error);

            if (sessionRef.current === requestSessionId) {

                setSpeechError(
                    "Cannot connect to MC.AI. Please try again."
                );
            }

        } finally {

            isThinkingRef.current = false;
            setIsThinking(false);
        }
    }

    // ==============================
    // 6. SPEECH RECOGNITION
    // ==============================

    useEffect(() => {

        const recognition = createSpeechRecognition();

        if (!recognition) {
            setMicrophoneSupported(false);
            return;
        }

        recognitionRef.current = recognition;

        setMicrophoneSupported(true);

        recognition.onresult = (event) => {

            let transcript = "";

            for (
                let i = 0;
                i < event.results.length;
                i++
            ) {
                transcript += event.results[i][0].transcript;
            }

            if (transcript.trim()) {

                pendingTranscriptRef.current = transcript;

                setInput(transcript);
            }
        };

        recognition.onerror = (event) => {

            setSpeechError(
                `Speech recognition error: ${event.error}`
            );

            cancelSpeechRef.current = true;

            setIsListening(false);
        };

        recognition.onend = () => {

            setIsListening(false);

            if (cancelSpeechRef.current) {
                return;
            }

            const transcript =
                pendingTranscriptRef.current.trim();

            pendingTranscriptRef.current = "";

            if (transcript) {
                void submitMessage(transcript);
            }
        };

        return () => {

            cancelSpeechRef.current = true;

            recognition.abort();

            recognitionRef.current = null;
        };

        // Initialize recognition once
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ==============================
    // 7. MICROPHONE CONTROL
    // ==============================

    function toggleMicrophone() {

        const recognition = recognitionRef.current;

        if (
            !recognition ||
            isThinkingRef.current ||
            isSpeaking
        ) {
            return;
        }

        if (isListening) {

            recognition.stop();

            return;
        }

        setSpeechError("");
        setInput("");

        pendingTranscriptRef.current = "";

        cancelSpeechRef.current = false;

        try {

            recognition.start();

            setIsListening(true);

        } catch (error) {

            console.error("Microphone Error:", error);

            setSpeechError(
                "Could not start microphone."
            );
        }
    }

    // ==============================
    // 8. MANUAL MESSAGE
    // ==============================

    function handleSend(
        event: React.FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (isListening) {
            return;
        }

        void submitMessage(input);
    }

    // ==============================
    // 9. END CALL
    // ==============================

    function handleEndCall() {

        cancelSpeechRef.current = true;

        recognitionRef.current?.abort();

        stopSpeaking();

        setIsListening(false);

        const newSessionId = crypto.randomUUID();

        sessionRef.current = newSessionId;

        setSessionId(newSessionId);

        setMessages([]);

        setLastReply("");

        setInput("");

        setSpeechError("");
    }

    useEffect(() => {

        const synthesis = window.speechSynthesis;

        function loadVoices() {

            const availableVoices =
                ttsRef.current?.getEnglishVoices() ?? [];

            setVoices(availableVoices);
        }

        loadVoices();

        synthesis.addEventListener(
            "voiceschanged",
            loadVoices
        );

        return () => {
            synthesis.removeEventListener(
                "voiceschanged",
                loadVoices
            );
        };

    }, []);

    useEffect(() => {

        localStorage.setItem(
            "mcai-voice",
            selectedVoice
        );

    }, [selectedVoice]);

    useEffect(() => {

        localStorage.setItem(
            "mcai-speech-rate",
            speechRate.toString()
        );

    }, [speechRate]);
    // ==============================
    // 10. RENDER
    // ==============================

    return (
        <div className="app-container">

            {/* HEADER */}
            <header className="app-header">

                <div className="app-brand">
                    <h1>LearningEnglishAI</h1>
                    <span>AI English Speaking Tutor</span>
                </div>

                <div className="session-status">
                    <span className="online-dot"></span>
                    Session Active
                </div>

            </header>

            {/* MAIN LAYOUT */}
            <main className="main-layout">

                {/* LEFT: VIDEO CALL + VOICE SETTINGS */}
                <div className="video-column">

                    <VideoCall
                        isThinking={isThinking}
                        isListening={isListening}
                        isSpeaking={isSpeaking}
                        microphoneSupported={microphoneSupported}

                        lastReply={lastReply}
                        showSubtitles={showSubtitles}

                        onToggleMicrophone={toggleMicrophone}

                        onToggleSubtitles={() =>
                            setShowSubtitles(prev => !prev)
                        }

                        onReplay={handleReplay}
                        onStopSpeaking={handleStopSpeaking}

                        canReplay={!!lastReply.trim()}

                        onEndCall={handleEndCall}
                    />

                    <VoiceSettings
                        voices={voices}
                        selectedVoice={selectedVoice}
                        speechRate={speechRate}

                        onVoiceChange={setSelectedVoice}
                        onRateChange={setSpeechRate}

                        onPreview={handlePreviewVoice}

                        isSpeaking={isSpeaking}
                    />

                </div>

                {/* RIGHT: CONVERSATION PANEL */}
                <section className="conversation-section">

                    <ChatPanel messages={messages} />

                    {speechError && (
                        <div className="speech-error">
                            {speechError}
                        </div>
                    )}

                    {/* MESSAGE INPUT */}
                    <form
                        className="message-form"
                        onSubmit={handleSend}
                    >

                        <input
                            type="text"
                            value={input}

                            onChange={e =>
                                setInput(e.target.value)
                            }

                            placeholder={
                                isListening
                                    ? "Listening to your voice..."
                                    : "Type your message..."
                            }

                            disabled={
                                isThinking ||
                                isListening
                            }
                        />

                        <button
                            type="submit"

                            disabled={
                                isThinking ||
                                isListening ||
                                !input.trim()
                            }
                        >
                            {isThinking ? "..." : "Send"}
                        </button>

                    </form>

                </section>

            </main>

        </div>
    );
}

export default App;