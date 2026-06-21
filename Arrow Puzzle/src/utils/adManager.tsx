/**
 * adManager.ts — Production-ready Ad System (3 types)
 *
 * Currently uses a MOCK implementation that visually simulates ads.
 * To integrate real AdMob:
 *   1. Install: npx expo install react-native-google-mobile-ads
 *   2. Configure app.json with AdMob app ID
 *   3. Replace mock implementations below with real AdMob calls
 *   4. Replace AD_UNIT_IDS with your real production IDs
 *
 * Ad Types:
 *   1. Banner  — small persistent banner at bottom of screen
 *   2. Interstitial — full-screen ad between levels (every 3rd level)
 *   3. Rewarded — user watches ad to earn a reward (restore health, get coins)
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity,
  Animated, ViewStyle, Easing,
} from 'react-native';
import { useSettingsStore } from '../store';

// ─── Production Ad Unit IDs ───────────────────────────────────────────────────
// Replace with your real AdMob IDs from https://admob.google.com/
export const AD_UNIT_IDS = {
  BANNER:        'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
  INTERSTITIAL:  'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
  REWARDED:      'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
};

// Google test IDs (use during development)
export const TEST_AD_UNIT_IDS = {
  BANNER:        'ca-app-pub-3940256099942544/6300978111',
  INTERSTITIAL:  'ca-app-pub-3940256099942544/1033173712',
  REWARDED:      'ca-app-pub-3940256099942544/5224354917',
};

// ─── Helper ───────────────────────────────────────────────────────────────────
export function isAdsRemoved(): boolean {
  return useSettingsStore.getState().adsRemoved;
}

// ─── 1. Banner Ad ─────────────────────────────────────────────────────────────
interface BannerAdProps { style?: ViewStyle }

export const BannerAd: React.FC<BannerAdProps> = ({ style }) => {
  if (isAdsRemoved()) return null;
  return (
    <View style={[bannerStyles.container, style]}>
      <Text style={bannerStyles.adTag}>AD</Text>
      <Text style={bannerStyles.text}>🎮  Arrow Puzzle Pro — Remove Ads Forever  ›</Text>
    </View>
  );
};

const bannerStyles = StyleSheet.create({
  container: {
    width: '100%',
    height: 50,
    backgroundColor: '#F0F4FF',
    borderTopWidth: 1,
    borderTopColor: '#CBD5E1',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  adTag: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 3,
    letterSpacing: 0.5,
  },
  text: { fontSize: 13, color: '#64748B', flex: 1 },
});

// ─── 2. Interstitial Ad ───────────────────────────────────────────────────────
// Used between levels. Shows a full-screen ad with a countdown skip timer.

interface InterstitialAdModalProps {
  visible: boolean;
  onClose: () => void;
}

export const InterstitialAdModal: React.FC<InterstitialAdModalProps> = ({ visible, onClose }) => {
  const [countdown, setCountdown] = useState(5);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    setCountdown(5);
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 5000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
    const t = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(t); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [visible]);

  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Modal visible={visible} animationType="fade" transparent={false} onRequestClose={() => countdown === 0 && onClose()}>
      <View style={interStyles.root}>
        {/* Skip button */}
        <TouchableOpacity
          style={[interStyles.skipBtn, countdown > 0 && interStyles.skipDisabled]}
          onPress={countdown === 0 ? onClose : undefined}
          disabled={countdown > 0}
        >
          <Text style={interStyles.skipTxt}>
            {countdown > 0 ? `Skip in ${countdown}s` : 'Skip  ✕'}
          </Text>
        </TouchableOpacity>

        {/* Ad placeholder content */}
        <View style={interStyles.adContent}>
          <Text style={interStyles.adLabel}>ADVERTISEMENT</Text>
          <Text style={interStyles.bigIcon}>🎯</Text>
          <Text style={interStyles.adTitle}>Arrow Puzzle Pro</Text>
          <Text style={interStyles.adBody}>Remove ads & unlock premium levels{`\n`}for just $1.99 — one-time purchase!</Text>
          <View style={interStyles.ctaBtn}>
            <Text style={interStyles.ctaTxt}>Learn More</Text>
          </View>
        </View>

        {/* Progress bar */}
        <View style={interStyles.progressBar}>
          <Animated.View style={[interStyles.progressFill, { width: barWidth }]} />
        </View>
      </View>
    </Modal>
  );
};

const interStyles = StyleSheet.create({
  root:         { flex: 1, backgroundColor: '#1B2870', justifyContent: 'center', alignItems: 'center' },
  skipBtn:      { position: 'absolute', top: 52, right: 20, backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, zIndex: 10 },
  skipDisabled: { opacity: 0.6 },
  skipTxt:      { color: '#fff', fontSize: 14, fontWeight: '600' },
  adContent:    { alignItems: 'center', paddingHorizontal: 40 },
  adLabel:      { color: '#94A3B8', fontSize: 10, fontWeight: '700', letterSpacing: 2, marginBottom: 20 },
  bigIcon:      { fontSize: 80, marginBottom: 16 },
  adTitle:      { color: '#fff', fontSize: 28, fontWeight: '900', marginBottom: 10, textAlign: 'center' },
  adBody:       { color: '#CBD5E1', fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: 28 },
  ctaBtn:       { backgroundColor: '#3B82F6', paddingHorizontal: 32, paddingVertical: 14, borderRadius: 28 },
  ctaTxt:       { color: '#fff', fontSize: 16, fontWeight: '700' },
  progressBar:  { position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, backgroundColor: 'rgba(255,255,255,0.2)' },
  progressFill: { height: '100%', backgroundColor: '#3B82F6' },
});

// ─── 3. Rewarded Ad ───────────────────────────────────────────────────────────
// User must watch the FULL 5-second ad to claim reward.

interface RewardedAdModalProps {
  visible   : boolean;
  title     : string;         // e.g. "Watch Ad to Restore Lives"
  rewardText: string;         // e.g. "You'll receive 3 lives back"
  onRewarded: () => void;
  onDismiss : () => void;
}

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  visible, title, rewardText, onRewarded, onDismiss,
}) => {
  const [phase, setPhase]       = useState<'confirm' | 'watching' | 'done'>('confirm');
  const [countdown, setCountdown] = useState(5);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) { setPhase('confirm'); setCountdown(5); }
  }, [visible]);

  function startWatching() {
    setPhase('watching');
    setCountdown(5);
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1, duration: 5000,
      easing: Easing.linear, useNativeDriver: false,
    }).start(() => setPhase('done'));
    const t = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(t); return 0; }
        return c - 1;
      });
    }, 1000);
  }

  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={rwStyles.overlay}>
        <View style={rwStyles.card}>
          {phase === 'confirm' && (
            <>
              <Text style={rwStyles.icon}>🎬</Text>
              <Text style={rwStyles.title}>{title}</Text>
              <Text style={rwStyles.body}>{rewardText}</Text>
              <TouchableOpacity style={rwStyles.btn} onPress={startWatching}>
                <Text style={rwStyles.btnTxt}>Watch Ad (5s)</Text>
              </TouchableOpacity>
              <TouchableOpacity style={rwStyles.cancelBtn} onPress={onDismiss}>
                <Text style={rwStyles.cancelTxt}>No Thanks</Text>
              </TouchableOpacity>
            </>
          )}

          {phase === 'watching' && (
            <>
              <Text style={rwStyles.icon}>📺</Text>
              <Text style={rwStyles.title}>Arrow Puzzle Pro</Text>
              <Text style={rwStyles.body}>🎯 Remove all ads forever{'\n'}for one low price!</Text>
              <Text style={rwStyles.countdownTxt}>{countdown}</Text>
              <View style={rwStyles.progressBg}>
                <Animated.View style={[rwStyles.progressFill, { width: barWidth }]} />
              </View>
              <Text style={rwStyles.watchHint}>Watch the full ad to earn your reward</Text>
            </>
          )}

          {phase === 'done' && (
            <>
              <Text style={rwStyles.icon}>🎁</Text>
              <Text style={rwStyles.title}>Reward Earned!</Text>
              <Text style={rwStyles.body}>{rewardText}</Text>
              <TouchableOpacity style={rwStyles.btn} onPress={() => { setPhase('confirm'); onRewarded(); }}>
                <Text style={rwStyles.btnTxt}>Claim Reward  ✓</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

const rwStyles = StyleSheet.create({
  overlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  card:         { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingBottom: 44, alignItems: 'center' },
  icon:         { fontSize: 60, marginBottom: 12 },
  title:        { fontSize: 22, fontWeight: '800', color: '#1B2870', marginBottom: 8, textAlign: 'center' },
  body:         { fontSize: 15, color: '#475569', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  btn:          { backgroundColor: '#3B82F6', paddingHorizontal: 40, paddingVertical: 14, borderRadius: 28, minWidth: 220, alignItems: 'center', marginBottom: 12 },
  btnTxt:       { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelBtn:    { paddingVertical: 10 },
  cancelTxt:    { color: '#94A3B8', fontSize: 14 },
  countdownTxt: { fontSize: 56, fontWeight: '900', color: '#1B2870', marginBottom: 12 },
  progressBg:   { width: '100%', height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, marginBottom: 12, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#3B82F6', borderRadius: 4 },
  watchHint:    { color: '#94A3B8', fontSize: 12, textAlign: 'center' },
});

// ─── Frequency helper ─────────────────────────────────────────────────────────
/** Returns true if an interstitial should be shown after completing this level */
export function shouldShowInterstitial(levelNumber: number): boolean {
  if (isAdsRemoved()) return false;
  return levelNumber >= 3 && levelNumber % 3 === 0;
}

// ─── Coin reward amounts ──────────────────────────────────────────────────────
export const COIN_REWARDS = {
  PER_SEGMENT_CLEARED : 2,    // each arrow cleared
  LEVEL_COMPLETE      : 10,   // bonus on level complete
  PERFECT_BONUS       : 15,   // full health remaining
  HINT_NOT_USED       : 5,    // each unused hint
  WATCH_REWARDED_AD   : 30,   // watch a rewarded ad for coins
  DAILY_STREAK_3      : 20,   // 3-day streak bonus
};

export const COIN_COSTS = {
  EXTRA_HINT  : 20,
  EXTRA_LIFE  : 50,
  SKIP_LEVEL  : 150,
};
