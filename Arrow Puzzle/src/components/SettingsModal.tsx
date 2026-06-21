import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Modal, Pressable,
  Switch, ScrollView, TouchableOpacity, Alert, Linking,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { useSettingsStore, useGameStore } from '../store';

interface Props {
  visible : boolean;
  onClose : () => void;
}

const ACCENT = '#3B82F6';
const NAVY   = '#1B2870';

export const SettingsModal: React.FC<Props> = ({ visible, onClose }) => {
  const {
    soundEnabled, vibrationEnabled, darkMode,
    musicVolume, soundVolume, animationsEnabled, showHints,
    adsRemoved,
    toggleSound, toggleVibration, toggleDarkMode,
    setMusicVolume, setSoundVolume, updateSettings, removeAds, markAppRated,
  } = useSettingsStore();

  const gameStore = useGameStore();

  const bg    = darkMode ? '#111827' : '#FFFFFF';
  const card  = darkMode ? '#1F2937' : '#F8FAFC';
  const txt   = darkMode ? '#F1F5F9' : '#1E293B';
  const sub   = darkMode ? '#94A3B8' : '#64748B';
  const bdr   = darkMode ? '#374151' : '#E2E8F0';

  const Row: React.FC<{
    icon   : string;
    label  : string;
    sub?   : string;
    right  : React.ReactNode;
  }> = ({ icon, label, sub: subTxt, right }) => (
    <View style={[styles.row, { borderBottomColor: bdr }]}>
      <View style={styles.rowLeft}>
        <Text style={styles.rowIcon}>{icon}</Text>
        <View>
          <Text style={[styles.rowLabel, { color: txt }]}>{label}</Text>
          {subTxt ? <Text style={[styles.rowSub, { color: sub }]}>{subTxt}</Text> : null}
        </View>
      </View>
      {right}
    </View>
  );

  const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <View style={[styles.section, { backgroundColor: card, borderColor: bdr }]}>
      <Text style={[styles.sectionTitle, { color: sub }]}>{title.toUpperCase()}</Text>
      {children}
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: bg }]}>

        {/* Header */}
        <View style={[styles.header, { borderBottomColor: bdr }]}>
          <Text style={[styles.title, { color: txt }]}>Settings</Text>
          <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={12}>
            <Text style={[styles.closeTxt, { color: sub }]}>✕</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* ── Premium (Remove Ads) ─────────────────────────────────── */}
          <Section title="Premium">
            {adsRemoved ? (
              <View style={[styles.row, { borderBottomColor: bdr }]}>
                <View style={styles.rowLeft}>
                  <Text style={styles.rowIcon}>✅</Text>
                  <View>
                    <Text style={[styles.rowLabel, { color: txt }]}>Ads Removed</Text>
                    <Text style={[styles.rowSub, { color: sub }]}>Thank you for your support!</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={[styles.row, { borderBottomColor: bdr }]}>
                <View style={styles.rowLeft}>
                  <Text style={styles.rowIcon}>🚫</Text>
                  <View>
                    <Text style={[styles.rowLabel, { color: txt }]}>Remove Ads</Text>
                    <Text style={[styles.rowSub, { color: sub }]}>One-time purchase — ads gone forever</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.iapBtn}
                  onPress={() =>
                    Alert.alert(
                      '🚫 Remove All Ads',
                      'Remove all banner, interstitial, and rewarded ads forever for $1.99 — one-time purchase.',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Buy — $1.99',
                          onPress: () => {
                            // TODO: Replace with real IAP call
                            // import InAppPurchases from 'expo-in-app-purchases';
                            // InAppPurchases.purchaseItemAsync('remove_ads');
                            removeAds();
                            Alert.alert('✅ Success!', 'All ads have been removed. Thank you for your support!');
                          },
                        },
                      ]
                    )
                  }
                >
                  <Text style={styles.iapBtnTxt}>$1.99</Text>
                </TouchableOpacity>
              </View>
            )}
          </Section>

          {/* ── Audio ─────────────────────────────────────────────────── */}
          <Section title="Audio">
            <Row
              icon="🔊" label="Sound Effects"
              sub={soundEnabled ? 'On' : 'Off'}
              right={
                <Switch
                  value={soundEnabled}
                  onValueChange={toggleSound}
                  trackColor={{ true: ACCENT, false: '#CBD5E1' }}
                  thumbColor="#FFFFFF"
                />
              }
            />
            <View style={[styles.sliderRow, { borderBottomColor: bdr }]}>
              <View style={styles.sliderHeader}>
                <Text style={[styles.sliderLabel, { color: txt }]}>🎵  Sound Volume</Text>
                <Text style={[styles.sliderValue, { color: ACCENT }]}>
                  {Math.round(soundVolume * 100)}%
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                step={0.05}
                value={soundVolume}
                onValueChange={setSoundVolume}
                minimumTrackTintColor={ACCENT}
                maximumTrackTintColor={darkMode ? '#374151' : '#E2E8F0'}
                thumbTintColor={ACCENT}
              />
            </View>
            <View style={[styles.sliderRow, { borderBottomColor: bdr }]}>
              <View style={styles.sliderHeader}>
                <Text style={[styles.sliderLabel, { color: txt }]}>🎶  Music Volume</Text>
                <Text style={[styles.sliderValue, { color: ACCENT }]}>
                  {Math.round(musicVolume * 100)}%
                </Text>
              </View>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={1}
                step={0.05}
                value={musicVolume}
                onValueChange={setMusicVolume}
                minimumTrackTintColor={ACCENT}
                maximumTrackTintColor={darkMode ? '#374151' : '#E2E8F0'}
                thumbTintColor={ACCENT}
              />
            </View>
          </Section>

          {/* ── Haptics ─────────────────────────────────────────────────── */}
          <Section title="Haptics">
            <Row
              icon="📳" label="Vibration"
              sub={vibrationEnabled ? 'Vibrates on every move' : 'Off'}
              right={
                <Switch
                  value={vibrationEnabled}
                  onValueChange={toggleVibration}
                  trackColor={{ true: ACCENT, false: '#CBD5E1' }}
                  thumbColor="#FFFFFF"
                />
              }
            />
          </Section>

          {/* ── Visuals ─────────────────────────────────────────────────── */}
          <Section title="Visuals">
            <Row
              icon="🌙" label="Dark Mode"
              sub={darkMode ? 'Dark theme active' : 'Light theme active'}
              right={
                <Switch
                  value={darkMode}
                  onValueChange={toggleDarkMode}
                  trackColor={{ true: NAVY, false: '#CBD5E1' }}
                  thumbColor="#FFFFFF"
                />
              }
            />
            <Row
              icon="✨" label="Animations"
              sub={animationsEnabled ? 'Enabled' : 'Disabled'}
              right={
                <Switch
                  value={animationsEnabled}
                  onValueChange={v => updateSettings({ animationsEnabled: v })}
                  trackColor={{ true: ACCENT, false: '#CBD5E1' }}
                  thumbColor="#FFFFFF"
                />
              }
            />
          </Section>

          {/* ── Gameplay ────────────────────────────────────────────────── */}
          <Section title="Gameplay">
            <Row
              icon="💡" label="Show Hints"
              sub={showHints ? 'Hint button visible' : 'Hint button hidden'}
              right={
                <Switch
                  value={showHints}
                  onValueChange={v => updateSettings({ showHints: v })}
                  trackColor={{ true: ACCENT, false: '#CBD5E1' }}
                  thumbColor="#FFFFFF"
                />
              }
            />
          </Section>

          {/* ── Progress ────────────────────────────────────────────────── */}
          <Section title="Progress">
            <View style={[styles.statBlock, { borderBottomColor: bdr }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: ACCENT }]}>
                  {gameStore.completedLevels.length}
                </Text>
                <Text style={[styles.statLabel, { color: sub }]}>Levels Done</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: '#B45309' }]}>
                  {(gameStore as any).coins ?? 0}
                </Text>
                <Text style={[styles.statLabel, { color: sub }]}>🪙 Coins</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: '#DC2626' }]}>
                  {(gameStore as any).dailyStreak ?? 0}🔥
                </Text>
                <Text style={[styles.statLabel, { color: sub }]}>Day Streak</Text>
              </View>
            </View>
          </Section>

          {/* ── Rate & Share ────────────────────────────────────────────── */}
          <Section title="Support">
            <TouchableOpacity
              style={[styles.row, { borderBottomColor: bdr }]}
              onPress={() => {
                markAppRated();
                Linking.openURL('https://apps.apple.com/').catch(() => {});
              }}
            >
              <View style={styles.rowLeft}>
                <Text style={styles.rowIcon}>⭐</Text>
                <Text style={[styles.rowLabel, { color: txt }]}>Rate the App</Text>
              </View>
              <Text style={{ color: sub }}>›</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.row, { borderBottomColor: bdr }]}
              onPress={() => Alert.alert('Privacy Policy', 'Your data is stored only on this device. No personal data is collected.')}
            >
              <View style={styles.rowLeft}>
                <Text style={styles.rowIcon}>🔒</Text>
                <Text style={[styles.rowLabel, { color: txt }]}>Privacy Policy</Text>
              </View>
              <Text style={{ color: sub }}>›</Text>
            </TouchableOpacity>
          </Section>

          {/* ── Danger zone ─────────────────────────────────────────────── */}
          <Section title="Reset">
            <TouchableOpacity
              style={styles.resetBtn}
              onPress={() => {
                gameStore.resetLevel();
                onClose();
              }}
            >
              <Text style={styles.resetTxt}>Reset Current Level</Text>
            </TouchableOpacity>
          </Section>

          <View style={{ height: 32 }} />
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root:          { flex: 1 },
  header:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  title:         { fontSize: 22, fontWeight: '700' },
  closeBtn:      { padding: 6 },
  closeTxt:      { fontSize: 20 },
  scroll:        { paddingHorizontal: 16, paddingTop: 16 },

  section:       { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, marginBottom: 20, overflow: 'hidden' },
  sectionTitle:  { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 },

  row:           { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  rowLeft:       { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, marginRight: 12 },
  rowIcon:       { fontSize: 22 },
  rowLabel:      { fontSize: 16, fontWeight: '500' },
  rowSub:        { fontSize: 12, marginTop: 2 },

  sliderRow:     { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  sliderHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sliderLabel:   { fontSize: 16, fontWeight: '500' },
  sliderValue:   { fontSize: 14, fontWeight: '700' },
  slider:        { width: '100%', height: 36 },

  statBlock:     { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 18, borderBottomWidth: StyleSheet.hairlineWidth },
  statItem:      { flex: 1, alignItems: 'center' },
  statValue:     { fontSize: 26, fontWeight: '800' },
  statLabel:     { fontSize: 12, marginTop: 4 },

  iapBtn:       { backgroundColor: '#3B82F6', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  iapBtnTxt:    { color: '#fff', fontWeight: '700', fontSize: 14 },

  resetBtn:      { margin: 16, padding: 14, borderRadius: 10, backgroundColor: '#FEF2F2', alignItems: 'center' },
  resetTxt:      { color: '#EF4444', fontWeight: '600', fontSize: 15 },
});
