import AvatarPanel from "./AvatarPanel";
import CallControls from "./CallControls";

interface VideoCallProps {
    isThinking: boolean;
    isListening: boolean;
    isSpeaking: boolean;

    microphoneSupported: boolean;

    lastReply: string;
    showSubtitles: boolean;

    onToggleMicrophone: () => void;
    onToggleSubtitles: () => void;

    onReplay: () => void;
    onStopSpeaking: () => void;
    canReplay: boolean;

    onEndCall: () => void;
}

function VideoCall({
    isThinking,
    isListening,
    isSpeaking,
    microphoneSupported,
    lastReply,
    showSubtitles,
    onToggleMicrophone,
    onToggleSubtitles,
    onReplay,
    onStopSpeaking,
    canReplay,
    onEndCall
}: VideoCallProps) {

    return (
        <div className="video-call">

            <div className="video-container">

                <AvatarPanel
                    isThinking={isThinking}
                    isSpeaking={isSpeaking}
                    isListening={isListening}
                    lastReply={
                        showSubtitles ? lastReply : ""
                    }
                />

            </div>

            <CallControls
                isListening={isListening}
                isThinking={isThinking}
                isSpeaking={isSpeaking}
                microphoneSupported={microphoneSupported}
                onToggleMicrophone={onToggleMicrophone}
                showSubtitles={showSubtitles}
                onToggleSubtitles={onToggleSubtitles}
                onReplay={onReplay}
                onStopSpeaking={onStopSpeaking}
                canReplay={canReplay}
                onEndCall={onEndCall}
            />

        </div>
    );
}

export default VideoCall;