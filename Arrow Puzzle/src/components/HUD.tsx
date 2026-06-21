import React from 'react';
import { View, StyleSheet, Text, Pressable, useColorScheme } from 'react-native';
import { useSettingsStore, useGameStore } from '../store';
import { formatTime } from '../utils/gameLogic';
import Icon from '@expo/vector-icons/Ionicons';

interface HUDProps {
  levelNumber: number;
  score: number;
  health: number;
  moves: number;
  timeLeft: number;
  hintsAvailable: number;
  hintsUsed: number;
  onHintPress: () => void;
  onPausePress: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  levelNumber,
  score,
  health,
  moves,
  timeLeft,
  hintsAvailable,
  hintsUsed,
  onHintPress,
  onPausePress,
}) => {
  const isDarkMode = useSettingsStore((state) => state.darkMode);
  const colorScheme = useColorScheme();
  const theme = isDarkMode || colorScheme === 'dark' ? 'dark' : 'light';

  const backgroundColor = theme === 'dark' ? '#1f2937' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#000000';
  const borderColor = theme === 'dark' ? '#374151' : '#e5e7eb';

  const getHealthColor = (health: number): string => {
    if (health <= 1) return '#ef4444';
    if (health <= 2) return '#f97316';
    return '#22c55e';
  };

  return (
    <View style={[styles.container, { backgroundColor, borderBottomColor: borderColor }]}>
      {/* Top row - Level and Score */}
      <View style={styles.row}>
        <View style={styles.infoBox}>
          <Text style={[styles.label, { color: textColor }]}>Level</Text>
          <Text style={[styles.largeText, { color: textColor }]}>{levelNumber}</Text>
        </View>

        <View style={styles.infoBox}>
          <Text style={[styles.label, { color: textColor }]}>Score</Text>
          <Text style={[styles.largeText, { color: textColor }]}>{score}</Text>
        </View>

        <View style={styles.infoBox}>
          <Text style={[styles.label, { color: textColor }]}>Time</Text>
          <Text style={[styles.mediumText, { color: timeLeft < 30 ? '#ef4444' : textColor }]}>
            {formatTime(timeLeft)}
          </Text>
        </View>

        <Pressable style={styles.pauseButton} onPress={onPausePress}>
          <Icon name="pause" size={24} color={textColor} />
        </Pressable>
      </View>

      {/* Bottom row - Health, Moves, Hints */}
      <View style={styles.row}>
        <View style={styles.healthContainer}>
          <Text style={[styles.label, { color: textColor }]}>Health</Text>
          <View style={styles.healthBars}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[
                  styles.healthBar,
                  {
                    backgroundColor: i < health ? getHealthColor(health) : '#d1d5db',
                  },
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.infoBox}>
          <Text style={[styles.label, { color: textColor }]}>Moves</Text>
          <Text style={[styles.mediumText, { color: textColor }]}>{moves}</Text>
        </View>

        <Pressable
          style={[
            styles.hintButton,
            {
              backgroundColor: hintsAvailable > 0 ? '#3b82f6' : '#9ca3af',
              opacity: hintsAvailable > 0 ? 1 : 0.5,
            },
          ]}
          onPress={onHintPress}
          disabled={hintsAvailable === 0}
        >
          <Icon name="bulb" size={20} color="white" />
          <Text style={styles.hintButtonText}>{hintsAvailable}</Text>
        </Pressable>

        <View style={styles.coinsContainer}>
          <Icon name="star" size={20} color="#f59e0b" />
          <Text style={[styles.mediumText, { color: textColor, marginLeft: 4 }]}>
            {useGameStore((state) => state.coins)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoBox: {
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  largeText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  mediumText: {
    fontSize: 16,
    fontWeight: '600',
  },
  healthContainer: {
    alignItems: 'center',
  },
  healthBars: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 2,
  },
  healthBar: {
    width: 8,
    height: 20,
    borderRadius: 2,
  },
  pauseButton: {
    padding: 8,
  },
  hintButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  hintButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  coinsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
