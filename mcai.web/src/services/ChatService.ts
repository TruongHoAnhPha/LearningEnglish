const API_URL = import.meta.env.VITE_API_BASE_URL;

export interface ChatRequest {
    sessionId: string;
    message: string;
}

export interface ChatResponse {
    reply: string;
}

export async function sendMessage(
    request: ChatRequest
): Promise<ChatResponse> {

    const response = await fetch(
        `${API_URL}/api/Chat`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(request)
        }
    );

    if (!response.ok) {
        throw new Error(
            `API Error: ${response.status}`
        );
    }

    return await response.json();
}