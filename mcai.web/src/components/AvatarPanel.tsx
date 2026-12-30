interface AvatarPanelProps {
    isThinking: boolean;
    isSpeaking: boolean;
    isListening?: boolean;
    lastReply: string;
}

function AvatarPanel({
    isThinking,
    isSpeaking,
    isListening = false,
    lastReply
}: AvatarPanelProps) {

    function getStatus() {
        if (isSpeaking) {
            return "MC.AI is speaking...";
        }

        if (isThinking) {
            return "MC.AI is thinking...";
        }

        if (isListening) {
            return "MC.AI is listening...";
        }

        return "Ready to practice English";
    }

    return (
        <div className="avatar-panel realistic-avatar">

            <div className="avatar-video">

                <img
                    src="/images/mcai-teacher.png"
                    alt="MC.AI English Teacher"
                    className="teacher-image"
                />

                <div className="avatar-top">
                    <span className="online-dot"></span>
                    <span>MC.AI - English Teacher</span>
                </div>

                <div className="teacher-name">
                    MC.AI
                </div>

                <div className="teacher-status">
                    <span
                        className={
                            isSpeaking
                                ? "speaking-indicator"
                                : "status-indicator"
                        }
                    />

                    {getStatus()}
                </div>

            </div>

            <div className="avatar-subtitle">
                {isThinking
                    ? "MC.AI is preparing a response..."
                    : lastReply ||
                    "Hello! Let's practice English together."}
            </div>

        </div>
    );
}

export default AvatarPanel;