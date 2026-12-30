export interface SpeechRecognitionResult {
    isFinal: boolean;
    transcript: string;
}

export interface SpeechRecognitionEvent {
    results: ArrayLike<
        ArrayLike<SpeechRecognitionResult>
    >;
    resultIndex: number;
}

export interface SpeechRecognitionErrorEvent {
    error: string;
    message?: string;
}

export interface SpeechRecognition {
    lang: string;
    continuous: boolean;
    interimResults: boolean;

    onresult:
    ((event: SpeechRecognitionEvent) => void) | null;

    onerror:
    ((event: SpeechRecognitionErrorEvent) => void) | null;

    onend: (() => void) | null;

    start(): void;
    stop(): void;
    abort(): void;
}

export interface SpeechRecognitionConstructor {
    new(): SpeechRecognition;
}