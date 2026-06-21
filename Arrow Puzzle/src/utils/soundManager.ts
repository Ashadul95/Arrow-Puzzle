import { Audio } from 'expo-av';
import { useSettingsStore } from '../store';

class SoundManager {
  private soundObjects: { [key: string]: Audio.Sound } = {};
  private isInitialized = false;

  async initialize() {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        staysActiveInBackground: true,
        playThroughEarpieceAndroid: false,
      });
      this.isInitialized = true;
    } catch (error) {
      console.error('Audio initialization error:', error);
    }
  }

  private getVolume(): number {
    const { soundEnabled, soundVolume } = useSettingsStore.getState();
    return soundEnabled ? soundVolume : 0;
  }

  async loadSound(key: string, source: any): Promise<void> {
    if (!this.isInitialized) await this.initialize();
    try {
      const { sound } = await Audio.Sound.createAsync(source);
      this.soundObjects[key] = sound;
    } catch (error) {
      console.error(`Error loading sound ${key}:`, error);
    }
  }

  async playSound(key: string): Promise<void> {
    try {
      const sound = this.soundObjects[key];
      if (sound) {
        await sound.setVolumeAsync(this.getVolume());
        await sound.replayAsync();
      }
    } catch (error) {
      console.error(`Error playing sound ${key}:`, error);
    }
  }

  async stopSound(key: string): Promise<void> {
    try {
      const sound = this.soundObjects[key];
      if (sound) {
        await sound.stopAsync();
      }
    } catch (error) {
      console.error(`Error stopping sound ${key}:`, error);
    }
  }

  async pauseSound(key: string): Promise<void> {
    try {
      const sound = this.soundObjects[key];
      if (sound) {
        await sound.pauseAsync();
      }
    } catch (error) {
      console.error(`Error pausing sound ${key}:`, error);
    }
  }

  async unloadSound(key: string): Promise<void> {
    try {
      const sound = this.soundObjects[key];
      if (sound) {
        await sound.unloadAsync();
        delete this.soundObjects[key];
      }
    } catch (error) {
      console.error(`Error unloading sound ${key}:`, error);
    }
  }

  async unloadAllSounds(): Promise<void> {
    try {
      await Promise.all(
        Object.keys(this.soundObjects).map((key) => this.unloadSound(key))
      );
    } catch (error) {
      console.error('Error unloading all sounds:', error);
    }
  }
}

export const soundManager = new SoundManager();

// Sound files - these would be replaced with actual audio files
export const SOUNDS = {
  MOVE: require('../../assets/sounds/move.mp3'),
  SUCCESS: require('../../assets/sounds/success.mp3'),
  LEVEL_COMPLETE: require('../../assets/sounds/level_complete.mp3'),
  HINT: require('../../assets/sounds/hint.mp3'),
  ERROR: require('../../assets/sounds/error.mp3'),
  CLICK: require('../../assets/sounds/click.mp3'),
};
