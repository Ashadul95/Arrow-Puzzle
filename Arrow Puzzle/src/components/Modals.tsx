import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  Modal,
  Pressable,
  useColorScheme,
} from 'react-native';
import Icon from '@expo/vector-icons/Ionicons';
import { useSettingsStore } from '../store';

interface PauseModalProps {
  visible: boolean;
  levelNumber: number;
  score: number;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  visible,
  levelNumber,
  score,
  onResume,
  onRestart,
  onHome,
}) => {
  const isDarkMode = useSettingsStore((state) => state.darkMode);
  const colorScheme = useColorScheme();
  const theme = isDarkMode || colorScheme === 'dark' ? 'dark' : 'light';

  const backgroundColor = theme === 'dark' ? '#111827' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#000000';
  const overlayColor = theme === 'dark' ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.5)';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.overlay, { backgroundColor: overlayColor }]}>
        <View style={[styles.container, { backgroundColor }]}>
          <View style={styles.header}>
            <Icon name="pause-circle" size={48} color="#6366f1" />
            <Text style={[styles.title, { color: textColor }]}>Game Paused</Text>
          </View>

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: textColor }]}>Level</Text>
              <Text style={[styles.statValue, { color: textColor }]}>{levelNumber}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: textColor }]}>Score</Text>
              <Text style={[styles.statValue, { color: textColor }]}>{score}</Text>
            </View>
          </View>

          <View style={styles.buttons}>
            <Pressable
              style={[styles.button, styles.resumeButton]}
              onPress={onResume}
            >
              <Icon name="play" size={24} color="white" />
              <Text style={styles.buttonText}>Resume</Text>
            </Pressable>

            <Pressable
              style={[styles.button, styles.restartButton]}
              onPress={onRestart}
            >
              <Icon name="refresh" size={24} color="white" />
              <Text style={styles.buttonText}>Restart</Text>
            </Pressable>

            <Pressable
              style={[styles.button, styles.homeButton]}
              onPress={onHome}
            >
              <Icon name="home" size={24} color="white" />
              <Text style={styles.buttonText}>Home</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

interface LevelCompleteModalProps {
  visible: boolean;
  levelNumber: number;
  score: number;
  coinsEarned: number;
  perfectGame: boolean;
  onNext: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  visible,
  levelNumber,
  score,
  coinsEarned,
  perfectGame,
  onNext,
  onRestart,
  onHome,
}) => {
  const isDarkMode = useSettingsStore((state) => state.darkMode);
  const colorScheme = useColorScheme();
  const theme = isDarkMode || colorScheme === 'dark' ? 'dark' : 'light';

  const backgroundColor = theme === 'dark' ? '#111827' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#000000';
  const overlayColor = theme === 'dark' ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.5)';

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.overlay, { backgroundColor: overlayColor }]}>
        <View style={[styles.container, { backgroundColor }]}>
          {perfectGame && (
            <View style={styles.celebration}>
              <Text style={styles.celebrationEmoji}>🎉</Text>
              <Text style={[styles.perfectText, { color: '#22c55e' }]}>Perfect!</Text>
            </View>
          )}

          <View style={styles.header}>
            <Icon name="checkmark-circle" size={48} color="#22c55e" />
            <Text style={[styles.title, { color: textColor }]}>Level Complete!</Text>
          </View>

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: textColor }]}>Level</Text>
              <Text style={[styles.statValue, { color: textColor }]}>{levelNumber}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: textColor }]}>Score</Text>
              <Text style={[styles.statValue, { color: '#f59e0b' }]}>{score}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: textColor }]}>Coins</Text>
              <Text style={[styles.statValue, { color: '#f59e0b' }]}>+{coinsEarned}</Text>
            </View>
          </View>

          <View style={styles.buttons}>
            <Pressable
              style={[styles.button, styles.nextButton]}
              onPress={onNext}
            >
              <Text style={styles.buttonText}>Next Level</Text>
              <Icon name="arrow-forward" size={24} color="white" />
            </Pressable>

            <Pressable
              style={[styles.button, styles.restartButton]}
              onPress={onRestart}
            >
              <Icon name="refresh" size={24} color="white" />
              <Text style={styles.buttonText}>Restart</Text>
            </Pressable>

            <Pressable
              style={[styles.button, styles.homeButton]}
              onPress={onHome}
            >
              <Icon name="home" size={24} color="white" />
              <Text style={styles.buttonText}>Home</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    minWidth: '80%',
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  celebration: {
    alignItems: 'center',
    marginBottom: 16,
  },
  celebrationEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  perfectText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  buttons: {
    width: '100%',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  resumeButton: {
    backgroundColor: '#3b82f6',
  },
  nextButton: {
    backgroundColor: '#22c55e',
  },
  restartButton: {
    backgroundColor: '#f59e0b',
  },
  homeButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
