import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Pressable,
  SafeAreaView,
  ScrollView,
  useColorScheme,
  ImageBackground,
} from 'react-native';
import Icon from '@expo/vector-icons/Ionicons';
import { useGameStore, useSettingsStore, useAchievementStore } from '../store';
import { SettingsModal } from './SettingsModal';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const isDarkMode = useSettingsStore((state) => state.darkMode);
  const colorScheme = useColorScheme();
  const theme = isDarkMode || colorScheme === 'dark' ? 'dark' : 'light';

  const gameStore = useGameStore();
  const achievementStore = useAchievementStore();
  const [showSettings, setShowSettings] = useState(false);
  const [nextLevel, setNextLevel] = useState(gameStore.currentLevel);

  useEffect(() => {
    // Get next uncompleted level
    let level = 1;
    while (level <= 200 && gameStore.completedLevels.includes(level)) {
      level++;
    }
    setNextLevel(level);
  }, [gameStore.completedLevels]);

  const backgroundColor = theme === 'dark' ? '#111827' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#000000';
  const cardBgColor = theme === 'dark' ? '#1f2937' : '#f3f4f6';
  const accentColor = '#6366f1';

  const progressPercentage = (gameStore.completedLevels.length / 200) * 100;
  const unlockedAchievements = achievementStore.getUnlockedCount();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={[styles.title, { color: accentColor }]}>Arrow Puzzle</Text>
            <Text style={[styles.subtitle, { color: textColor }]}>Master the Challenge</Text>
          </View>
          <Pressable
            style={styles.settingsButton}
            onPress={() => setShowSettings(true)}
          >
            <Icon name="settings" size={28} color={textColor} />
          </Pressable>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: cardBgColor }]}>
            <Icon name="star" size={32} color="#f59e0b" />
            <Text style={[styles.statValue, { color: textColor }]}>
              {gameStore.coins ?? 0}
            </Text>
            <Text style={[styles.statLabel, { color: textColor }]}>Coins</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: cardBgColor }]}>
            <Icon name="checkmark-circle" size={32} color="#22c55e" />
            <Text style={[styles.statValue, { color: textColor }]}>
              {gameStore.completedLevels.length}
            </Text>
            <Text style={[styles.statLabel, { color: textColor }]}>Levels</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: cardBgColor }]}>
            <Icon name="trophy" size={32} color="#ec4899" />
            <Text style={[styles.statValue, { color: textColor }]}>
              {unlockedAchievements}
            </Text>
            <Text style={[styles.statLabel, { color: textColor }]}>Awards</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={[styles.progressLabel, { color: textColor }]}>Progress</Text>
            <Text style={[styles.progressPercent, { color: accentColor }]}>
              {Math.round(progressPercentage)}%
            </Text>
          </View>
          <View style={[styles.progressBarBg, { backgroundColor: cardBgColor }]}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercentage}%`, backgroundColor: accentColor },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: textColor }]}>
            {gameStore.completedLevels.length} of 200 levels completed
          </Text>
        </View>

        {/* Play Button */}
        <Pressable
          style={[styles.playButton, { backgroundColor: accentColor }]}
          onPress={() => navigation.navigate('Game')}
        >
          <Icon name="play" size={28} color="white" />
          <Text style={styles.playButtonText}>
            {gameStore.completedLevels.length === 0 ? 'Start Game' : `Level ${nextLevel}`}
          </Text>
        </Pressable>

        {/* Quick Stats */}
        <View style={[styles.quickStatsCard, { backgroundColor: cardBgColor }]}>
          <Text style={[styles.quickStatsTitle, { color: textColor }]}>Today's Stats</Text>
          <View style={styles.quickStatsContent}>
            <View style={styles.quickStatItem}>
              <Text style={[styles.quickStatLabel, { color: textColor }]}>Total Score</Text>
              <Text style={[styles.quickStatValue, { color: textColor }]}>
                {gameStore.totalScore}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.quickStatItem}>
              <Text style={[styles.quickStatLabel, { color: textColor }]}>Health</Text>
              <Text style={[styles.quickStatValue, { color: textColor }]}>
                {gameStore.health}/3
              </Text>
            </View>
          </View>
        </View>

        {/* Achievement Preview */}
        <View style={styles.achievementSection}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>Recent Achievements</Text>
          <View style={styles.achievementList}>
            {achievementStore.achievements.slice(0, 4).map((achievement) => (
              <View
                key={achievement.id}
                style={[
                  styles.achievementItem,
                  {
                    backgroundColor: achievement.isUnlocked ? cardBgColor : 'rgba(0,0,0,0.1)',
                    opacity: achievement.isUnlocked ? 1 : 0.5,
                  },
                ]}
              >
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <View style={styles.achievementInfo}>
                  <Text
                    style={[styles.achievementTitle, { color: textColor }]}
                    numberOfLines={1}
                  >
                    {achievement.title}
                  </Text>
                  <Text style={styles.achievementDesc} numberOfLines={1}>
                    {achievement.description}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Tips */}
        <View style={[styles.tipsCard, { backgroundColor: cardBgColor }]}>
          <Icon name="bulb" size={24} color="#f59e0b" />
          <Text style={[styles.tipsText, { color: textColor }]}>
            💡 Tip: Use hints wisely and manage your health carefully in challenging levels!
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: textColor }]}>
            v1.0.0 • Made with ❤️
          </Text>
        </View>
      </ScrollView>

      <SettingsModal visible={showSettings} onClose={() => setShowSettings(false)} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  settingsButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginVertical: 12,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
    opacity: 0.7,
  },
  progressSection: {
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
  },
  progressText: {
    fontSize: 12,
    opacity: 0.7,
  },
  playButton: {
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  playButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quickStatsCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  quickStatsTitle: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  quickStatsContent: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  quickStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  quickStatLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  quickStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  achievementSection: {
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  achievementList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 12,
  },
  achievementIcon: {
    fontSize: 28,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  achievementDesc: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  tipsCard: {
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  tipsText: {
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    opacity: 0.6,
  },
});
