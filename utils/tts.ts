/**
 * Uses the browser's Speech Synthesis API to read a given text aloud.
 * @param text The string to be spoken.
 * @param lang The language to use for speech synthesis ('en-US' or 'fr-FR').
 */
export const speak = (text: string, lang: 'en-US' | 'fr-FR' = 'en-US'): void => {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Set properties for the utterance
    utterance.lang = lang; 
    utterance.volume = 1;     // Volume (0 to 1)
    utterance.rate = 1;       // Speed (0.1 to 10)
    utterance.pitch = 1;      // Pitch (0 to 2)

    // Speak the text (it will be added to the queue)
    window.speechSynthesis.speak(utterance);
  } else {
    console.error("Sorry, your browser does not support text-to-speech.");
  }
};