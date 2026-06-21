/**
 * GameScreen — Arrow Puzzle
 *
 * CORRECT MECHANIC:
 *  • Arrows are placed on a grid forming a recognisable SHAPE (Car, Rocket…).
 *  • An arrow is FREE if its entire path to the grid edge is unobstructed.
 *  • Tap FREE  arrow → it slides off → a dot marks its former cell.
 *  • Tap BLOCKED arrow → flash red → health − 1 → if health = 0 → game over.
 *  • Level complete when all arrows have exited.
 *
 * NEW FEATURES vs previous build:
 *  • Pinch-to-zoom via react-native-gesture-handler (+ zoom +/- buttons)
 *  • Dot left behind at freed positions (no dots initially)
 *  • Status bar colour matches screen background
 *  • No grid dots — background is clean
 *  • Each arrow is a clear SVG directional arrow (shaft + filled head)
 *  • Test ad is shown in dev mode (mock interstitial/rewarded)
 */
import React, {
  useState, useCallback, useEffect, useRef, useMemo,
} from 'react';
import {
  View, Text, StyleSheet, Dimensions, SafeAreaView,
  TouchableOpacity, ScrollView, Animated, Alert, Share,
  StatusBar, Platform,
} from 'react-native';
import Svg, { Line, Polygon, Circle, G } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { useGameStore, useSettingsStore, useAchievementStore } from '../store';
import { LEVELS, isFree, type LevelDef, type ArrowDef, type Dir } from '../data/levels';
import { SettingsModal } from './SettingsModal';
import {
  BannerAd, InterstitialAdModal, RewardedAdModal,
  shouldShowInterstitial, COIN_REWARDS, COIN_COSTS,
} from '../utils/adManager';

const { width: SW, height: SH } = Dimensions.get('window');

// ─── Sound assets ──────────────────────────────────────────────────────────────
const SND: Record<string, any> = {
  move    : require('../../assets/sounds/move.mp3'),
  success : require('../../assets/sounds/success.mp3'),
  error   : require('../../assets/sounds/error.mp3'),
  complete: require('../../assets/sounds/level_complete.mp3'),
  hint    : require('../../assets/sounds/hint.mp3'),
  click   : require('../../assets/sounds/click.mp3'),
};

// ─── Clamp ─────────────────────────────────────────────────────────────────────
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ─── Arrow shape rendered inside a CELL×CELL SVG (position handled by parent) ──
function ArrowShape({ dir, size, color }: { dir: Dir; size: number; color: string }) {
  const cx = size / 2, cy = size / 2;
  const hs = size * 0.30;  // half shaft length
  const hw = size * 0.14;  // arrowhead half-width
  const al = size * 0.20;  // arrowhead length
  const sw = Math.max(1.5, size * 0.085);

  let x1: number, y1: number, x2: number, y2: number, pts: string;
  switch (dir) {
    case 'R':
      [x1, y1, x2, y2] = [cx - hs, cy, cx + hs, cy];
      pts = `${x2},${y2} ${x2-al},${y2-hw} ${x2-al},${y2+hw}`;
      break;
    case 'L':
      [x1, y1, x2, y2] = [cx + hs, cy, cx - hs, cy];
      pts = `${x2},${y2} ${x2+al},${y2-hw} ${x2+al},${y2+hw}`;
      break;
    case 'U':
      [x1, y1, x2, y2] = [cx, cy + hs, cx, cy - hs];
      pts = `${x2},${y2} ${x2-hw},${y2+al} ${x2+hw},${y2+al}`;
      break;
    default: // D
      [x1, y1, x2, y2] = [cx, cy - hs, cx, cy + hs];
      pts = `${x2},${y2} ${x2-hw},${y2-al} ${x2+hw},${y2-al}`;
  }

  return (
    <G>
      <Line x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={color} strokeWidth={sw} strokeLinecap="round" />
      <Polygon points={pts} fill={color} />
    </G>
  );
}

// ─── Arrow state ───────────────────────────────────────────────────────────────
type AState = 'idle' | 'error' | 'exiting';
interface ActiveArrow extends ArrowDef { state: AState }

function initArrows(lvl: LevelDef): ActiveArrow[] {
  return lvl.arrows.map(a => ({ ...a, state: 'idle' }));
}

// ─── Main screen ───────────────────────────────────────────────────────────────
export const GameScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  // Store
  const currentLevel    = useGameStore(s => s.currentLevel);
  const addScore        = useGameStore(s => s.addScore);
  const completeLevel   = useGameStore(s => s.completeLevel);
  const earnCoins       = useGameStore(s => s.earnCoins);
  const spendCoins      = useGameStore(s => s.spendCoins);
  const coins           = useGameStore(s => s.coins);
  const updateStreak    = useGameStore(s => s.updateStreak);
  const unlockAchievement = useAchievementStore(s => s.unlockAchievement);

  const lvl = useMemo<LevelDef>(
    () => LEVELS[Math.max(0, (currentLevel - 1) % LEVELS.length)],
    [currentLevel],
  );

  // ── Constants ──────────────────────────────────────────────────────────────
  const BASE_CELL = 28;
  const MIN_ZOOM  = 0.35;
  const MAX_ZOOM  = 3.0;
  const ZOOM_STEP = 0.25;
  const PAD       = 16;

  // Auto-fit zoom so the entire shape is visible at first render
  const fitZoom = useMemo(() => {
    const zW = (SW - 48) / (lvl.cols * BASE_CELL);
    const zH = (SH * 0.50) / (lvl.rows * BASE_CELL);
    return parseFloat(Math.min(1.2, Math.max(MIN_ZOOM, Math.min(zW, zH))).toFixed(2));
  }, [lvl]);

  // ── Animation maps (one ValueXY + Value per arrow) ─────────────────────────
  const animMap = useRef<Map<string, Animated.ValueXY>>(
    new Map(lvl.arrows.map(a => [a.id, new Animated.ValueXY({ x: 0, y: 0 })])),
  );
  const opacMap = useRef<Map<string, Animated.Value>>(
    new Map(lvl.arrows.map(a => [a.id, new Animated.Value(1)])),
  );

  // ── State ──────────────────────────────────────────────────────────────────
  const [zoom,         setZoom]         = useState(() => fitZoom);
  const [activeArrows, setActiveArrows] = useState<ActiveArrow[]>(() => initArrows(lvl));
  const [freedDots,    setFreedDots]    = useState<{ col: number; row: number }[]>([]);
  const [lives,        setLives]        = useState(3);
  const [hints,        setHints]        = useState(3);
  const [showDone,     setShowDone]     = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showInter,    setShowInter]    = useState(false);
  const [showRewarded, setShowRewarded] = useState(false);
  const [coinsEarned,  setCoinsEarned]  = useState(0);
  const [streakDone,   setStreakDone]   = useState(false);

  // Derived geometry
  const CELL   = BASE_CELL * zoom;
  const GRID_W = PAD * 2 + lvl.cols * CELL;
  const GRID_H = PAD * 2 + lvl.rows * CELL;

  // ── Ref to avoid stale closures in handleTap ────────────────────────────────
  const activeArrowsRef = useRef<ActiveArrow[]>([]);
  useEffect(() => { activeArrowsRef.current = activeArrows; }, [activeArrows]);

  // ── Sound refs ─────────────────────────────────────────────────────────────
  const sfx = useRef<Record<string, Audio.Sound | null>>({});
  useEffect(() => {
    let alive = true;
    Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true, shouldDuckAndroid: true, staysActiveInBackground: false }).catch(() => {});
    (async () => {
      for (const [key, src] of Object.entries(SND)) {
        try {
          const { sound } = await Audio.Sound.createAsync(src, { volume: 1 });
          if (alive) sfx.current[key] = sound;
        } catch { /* ignore */ }
      }
    })();
    return () => {
      alive = false;
      Object.values(sfx.current).forEach(s => s?.unloadAsync().catch(() => {}));
      sfx.current = {};
    };
  }, []);

  // ── Reset when level changes ───────────────────────────────────────────────
  useEffect(() => {
    // Rebuild animation maps for new level
    const newAnim = new Map<string, Animated.ValueXY>();
    const newOpac = new Map<string, Animated.Value>();
    lvl.arrows.forEach(a => {
      newAnim.set(a.id, new Animated.ValueXY({ x: 0, y: 0 }));
      newOpac.set(a.id, new Animated.Value(1));
    });
    animMap.current = newAnim;
    opacMap.current = newOpac;

    setActiveArrows(initArrows(lvl));
    setFreedDots([]);
    setLives(3);
    setHints(3);
    setShowDone(false);
    setShowGameOver(false);
    setCoinsEarned(0);
    setZoom(fitZoom);
  }, [currentLevel]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const play = useCallback(async (key: string) => {
    const { soundEnabled, soundVolume } = useSettingsStore.getState();
    if (!soundEnabled) return;
    try {
      const s = sfx.current[key];
      if (s) { await s.setVolumeAsync(soundVolume); await s.replayAsync(); }
    } catch { /* ignore */ }
  }, []);

  const vibe = useCallback(async (t: 'light' | 'medium' | 'success' | 'error') => {
    if (!useSettingsStore.getState().vibrationEnabled) return;
    try {
      switch (t) {
        case 'light':   return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        case 'medium':  return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        case 'success': return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        case 'error':   return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch { /* ignore */ }
  }, []);

  // ── Streak update ──────────────────────────────────────────────────────────
  const fireStreak = useCallback(() => {
    if (!streakDone) { updateStreak(); setStreakDone(true); }
  }, [streakDone, updateStreak]);

  // ── Win handler ────────────────────────────────────────────────────────────
  const handleWin = useCallback((remainingLives: number, totalArrows: number) => {
    play('complete'); vibe('success');
    const perfect = remainingLives === 3;
    const earned  = totalArrows * COIN_REWARDS.PER_SEGMENT_CLEARED
      + COIN_REWARDS.LEVEL_COMPLETE
      + (perfect ? COIN_REWARDS.PERFECT_BONUS : 0)
      + hints * COIN_REWARDS.HINT_NOT_USED;
    setCoinsEarned(earned);
    earnCoins(earned);
    addScore(100 + remainingLives * 50);
    completeLevel();

    const total = useGameStore.getState().totalCoinsEarned;
    if (currentLevel === 1)  unlockAchievement('first-win');
    if (currentLevel >= 10)  unlockAchievement('level-10');
    if (currentLevel >= 50)  unlockAchievement('level-50');
    if (perfect)             unlockAchievement('perfect');
    if (total >= 100)        unlockAchievement('coins-100');

    // Rate prompt at level 10
    if (currentLevel === 10 && !useSettingsStore.getState().hasRatedApp) {
      setTimeout(() => Alert.alert(
        '⭐ Enjoying Arrow Puzzle?',
        'Leave a quick review!',
        [{ text: 'Not Now', style: 'cancel' },
         { text: 'Rate App  ⭐', onPress: () => useSettingsStore.getState().markAppRated() }],
      ), 800);
    }

    if (shouldShowInterstitial(currentLevel)) {
      setTimeout(() => setShowInter(true), 600);
    } else {
      setShowDone(true);
    }
  }, [play, vibe, hints, earnCoins, addScore, completeLevel, currentLevel, unlockAchievement]);

  // ── Reset ──────────────────────────────────────────────────────────────────
  const resetLevel = useCallback(() => {
    // Rebuild animation maps
    const newAnim = new Map<string, Animated.ValueXY>();
    const newOpac = new Map<string, Animated.Value>();
    lvl.arrows.forEach(a => {
      newAnim.set(a.id, new Animated.ValueXY({ x: 0, y: 0 }));
      newOpac.set(a.id, new Animated.Value(1));
    });
    animMap.current = newAnim;
    opacMap.current = newOpac;

    setActiveArrows(initArrows(lvl));
    setFreedDots([]);
    setLives(3);
    setHints(3);
    setShowDone(false);
    setShowGameOver(false);
    setCoinsEarned(0);
    play('click'); vibe('light');
  }, [lvl, play, vibe]);

  // ── Arrow tap (with slide-off animation) ────────────────────────────────────
  const handleTap = useCallback((id: string) => {
    if (showDone || showGameOver) return;

    const cur = activeArrowsRef.current;
    const arrow = cur.find(a => a.id === id);
    if (!arrow || arrow.state !== 'idle') return;

    fireStreak();

    const activeDefs: ArrowDef[] = cur
      .filter(a => a.state !== 'exiting')
      .map(({ id: aid, col, row, dir }) => ({ id: aid, col, row, dir }));

    const free = isFree(
      { id: arrow.id, col: arrow.col, row: arrow.row, dir: arrow.dir },
      activeDefs,
    );

    if (free) {
      // ✅ Arrow is FREE — animate it sliding in its direction
      play('success'); vibe('medium');

      const dist = Math.max(SW, SH) * 1.6;
      const [toX, toY] =
        arrow.dir === 'R' ? [dist,  0] :
        arrow.dir === 'L' ? [-dist, 0] :
        arrow.dir === 'D' ? [0,  dist] :
                            [0, -dist];

      const transAnim = animMap.current.get(id);
      const opacAnim  = opacMap.current.get(id);
      if (transAnim && opacAnim) {
        Animated.parallel([
          Animated.timing(transAnim, {
            toValue: { x: toX, y: toY }, duration: 380, useNativeDriver: true,
          }),
          Animated.timing(opacAnim, {
            toValue: 0, duration: 280, useNativeDriver: true,
          }),
        ]).start();
      }

      // Mark as exiting so it can't be tapped again
      setActiveArrows(prev =>
        prev.map(a => a.id === id ? { ...a, state: 'exiting' as AState } : a),
      );

      // After animation: drop from active list, place dot, check win
      setTimeout(() => {
        setFreedDots(d => [...d, { col: arrow.col, row: arrow.row }]);
        setActiveArrows(p => {
          const updated = p.filter(a => a.id !== id);
          if (updated.length === 0) {
            setTimeout(() =>
              setLives(l => { handleWin(l, lvl.arrows.length); return l; })
            , 150);
          }
          return updated;
        });
      }, 420);

    } else {
      // ❌ Wrong tap — flash red
      play('error'); vibe('error');
      setActiveArrows(prev =>
        prev.map(a => a.id === id ? { ...a, state: 'error' as AState } : a),
      );
      setTimeout(() => {
        setActiveArrows(p =>
          p.map(a => a.id === id ? { ...a, state: 'idle' as AState } : a),
        );
      }, 400);
      setLives(l => {
        const nl = l - 1;
        if (nl <= 0) setTimeout(() => setShowGameOver(true), 450);
        return nl;
      });
    }
  }, [showDone, showGameOver, lvl, play, vibe, handleWin, fireStreak]);

  // ── Hint ───────────────────────────────────────────────────────────────────
  const handleHint = useCallback(() => {
    if (hints <= 0 && !spendCoins(COIN_COSTS.EXTRA_HINT)) {
      Alert.alert('No Hints', `You need ${COIN_COSTS.EXTRA_HINT} coins to buy a hint.`);
      return;
    }
    if (hints > 0) setHints(h => h - 1);
    play('hint'); vibe('light');
    // Find any free arrow and flash it green briefly
    const freeArrow = activeArrows.find(a => a.state === 'idle' && isFree(
      { id: a.id, col: a.col, row: a.row, dir: a.dir },
      activeArrows.map(({ id, col, row, dir }) => ({ id, col, row, dir })),
    ));
    if (freeArrow) {
      setActiveArrows(p => p.map(a => a.id === freeArrow.id ? { ...a, state: 'exiting' as AState } : a));
      setTimeout(() => {
        setActiveArrows(p => p.map(a => a.id === freeArrow.id ? { ...a, state: 'idle' as AState } : a));
      }, 1200);
    }
  }, [hints, activeArrows, spendCoins, play, vibe]);

  // ── Zoom ───────────────────────────────────────────────────────────────────
  const zoomIn  = () => setZoom(z => clamp(z + ZOOM_STEP, MIN_ZOOM, MAX_ZOOM));
  const zoomOut = () => setZoom(z => clamp(z - ZOOM_STEP, MIN_ZOOM, MAX_ZOOM));

  // ── Share ──────────────────────────────────────────────────────────────────
  const shareLevel = () => Share.share({
    message: `🎯 Cleared Level ${currentLevel} "${lvl.name}" in Arrow Puzzle! Can you beat it?`,
  }).catch(() => {});

  // ── Arrow color ────────────────────────────────────────────────────────────
  function arrowColor(st: AState): string {
    if (st === 'error') return '#EF4444';  // flash red on wrong tap
    return '#1B2870';                       // dark navy default (exiting fades via opacAnim)
  }

  const remaining = activeArrows.length;
  const total     = lvl.arrows.length;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <View style={ss.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" translucent={false} />
      <SafeAreaView style={ss.safe}>

        {/* ── TITLE ── */}
        <View style={ss.titleWrap}>
          <Text style={ss.titleLine}>
            <Text style={ss.tBlue}>Clear </Text>
            <Text style={ss.tDark}>the </Text>
            <Text style={ss.tBlue}>Board</Text>
          </Text>
        </View>

        {/* ── HEADER ── */}
        <View style={ss.header}>
          <TouchableOpacity style={ss.hBtn} onPress={() => { play('click'); vibe('light'); navigation.goBack(); }}>
            <Text style={ss.hBtnTxt}>‹</Text>
          </TouchableOpacity>

          <View style={ss.levelPill}>
            <Text style={ss.levelTxt}>Level {currentLevel}  ·  {lvl.name}</Text>
            <Text style={ss.progressTxt}>{remaining}/{total} arrows left</Text>
          </View>

          <View style={ss.headerRight}>
            <View style={ss.coinBadge}>
              <Text style={ss.coinIcon}>🪙</Text>
              <Text style={ss.coinCount}>{coins}</Text>
            </View>
            <TouchableOpacity style={ss.hBtn} onPress={() => { play('click'); vibe('light'); setShowSettings(true); }}>
              <Text style={ss.hBtnTxt}>⚙</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── HEARTS + ZOOM ── */}
        <View style={ss.topBar}>
          <View style={ss.heartsRow}>
            {[0, 1, 2].map(i => <Text key={i} style={ss.heart}>{i < lives ? '❤️' : '🤍'}</Text>)}
          </View>

          <View style={ss.zoomRow}>
            <TouchableOpacity style={ss.zoomBtn} onPress={zoomOut}>
              <Text style={ss.zoomTxt}>−</Text>
            </TouchableOpacity>
            <Text style={ss.zoomLabel}>{Math.round(zoom * 100)}%</Text>
            <TouchableOpacity style={ss.zoomBtn} onPress={zoomIn}>
              <Text style={ss.zoomTxt}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── GRID (nested scroll = pan) ── */}
        <ScrollView
          style={ss.gridScroll}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          maximumZoomScale={MAX_ZOOM}
          minimumZoomScale={MIN_ZOOM}
          bouncesZoom
          contentContainerStyle={{ alignItems: 'flex-start', justifyContent: 'flex-start' }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ alignItems: 'flex-start' }}
          >
            {/* Grid canvas — arrows as individual Animated.View for slide-off */}
            <View style={{ width: GRID_W, height: GRID_H, backgroundColor: '#F8FAFC' }}>

              {/* Freed dots (plain Views, no touch) */}
              {freedDots.map((d, i) => {
                const dotR = Math.max(2.5, CELL * 0.13);
                return (
                  <View
                    key={`dot-${i}`}
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      left: PAD + d.col * CELL + CELL / 2 - dotR,
                      top : PAD + d.row * CELL + CELL / 2 - dotR,
                      width: dotR * 2, height: dotR * 2, borderRadius: dotR,
                      backgroundColor: '#B0BEC5',
                    }}
                  />
                );
              })}

              {/* Each arrow = Animated.View so it can slide off screen */}
              {activeArrows.map(arrow => {
                const transAnim = animMap.current.get(arrow.id);
                const opacAnim  = opacMap.current.get(arrow.id);
                if (!transAnim || !opacAnim) return null;
                return (
                  <Animated.View
                    key={arrow.id}
                    pointerEvents={arrow.state !== 'idle' ? 'none' : 'box-none'}
                    style={[
                      {
                        position: 'absolute',
                        left : PAD + arrow.col * CELL,
                        top  : PAD + arrow.row * CELL,
                        width: CELL,
                        height: CELL,
                        zIndex: arrow.state === 'exiting' ? 5 : 1,
                      },
                      { transform: transAnim.getTranslateTransform() },
                      { opacity: opacAnim },
                    ]}
                  >
                    <TouchableOpacity
                      style={StyleSheet.absoluteFill}
                      activeOpacity={0.55}
                      onPress={() => handleTap(arrow.id)}
                      disabled={arrow.state !== 'idle'}
                    >
                      <Svg width={CELL} height={CELL}>
                        <ArrowShape
                          dir={arrow.dir}
                          size={CELL}
                          color={arrowColor(arrow.state)}
                        />
                      </Svg>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          </ScrollView>
        </ScrollView>

        {/* ── BOTTOM BAR ── */}
        <View style={ss.bottomBar}>
          <TouchableOpacity style={[ss.circBtn, hints <= 0 && coins < COIN_COSTS.EXTRA_HINT && ss.dimmed]} onPress={handleHint}>
            {hints > 0 && <View style={ss.badge}><Text style={ss.badgeTxt}>{hints}</Text></View>}
            <Text style={ss.circIcon}>💡</Text>
          </TouchableOpacity>
          <TouchableOpacity style={ss.circBtn} onPress={resetLevel}>
            <Text style={[ss.circIcon, { fontSize: 20, color: '#3B82F6', fontWeight: '800' }]}>#</Text>
          </TouchableOpacity>
          <TouchableOpacity style={ss.circBtn} onPress={shareLevel}>
            <Text style={ss.circIcon}>📤</Text>
          </TouchableOpacity>
        </View>

        {/* ── BANNER AD ── */}
        <BannerAd />

        {/* ══ GAME OVER OVERLAY ══ */}
        {showGameOver && (
          <View style={ss.overlay}>
            <Text style={ss.bigEmoji}>💔</Text>
            <Text style={ss.overlayTitle}>Out of Lives!</Text>
            <Text style={ss.overlayBody}>Watch a short ad to restore 3 lives and continue.</Text>
            <TouchableOpacity style={ss.primaryBtn} onPress={() => { setShowGameOver(false); setShowRewarded(true); }}>
              <Text style={ss.primaryBtnTxt}>📺  Watch Ad — Restore Lives</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[ss.primaryBtn, ss.secondaryBtn]} onPress={resetLevel}>
              <Text style={[ss.primaryBtnTxt, { color: '#1B2870' }]}>↩  Retry Level</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ══ LEVEL COMPLETE OVERLAY ══ */}
        {showDone && (
          <View style={ss.overlay}>
            <Text style={ss.bigEmoji}>🎉</Text>
            <Text style={ss.overlayTitle}>Level {currentLevel - 1} Complete!</Text>
            {coinsEarned > 0 && <Text style={ss.coinsLine}>+{coinsEarned} 🪙</Text>}
            <Text style={ss.overlayBody}>{LEVELS[Math.max(0, currentLevel - 2) % LEVELS.length]?.name} cleared{lives === 3 ? ' · Perfect! ❤️' : ''}</Text>
            <TouchableOpacity style={ss.primaryBtn} onPress={() => setShowDone(false)}>
              <Text style={ss.primaryBtnTxt}>Next Level  ›</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[ss.primaryBtn, ss.secondaryBtn]} onPress={resetLevel}>
              <Text style={[ss.primaryBtnTxt, { color: '#1B2870' }]}>Play Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={ss.shareBtn} onPress={shareLevel}>
              <Text style={ss.shareTxt}>📤 Share</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Interstitial Ad (every 3rd level) ── */}
        <InterstitialAdModal
          visible={showInter}
          onClose={() => { setShowInter(false); setShowDone(true); }}
        />

        {/* ── Rewarded Ad (restore lives) ── */}
        <RewardedAdModal
          visible={showRewarded}
          title="Watch Ad to Restore Lives"
          rewardText="You'll receive 3 full lives to continue!"
          onRewarded={() => {
            setShowRewarded(false);
            setLives(3);
            earnCoins(COIN_REWARDS.WATCH_REWARDED_AD);
            play('success'); vibe('success');
          }}
          onDismiss={() => { setShowRewarded(false); resetLevel(); }}
        />

        {/* ── Settings ── */}
        <SettingsModal visible={showSettings} onClose={() => setShowSettings(false)} />
      </SafeAreaView>
    </View>
  );
};

// ─── Styles ────────────────────────────────────────────────────────────────────
const ss = StyleSheet.create({
  root:       { flex: 1, backgroundColor: '#FFFFFF' },
  safe:       { flex: 1, backgroundColor: '#FFFFFF' },

  titleWrap:  { alignItems: 'center', paddingTop: 8, paddingBottom: 2 },
  titleLine:  { fontSize: 28, fontWeight: '900', textAlign: 'center' },
  tBlue:      { color: '#3B82F6' },
  tDark:      { color: '#1e293b' },

  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, paddingVertical: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E2E8F0' },
  hBtn:        { padding: 10, minWidth: 44, alignItems: 'center' },
  hBtnTxt:     { fontSize: 28, color: '#64748B', lineHeight: 32 },
  levelPill:   { alignItems: 'center', flex: 1 },
  levelTxt:    { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  progressTxt: { fontSize: 11, color: '#94A3B8', marginTop: 1 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  coinBadge:   { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF9C3', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3, gap: 2 },
  coinIcon:    { fontSize: 13 },
  coinCount:   { fontSize: 12, fontWeight: '700', color: '#B45309' },

  topBar:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 6 },
  heartsRow: { flexDirection: 'row', gap: 4 },
  heart:     { fontSize: 22 },
  zoomRow:   { flexDirection: 'row', alignItems: 'center', gap: 6 },
  zoomBtn:   { width: 34, height: 34, borderRadius: 17, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center' },
  zoomTxt:   { fontSize: 20, fontWeight: '700', color: '#3B82F6', lineHeight: 24 },
  zoomLabel: { fontSize: 12, fontWeight: '600', color: '#64748B', minWidth: 38, textAlign: 'center' },

  gridScroll: { flex: 1, backgroundColor: '#F8FAFC' },

  bottomBar:  { flexDirection: 'row', justifyContent: 'center', gap: 40, paddingVertical: 12, backgroundColor: '#EEF2FF' },
  circBtn:    { width: 56, height: 56, borderRadius: 28, backgroundColor: '#DBEAFE', alignItems: 'center', justifyContent: 'center' },
  dimmed:     { opacity: 0.35 },
  circIcon:   { fontSize: 24 },
  badge:      { position: 'absolute', top: -4, right: -4, backgroundColor: '#3B82F6', borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, zIndex: 2 },
  badgeTxt:   { color: '#fff', fontSize: 10, fontWeight: '700' },

  overlay:      { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.97)', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 32 },
  bigEmoji:     { fontSize: 72, marginBottom: 8 },
  overlayTitle: { fontSize: 26, fontWeight: '900', color: '#1B2870', marginBottom: 6, textAlign: 'center' },
  overlayBody:  { fontSize: 15, color: '#64748B', textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  coinsLine:    { fontSize: 22, color: '#B45309', fontWeight: '800', marginBottom: 4 },
  primaryBtn:   { backgroundColor: '#3B82F6', paddingHorizontal: 40, paddingVertical: 14, borderRadius: 32, marginBottom: 12, minWidth: 240, alignItems: 'center' },
  secondaryBtn: { backgroundColor: '#EEF2FF' },
  primaryBtnTxt:{ color: '#fff', fontSize: 16, fontWeight: '700' },
  shareBtn:     { paddingVertical: 8 },
  shareTxt:     { color: '#3B82F6', fontSize: 14, fontWeight: '600' },
});
