export interface SpeakOptions {
    rate?: number;
    pitch?: number;
    volume?: number;
    voiceURI?: string;

    onStart?: () => void;
    onEnd?: () => void;
    onError?: (error: string) => void;
}

export class TextToSpeechService {

    private synthesis: SpeechSynthesis | null = null;

    constructor() {
        if (typeof window !== "undefined" &&
            "speechSynthesis" in window) {

            this.synthesis = window.speechSynthesis;
        }
    }

    isSupported(): boolean {
        return this.synthesis !== null &&
            "SpeechSynthesisUtterance" in window;
    }

    getEnglishVoices(): SpeechSynthesisVoice[] {

        if (!this.synthesis) {
            return [];
        }

        return this.synthesis.getVoices()
            .filter(voice =>
                voice.lang.toLowerCase() === "en-us"
            )
            .sort((a, b) =>
                a.name.localeCompare(b.name)
            );
    }

    getAllVoices(): SpeechSynthesisVoice[] {
        return this.synthesis?.getVoices() ?? [];
    }

    speak(text: string, options: SpeakOptions = {}): void {

        if (!this.synthesis || !this.isSupported()) {
            options.onError?.(
                "Text-to-Speech is not supported."
            );
            return;
        }

        if (!text.trim()) {
            return;
        }

        this.stop();

        const utterance =
            new SpeechSynthesisUtterance(text);

        utterance.lang = "en-US";
        utterance.rate = options.rate ?? 0.9;
        utterance.pitch = options.pitch ?? 1;
        utterance.volume = options.volume ?? 1;

        const voices = this.getEnglishVoices();

        const selectedVoice = voices.find(
            voice => voice.voiceURI === options.voiceURI
        );

        if (selectedVoice) {
            utterance.voice = selectedVoice;
        } else if (voices.length > 0) {
            utterance.voice = voices[0];
        }

        utterance.onstart = () => {
            options.onStart?.();
        };

        utterance.onend = () => {
            options.onEnd?.();
        };

        utterance.onerror = event => {
            options.onError?.(event.error);
        };

        this.synthesis.speak(utterance);
    }

    stop(): void {
        this.synthesis?.cancel();
    }

    isSpeaking(): boolean {
        return this.synthesis?.speaking ?? false;
    }
}