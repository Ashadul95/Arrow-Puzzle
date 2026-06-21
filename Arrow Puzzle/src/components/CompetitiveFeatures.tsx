import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { COLORS } from '../styles';

interface PowerUp {
  id: string;
  name: string;
  description: string;
  icon: string;
  cost: number;
  duration: number;
  effect: string;
}

interface MultiplayerInvite {
  id: string;
  playerId: string;
  playerName: string;
  playerAvatar?: string;
  timestamp: number;
}

const POWER_UPS: PowerUp[] = [
  {
    id: 'time_freeze',
    name: 'Time Freeze',
    description: 'Pause time for 30 seconds to plan your moves',
    icon: '⏸️',
    cost: 100,
    duration: 30000,
    effect: 'Freezes the game timer',
  },
  {
    id: 'undo_move',
    name: 'Undo Move',
    description: 'Undo your last 3 moves without penalty',
    icon: '↩️',
    cost: 50,
    duration: 0,
    effect: 'Allows 3 move undos',
  },
  {
    id: 'hint_boost',
    name: 'Hint Boost',
    description: 'Get 5 free hints instead of 2',
    icon: '💡',
    cost: 75,
    duration: 600000,
    effect: 'Increases hint limit to 5',
  },
  {
    id: 'shield',
    name: 'Shield',
    description: 'Protect from 2 wrong answers',
    icon: '🛡️',
    cost: 150,
    duration: 0,
    effect: 'Negates 2 wrong placements',
  },
  {
    id: 'slow_motion',
    name: 'Slow Motion',
    description: 'Game runs at 50% speed for better control',
    icon: '🐢',
    cost: 80,
    duration: 60000,
    effect: 'Reduces animation speed by 50%',
  },
];

const CompetitiveFeatures: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'powerups' | 'multiplayer' | 'tournaments' | 'challenges' | 'rewards'
  >('powerups');
  const [showPowerUpDetail, setShowPowerUpDetail] = useState(false);
  const [selectedPowerUp, setSelectedPowerUp] = useState<PowerUp | null>(null);
  const [coins, setCoins] = useState(500);
  const [userName, setUserName] = useState('Player123');
  const [showMultiplayerModal, setShowMultiplayerModal] = useState(false);

  const purchasePowerUp = (powerUp: PowerUp) => {
    if (coins >= powerUp.cost) {
      setCoins(coins - powerUp.cost);
      Alert.alert('Success', `Purchased ${powerUp.name}!`);
    } else {
      Alert.alert(
        'Insufficient Coins',
        `You need ${powerUp.cost - coins} more coins`
      );
    }
  };

  const PowerUpCard: React.FC<{ powerUp: PowerUp }> = ({ powerUp }) => (
    <TouchableOpacity
      style={styles.powerUpCard}
      onPress={() => {
        setSelectedPowerUp(powerUp);
        setShowPowerUpDetail(true);
      }}
    >
      <Text style={styles.powerUpIcon}>{powerUp.icon}</Text>
      <View style={styles.powerUpInfo}>
        <Text style={styles.powerUpName}>{powerUp.name}</Text>
        <Text style={styles.powerUpDesc} numberOfLines={2}>
          {powerUp.description}
        </Text>
      </View>
      <View style={styles.costBadge}>
        <Text style={styles.costText}>🪙 {powerUp.cost}</Text>
      </View>
    </TouchableOpacity>
  );

  const TournamentCard: React.FC<{
    name: string;
    prize: number;
    participants: number;
    endDate: string;
  }> = ({ name, prize, participants, endDate }) => (
    <TouchableOpacity style={styles.tournamentCard}>
      <View>
        <Text style={styles.tournamentName}>{name}</Text>
        <View style={styles.tournamentDetails}>
          <Text style={styles.detailText}>👥 {participants} players</Text>
          <Text style={styles.detailText}>📅 {endDate}</Text>
        </View>
      </View>
      <View style={styles.prizeBadge}>
        <Text style={styles.prizeText}>🏆</Text>
        <Text style={styles.prizeAmount}>{prize}</Text>
      </View>
    </TouchableOpacity>
  );

  const RewardCard: React.FC<{ title: string; amount: number; date: string }> = ({
    title,
    amount,
    date,
  }) => (
    <View style={styles.rewardCard}>
      <View>
        <Text style={styles.rewardTitle}>{title}</Text>
        <Text style={styles.rewardDate}>{date}</Text>
      </View>
      <Text style={styles.rewardAmount}>+{amount}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header with Coins */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>{userName}</Text>
          <Text style={styles.headerSubtitle}>Level 15 • Arena Rank #42</Text>
        </View>
        <View style={styles.coinDisplay}>
          <Text style={styles.coinIcon}>🪙</Text>
          <Text style={styles.coinAmount}>{coins}</Text>
        </View>
      </View>

      {/* Tab Navigation */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabContainer}
      >
        {[
          { id: 'powerups', label: 'Power-ups' },
          { id: 'multiplayer', label: 'Multiplayer' },
          { id: 'tournaments', label: 'Tournaments' },
          { id: 'challenges', label: 'Challenges' },
          { id: 'rewards', label: 'Rewards' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tabButton,
              activeTab === tab.id && styles.activeTabButton,
            ]}
            onPress={() =>
              setActiveTab(
                tab.id as
                  | 'powerups'
                  | 'multiplayer'
                  | 'tournaments'
                  | 'challenges'
                  | 'rewards'
              )
            }
          >
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.id && styles.activeTabLabel,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.content}>
        {activeTab === 'powerups' && (
          <View>
            <Text style={styles.sectionTitle}>Boost Your Game</Text>
            {POWER_UPS.map((powerUp) => (
              <PowerUpCard key={powerUp.id} powerUp={powerUp} />
            ))}
          </View>
        )}

        {activeTab === 'multiplayer' && (
          <View>
            <Text style={styles.sectionTitle}>Multiplayer Modes</Text>
            <TouchableOpacity
              style={styles.modeCard}
              onPress={() => setShowMultiplayerModal(true)}
            >
              <Text style={styles.modeIcon}>🎮</Text>
              <View style={styles.modeInfo}>
                <Text style={styles.modeName}>Real-time Duel</Text>
                <Text style={styles.modeDesc}>
                  Challenge a friend in real-time matches
                </Text>
              </View>
              <Text style={styles.modeArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modeCard}>
              <Text style={styles.modeIcon}>📊</Text>
              <View style={styles.modeInfo}>
                <Text style={styles.modeName}>Turn-Based Battle</Text>
                <Text style={styles.modeDesc}>
                  Take turns solving puzzles over days
                </Text>
              </View>
              <Text style={styles.modeArrow}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modeCard}>
              <Text style={styles.modeIcon}>👥</Text>
              <View style={styles.modeInfo}>
                <Text style={styles.modeName}>Team Arena</Text>
                <Text style={styles.modeDesc}>
                  Compete with your team against others
                </Text>
              </View>
              <Text style={styles.modeArrow}>→</Text>
            </TouchableOpacity>

            <View style={styles.statsSection}>
              <Text style={styles.sectionTitle}>Your Stats</Text>
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>15</Text>
                  <Text style={styles.statLabel}>Wins</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>8</Text>
                  <Text style={styles.statLabel}>Losses</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>65%</Text>
                  <Text style={styles.statLabel}>Win Rate</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'tournaments' && (
          <View>
            <Text style={styles.sectionTitle}>Active Tournaments</Text>
            <TournamentCard
              name="Weekend Challenge"
              prize={1000}
              participants={2430}
              endDate="Sun, 11:59 PM"
            />
            <TournamentCard
              name="Monthly Master"
              prize={5000}
              participants={8900}
              endDate="Jun 30, 11:59 PM"
            />
            <TournamentCard
              name="Speed Sprint"
              prize={500}
              participants={1200}
              endDate="Jun 23, 11:59 PM"
            />

            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>
              Past Tournaments
            </Text>
            <View style={styles.pastTournament}>
              <Text style={styles.pastName}>Weekly Royale</Text>
              <Text style={styles.pastRank}>🏅 Rank #127 / 5000 players</Text>
              <Text style={styles.pastReward}>Won: 250 coins</Text>
            </View>
          </View>
        )}

        {activeTab === 'challenges' && (
          <View>
            <Text style={styles.sectionTitle}>Current Challenges</Text>
            <View style={styles.challengeBox}>
              <View style={styles.challengeHeader}>
                <Text style={styles.challengeTitle}>⚡ Speed Master</Text>
                <Text style={styles.challengeDays}>3 days left</Text>
              </View>
              <Text style={styles.challengeDesc}>
                Complete 5 levels under 1 minute each
              </Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: '60%' }]} />
              </View>
              <Text style={styles.progressText}>3/5 completed</Text>
            </View>

            <View style={styles.challengeBox}>
              <View style={styles.challengeHeader}>
                <Text style={styles.challengeTitle}>🎯 Perfect Precision</Text>
                <Text style={styles.challengeDays}>5 days left</Text>
              </View>
              <Text style={styles.challengeDesc}>
                Complete 3 levels with no wrong moves
              </Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: '33%' }]} />
              </View>
              <Text style={styles.progressText}>1/3 completed</Text>
            </View>
          </View>
        )}

        {activeTab === 'rewards' && (
          <View>
            <Text style={styles.sectionTitle}>Recent Rewards</Text>
            <RewardCard title="Level 15 Milestone" amount={500} date="Today" />
            <RewardCard title="Weekly Quest" amount={300} date="Yesterday" />
            <RewardCard title="Achievement: Speed Demon" amount={200} date="2 days ago" />
            <RewardCard title="Daily Login Bonus" amount={100} date="3 days ago" />

            <Text style={[styles.sectionTitle, { marginTop: 24 }]}>
              Reward System
            </Text>
            <View style={styles.rewardInfo}>
              <View style={styles.rewardInfoRow}>
                <Text style={styles.rewardLabel}>Daily Login</Text>
                <Text style={styles.rewardValue}>+100 coins</Text>
              </View>
              <View style={styles.rewardInfoRow}>
                <Text style={styles.rewardLabel}>Complete Level</Text>
                <Text style={styles.rewardValue}>+10 coins</Text>
              </View>
              <View style={styles.rewardInfoRow}>
                <Text style={styles.rewardLabel}>Achievement</Text>
                <Text style={styles.rewardValue}>+50-500 coins</Text>
              </View>
              <View style={styles.rewardInfoRow}>
                <Text style={styles.rewardLabel}>Tournament Win</Text>
                <Text style={styles.rewardValue}>+100-5000 coins</Text>
              </View>
              <View style={styles.rewardInfoRow}>
                <Text style={styles.rewardLabel}>Referral Bonus</Text>
                <Text style={styles.rewardValue}>+500 coins</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Power-up Detail Modal */}
      <Modal
        visible={showPowerUpDetail}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPowerUpDetail(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedPowerUp && (
              <>
                <Text style={styles.modalIcon}>{selectedPowerUp.icon}</Text>
                <Text style={styles.modalTitle}>{selectedPowerUp.name}</Text>
                <Text style={styles.modalDesc}>{selectedPowerUp.description}</Text>
                <Text style={styles.modalEffect}>
                  <Text style={styles.effectLabel}>Effect: </Text>
                  {selectedPowerUp.effect}
                </Text>
                {selectedPowerUp.duration > 0 && (
                  <Text style={styles.durationText}>
                    Duration: {selectedPowerUp.duration / 1000}s
                  </Text>
                )}
                <TouchableOpacity
                  style={styles.buyButton}
                  onPress={() => {
                    purchasePowerUp(selectedPowerUp);
                    setShowPowerUpDetail(false);
                  }}
                >
                  <Text style={styles.buyButtonText}>
                    🪙 Buy for {selectedPowerUp.cost} coins
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setShowPowerUpDetail(false)}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Multiplayer Invite Modal */}
      <Modal
        visible={showMultiplayerModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMultiplayerModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Challenge a Friend</Text>
            <TextInput
              style={styles.friendInput}
              placeholder="Enter friend's username or ID"
              placeholderTextColor={COLORS.secondary}
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={() => {
                Alert.alert('Invite Sent!', 'Your friend will see the challenge.');
                setShowMultiplayerModal(false);
              }}
            >
              <Text style={styles.sendButtonText}>Send Challenge</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowMultiplayerModal(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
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
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  coinDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  coinIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  coinAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  tabContainer: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  activeTabButton: {
    backgroundColor: COLORS.primary,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },
  activeTabLabel: {
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
    marginTop: 8,
  },
  powerUpCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  powerUpIcon: {
    fontSize: 40,
    marginRight: 12,
  },
  powerUpInfo: {
    flex: 1,
  },
  powerUpName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  powerUpDesc: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  costBadge: {
    backgroundColor: COLORS.primary + '20',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  costText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  modeCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  modeIcon: {
    fontSize: 40,
    marginRight: 12,
  },
  modeInfo: {
    flex: 1,
  },
  modeName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  modeDesc: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  modeArrow: {
    fontSize: 20,
    color: COLORS.primary,
  },
  statsSection: {
    marginTop: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  tournamentCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.warning,
  },
  tournamentName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  tournamentDetails: {
    marginTop: 8,
  },
  detailText: {
    fontSize: 12,
    color: COLORS.secondary,
    marginBottom: 4,
  },
  prizeBadge: {
    backgroundColor: COLORS.warning + '20',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  prizeText: {
    fontSize: 20,
  },
  prizeAmount: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.warning,
    marginTop: 4,
  },
  pastTournament: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  pastName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  pastRank: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 6,
  },
  pastReward: {
    fontSize: 12,
    color: COLORS.success,
    marginTop: 6,
    fontWeight: '600',
  },
  challengeBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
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
  challengeDays: {
    fontSize: 12,
    color: COLORS.secondary,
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
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 11,
    color: COLORS.secondary,
  },
  rewardCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rewardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  rewardDate: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  rewardAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.success,
  },
  rewardInfo: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
  },
  rewardInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  rewardLabel: {
    fontSize: 12,
    color: COLORS.text,
  },
  rewardValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary,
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
    fontSize: 60,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalDesc: {
    fontSize: 14,
    color: COLORS.secondary,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalEffect: {
    fontSize: 13,
    color: COLORS.text,
    marginBottom: 12,
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  effectLabel: {
    fontWeight: 'bold',
  },
  durationText: {
    fontSize: 12,
    color: COLORS.secondary,
    marginBottom: 16,
  },
  buyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    width: '100%',
    alignItems: 'center',
  },
  buyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  closeButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '100%',
    alignItems: 'center',
  },
  closeButtonText: {
    color: COLORS.secondary,
    fontWeight: '600',
  },
  friendInput: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    color: COLORS.text,
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    width: '100%',
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default CompetitiveFeatures;
