import React, { useCallback, useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { useGameStore } from '../store';
import { COLORS, SIZES } from '../styles';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
  progress?: number;
  maxProgress?: number;
}

interface DailyChallenge {
  id: string;
  type: 'speed' | 'moves' | 'combo';
  title: string;
  description: string;
  reward: number;
  isCompleted: boolean;
  progress: number;
  maxProgress: number;
}

interface Leaderboard {
  rank: number;
  playerName: string;
  score: number;
  completedLevels: number;
  bestTime?: number;
}

const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_move',
    title: 'First Step',
    description: 'Complete your first arrow puzzle',
    icon: '🎯',
    unlocked: false,
  },
  {
    id: 'level_10',
    title: 'Puzzle Master',
    description: 'Complete 10 levels',
    icon: '⭐',
    unlocked: false,
  },
  {
    id: 'level_50',
    title: 'Expert Solver',
    description: 'Complete 50 levels',
    icon: '👑',
    unlocked: false,
  },
  {
    id: 'perfect_game',
    title: 'Perfect Match',
    description: 'Complete a level without any mistakes',
    icon: '✨',
    unlocked: false,
  },
  {
    id: 'speed_demon',
    title: 'Speed Demon',
    description: 'Complete a level in under 30 seconds',
    icon: '⚡',
    unlocked: false,
  },
  {
    id: 'combo_master',
    title: 'Combo Master',
    description: 'Get a 10-move combo',
    icon: '🔥',
    unlocked: false,
  },
  {
    id: 'hint_master',
    title: 'Smart Solver',
    description: 'Complete 20 levels using hints strategically',
    icon: '💡',
    unlocked: false,
  },
  {
    id: 'collector',
    title: 'Star Collector',
    description: 'Earn 100 stars',
    icon: '⭐⭐⭐',
    unlocked: false,
  },
  {
    id: 'weekend_warrior',
    title: 'Weekend Warrior',
    description: 'Play 50 games in one week',
    icon: '💪',
    unlocked: false,
  },
  {
    id: 'night_owl',
    title: 'Night Owl',
    description: 'Complete a level between 10 PM and 6 AM',
    icon: '🌙',
    unlocked: false,
  },
];

const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'daily_1',
    type: 'speed',
    title: 'Speed Run',
    description: 'Complete 3 levels in under 2 minutes',
    reward: 50,
    isCompleted: false,
    progress: 0,
    maxProgress: 3,
  },
  {
    id: 'daily_2',
    type: 'moves',
    title: 'Precision Master',
    description: 'Complete 5 levels with minimal moves',
    reward: 75,
    isCompleted: false,
    progress: 0,
    maxProgress: 5,
  },
  {
    id: 'daily_3',
    type: 'combo',
    title: 'Combo King',
    description: 'Get 3 perfect combos',
    reward: 100,
    isCompleted: false,
    progress: 0,
    maxProgress: 3,
  },
];

const GamificationScreen: React.FC = () => {
  const store = useGameStore();
  const [achievements, setAchievements] = useState<Achievement[]>(ACHIEVEMENTS);
  const [dailyChallenges, setDailyChallenges] = useState<DailyChallenge[]>(
    DAILY_CHALLENGES
  );
  const [selectedTab, setSelectedTab] = useState<
    'achievements' | 'challenges' | 'stats' | 'leaderboard'
  >('achievements');
  const [showAchievementDetail, setShowAchievementDetail] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  // Calculate statistics
  const completedCount = Array.isArray(store.completedLevels) ? store.completedLevels.length : 0;
  const totalScore = completedCount * 10 + store.score;
  const winRate = completedCount > 0 ? '100' : '0';

  const AchievementCard: React.FC<{ achievement: Achievement }> = ({
    achievement,
  }) => (
    <TouchableOpacity
      style={[
        styles.achievementCard,
        !achievement.unlocked && styles.lockedCard,
      ]}
      onPress={() => {
        setSelectedAchievement(achievement);
        setShowAchievementDetail(true);
      }}
    >
      <Text style={styles.achievementIcon}>{achievement.icon}</Text>
      <View style={styles.achievementInfo}>
        <Text
          style={[
            styles.achievementTitle,
            !achievement.unlocked && styles.lockedText,
          ]}
        >
          {achievement.title}
        </Text>
        <Text style={styles.achievementDesc}>{achievement.description}</Text>
        {achievement.unlocked && achievement.unlockedAt && (
          <Text style={styles.unlockedDate}>
            Unlocked: {new Date(achievement.unlockedAt).toLocaleDateString()}
          </Text>
        )}
      </View>
      {!achievement.unlocked && (
        <Text style={styles.lockIcon}>🔒</Text>
      )}
    </TouchableOpacity>
  );

  const ChallengeCard: React.FC<{ challenge: DailyChallenge }> = ({
    challenge,
  }) => (
    <View
      style={[
        styles.challengeCard,
        challenge.isCompleted && styles.completedChallenge,
      ]}
    >
      <View style={styles.challengeHeader}>
        <Text style={styles.challengeTitle}>{challenge.title}</Text>
        <Text style={styles.challengeReward}>+{challenge.reward} XP</Text>
      </View>
      <Text style={styles.challengeDesc}>{challenge.description}</Text>
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${(challenge.progress / challenge.maxProgress) * 100}%`,
            },
          ]}
        />
      </View>
      <Text style={styles.progressText}>
        {challenge.progress}/{challenge.maxProgress}
      </Text>
    </View>
  );

  const StatsCard: React.FC<{ label: string; value: string | number }> = ({
    label,
    value,
  }) => (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <View style={styles.tabBar}>
        {['achievements', 'challenges', 'stats', 'leaderboard'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              selectedTab === tab && styles.activeTab,
            ]}
            onPress={() =>
              setSelectedTab(
                tab as 'achievements' | 'challenges' | 'stats' | 'leaderboard'
              )
            }
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === tab && styles.activeTabText,
              ]}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content}>
        {selectedTab === 'achievements' && (
          <View>
            <Text style={styles.sectionTitle}>
              Achievements ({achievements.filter(a => a.unlocked).length}/{achievements.length})
            </Text>
            {achievements.map((achievement) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
              />
            ))}
          </View>
        )}

        {selectedTab === 'challenges' && (
          <View>
            <Text style={styles.sectionTitle}>Daily Challenges</Text>
            <Text style={styles.refreshNote}>Reset daily at 12:00 AM</Text>
            {dailyChallenges.map((challenge) => (
              <ChallengeCard key={challenge.id} challenge={challenge} />
            ))}
          </View>
        )}

        {selectedTab === 'stats' && (
          <View>
            <Text style={styles.sectionTitle}>Your Statistics</Text>
            <View style={styles.statsGrid}>
              <StatsCard label="Total Score" value={totalScore} />
              <StatsCard label="Levels Completed" value={completedCount} />
              <StatsCard label="Stars Earned" value={store.score} />
              <StatsCard label="Win Rate" value={`${winRate}%`} />
              <StatsCard label="Total Games" value={completedCount} />
              <StatsCard label="Current Streak" value={0} />
            </View>

            <Text style={styles.sectionTitle}>Player Title</Text>
            <View style={styles.titleCard}>
              <Text style={styles.titleText}>
                {completedCount >= 50
                  ? '👑 Grandmaster'
                  : completedCount >= 20
                  ? '⭐ Expert'
                  : completedCount >= 10
                  ? '🎯 Intermediate'
                  : '🌱 Beginner'}
              </Text>
            </View>
          </View>
        )}

        {selectedTab === 'leaderboard' && (
          <View>
            <Text style={styles.sectionTitle}>Global Leaderboard</Text>
            <Text style={styles.leaderboardNote}>
              (Coming Soon - Connect to play online)
            </Text>
            <View style={styles.leaderboardPlaceholder}>
              <Text style={styles.placeholderText}>
                Play online to compete globally!
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Achievement Detail Modal */}
      <Modal
        visible={showAchievementDetail}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAchievementDetail(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedAchievement && (
              <>
                <Text style={styles.modalIcon}>
                  {selectedAchievement.icon}
                </Text>
                <Text style={styles.modalTitle}>
                  {selectedAchievement.title}
                </Text>
                <Text style={styles.modalDescription}>
                  {selectedAchievement.description}
                </Text>
                {selectedAchievement.unlocked ? (
                  <Text style={styles.unlockedMessage}>
                    ✓ Unlocked on{' '}
                    {new Date(
                      selectedAchievement.unlockedAt || 0
                    ).toLocaleDateString()}
                  </Text>
                ) : (
                  <Text style={styles.lockedMessage}>
                    🔒 Keep playing to unlock
                  </Text>
                )}
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setShowAchievementDetail(false)}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingTop: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  activeTabText: {
    color: COLORS.primary,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
    marginTop: 16,
  },
  achievementCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
  },
  lockedCard: {
    opacity: 0.6,
    backgroundColor: COLORS.secondary + '20',
  },
  achievementIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  lockedText: {
    color: COLORS.secondary,
  },
  achievementDesc: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  unlockedDate: {
    fontSize: 11,
    color: COLORS.success,
    marginTop: 4,
    fontStyle: 'italic',
  },
  lockIcon: {
    fontSize: 20,
  },
  challengeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
  },
  completedChallenge: {
    borderLeftColor: COLORS.success,
    opacity: 0.7,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  challengeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  challengeReward: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.warning,
    backgroundColor: COLORS.warning + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  challengeDesc: {
    fontSize: 12,
    color: COLORS.secondary,
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    marginBottom: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 11,
    color: COLORS.secondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  titleCard: {
    backgroundColor: COLORS.primary + '20',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  titleText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  refreshNote: {
    fontSize: 12,
    color: COLORS.secondary,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  leaderboardNote: {
    fontSize: 12,
    color: COLORS.secondary,
    marginBottom: 12,
  },
  leaderboardPlaceholder: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 14,
    color: COLORS.secondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    width: '80%',
    alignItems: 'center',
  },
  modalIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    color: COLORS.secondary,
    marginBottom: 16,
    textAlign: 'center',
  },
  unlockedMessage: {
    fontSize: 14,
    color: COLORS.success,
    marginBottom: 16,
  },
  lockedMessage: {
    fontSize: 14,
    color: COLORS.secondary,
    marginBottom: 16,
  },
  closeButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default GamificationScreen;
