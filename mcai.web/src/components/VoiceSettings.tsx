interface VoiceSettingsProps {
    voices: SpeechSynthesisVoice[];
    selectedVoice: string;
    speechRate: number;

    onVoiceChange: (voiceURI: string) => void;
    onRateChange: (rate: number) => void;
    onPreview: () => void;

    isSpeaking: boolean;
}

function VoiceSettings({
    voices,
    selectedVoice,
    speechRate,
    onVoiceChange,
    onRateChange,
    onPreview,
    isSpeaking
}: VoiceSettingsProps) {

    return (
        <div className="voice-settings">

            <div className="voice-settings-header">
                <span>🎙️ MC.AI Voice Settings</span>
            </div>

            <div className="voice-settings-content">

                <label htmlFor="voice-select">
                    English Voice
                </label>

                <select
                    id="voice-select"
                    value={selectedVoice}
                    onChange={(e) =>
                        onVoiceChange(e.target.value)
                    }
                    disabled={voices.length === 0}
                >
                    {voices.length === 0 && (
                        <option value="">
                            No English voices available
                        </option>
                    )}

                    {voices.map((voice) => (
                        <option
                            key={voice.voiceURI}
                            value={voice.voiceURI}
                        >
                            {voice.name}
                        </option>
                    ))}
                </select>

                <label htmlFor="speech-rate">
                    Speaking Speed: {speechRate.toFixed(1)}x
                </label>

                <input
                    id="speech-rate"
                    type="range"
                    min="0.6"
                    max="1.2"
                    step="0.1"
                    value={speechRate}
                    onChange={(e) =>
                        onRateChange(Number(e.target.value))
                    }
                />

                <button
                    type="button"
                    className="voice-preview-button"
                    onClick={onPreview}
                    disabled={voices.length === 0 || isSpeaking}
                >
                    🔊 Test Voice
                </button>

            </div>

        </div>
    );
}

export default VoiceSettings;