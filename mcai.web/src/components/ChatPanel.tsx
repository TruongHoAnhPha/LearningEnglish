import { useEffect, useRef } from "react";

export interface ChatMessage {
    id: string;
    role: "user" | "model";
    content: string;
}

interface ChatPanelProps {
    messages: ChatMessage[];
}

function ChatPanel({ messages }: ChatPanelProps) {

    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages]);

    return (
        <div className="chat-panel">

            <div className="chat-header">
                <h3>Conversation</h3>
                <span>English Practice</span>
            </div>

            <div className="chat-messages">

                {messages.length === 0 && (
                    <div className="empty-chat">
                        Start a conversation with MC.AI!
                    </div>
                )}

                {messages.map(message => (
                    <div
                        key={message.id}
                        className={
                            message.role === "user"
                                ? "chat-message user-message"
                                : "chat-message ai-message"
                        }
                    >
                        <div className="message-sender">
                            {message.role === "user"
                                ? "You"
                                : "MC.AI"}
                        </div>

                        <div className="message-content">
                            {message.content}
                        </div>
                    </div>
                ))}

                <div ref={bottomRef}></div>

            </div>

        </div>
    );
}

export default ChatPanel;