import type {
    SpeechRecognition,
    SpeechRecognitionConstructor
} from "../types/speech";

export function createSpeechRecognition():
    SpeechRecognition | null {

    const browserWindow = window as Window & {
        SpeechRecognition?: SpeechRecognitionConstructor;
        webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };

    const Recognition =
        browserWindow.SpeechRecognition ||
        browserWindow.webkitSpeechRecognition;

    if (!Recognition) {
        return null;
    }

    const recognition = new Recognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;

    return recognition;
}