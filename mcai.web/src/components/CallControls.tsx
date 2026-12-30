interface CallControlsProps {
    isListening: boolean;
    isThinking: boolean;
    isSpeaking: boolean;

    microphoneSupported: boolean;

    onToggleMicrophone: () => void;

    showSubtitles: boolean;
    onToggleSubtitles: () => void;

    onReplay: () => void;
    onStopSpeaking: () => void;

    canReplay: boolean;

    onEndCall: () => void;
}

function CallControls({
    isListening,
    isThinking,
    isSpeaking,
    microphoneSupported,
    onToggleMicrophone,
    showSubtitles,
    onToggleSubtitles,
    onReplay,
    onStopSpeaking,
    canReplay,
    onEndCall
}: CallControlsProps) {

    return (
        <div className="call-controls">

            <button
                type="button"
                className={
                    isListening
                        ? "control-button mic-active"
                        : "control-button"
                }
                onClick={onToggleMicrophone}
                disabled={
                    !microphoneSupported ||
                    isThinking ||
                    isSpeaking
                }
            >
                {isListening ? "🔴 Listening..." : "🎤 Mic"}
            </button>

            <button
                type="button"
                className="control-button"
                disabled
            >
                📷 Camera
            </button>

            <button
                type="button"
                className={
                    showSubtitles
                        ? "control-button active"
                        : "control-button"
                }
                onClick={onToggleSubtitles}
            >
                CC Subtitles
            </button>

            <button
                type="button"
                className="control-button"
                onClick={onReplay}
                disabled={!canReplay || isThinking || isListening}
            >
                🔊 Replay
            </button>

            <button
                type="button"
                className="control-button"
                onClick={onStopSpeaking}
                disabled={!isSpeaking}
            >
                ⏹ Stop Voice
            </button>

            <button
                type="button"
                className="control-button end-call"
                onClick={onEndCall}
            >
                End Call
            </button>

        </div>
    );
}

export default CallControls;