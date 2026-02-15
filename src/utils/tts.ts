/**
 * Text-to-Speech (TTS) Utility
 * AI voice output using say.js
 */

import say from 'say';
import logger from './logger.js';

export interface TTSOptions {
  voice?: string;
  speed?: number; // 0.1 to 10 (default: 1.0)
  language?: string;
}

export class TextToSpeech {
  private enabled: boolean = true;
  private defaultVoice?: string;
  private defaultSpeed: number = 1.0;

  constructor(options?: TTSOptions) {
    this.defaultVoice = options?.voice;
    this.defaultSpeed = options?.speed || 1.0;
  }

  /**
   * Speak text using TTS
   */
  async speak(text: string, options?: TTSOptions): Promise<void> {
    if (!this.enabled) {
      logger.debug('TTS is disabled, skipping speech');
      return;
    }

    try {
      const voice = options?.voice || this.defaultVoice;
      const speed = options?.speed || this.defaultSpeed;

      return new Promise((resolve, reject) => {
        say.speak(text, voice, speed, (error) => {
          if (error) {
            logger.error('TTS error:', error);
            reject(error);
          } else {
            logger.debug(`Spoke: "${text.substring(0, 50)}..."`);
            resolve();
          }
        });
      });
    } catch (error) {
      logger.error('Failed to speak:', error);
      throw error;
    }
  }

  /**
   * Stop current speech
   */
  stop(): void {
    try {
      say.stop();
      logger.debug('TTS stopped');
    } catch (error) {
      logger.error('Failed to stop TTS:', error);
    }
  }

  /**
   * Get list of available voices
   */
  getInstalledVoices(): Promise<string[] | null> {
    return new Promise((resolve) => {
      say.getInstalledVoices((error, voices) => {
        if (error || !voices) {
          logger.error('Failed to get voices:', error);
          resolve(null);
        } else {
          resolve(voices);
        }
      });
    });
  }

  /**
   * Enable TTS
   */
  enable(): void {
    this.enabled = true;
    logger.info('TTS enabled');
  }

  /**
   * Disable TTS
   */
  disable(): void {
    this.enabled = false;
    logger.info('TTS disabled');
  }

  /**
   * Check if TTS is enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Set default voice
   */
  setVoice(voice: string): void {
    this.defaultVoice = voice;
    logger.info(`TTS voice set to: ${voice}`);
  }

  /**
   * Set speech speed
   */
  setSpeed(speed: number): void {
    this.defaultSpeed = Math.max(0.1, Math.min(10, speed));
    logger.info(`TTS speed set to: ${this.defaultSpeed}`);
  }
}

// Export singleton instance
export const tts = new TextToSpeech({
  speed: 1.1, // Slightly faster for energetic feel
});
