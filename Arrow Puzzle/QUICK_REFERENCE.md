# Quick Reference Guide

## Essential Commands

### Development

```bash
npm install                 # Install dependencies
npm start                   # Start dev server
npm run ios                 # Run on iOS simulator
npm run android             # Run on Android emulator
npm run web                 # Run web preview
```

### Building

```bash
npm run prebuild            # Generate native code
npm run build:android       # Build Android APK/AAB
npm run build:ios           # Build iOS IPA
eas build --platform android --profile production
eas build --platform ios --profile production
```

### Deployment

```bash
npm run submit:android      # Submit to Play Store
npm run submit:ios          # Submit to App Store
```

### Debugging

```bash
npm start -c                # Clear cache and restart
expo start --clear          # Alternative clear cache
adb shell pm clear com.yourcompany.arrowpuzzle  # Clear Android app data
```

## Project Structure Quick Lookup

| Component   | File                               | Purpose                |
| ----------- | ---------------------------------- | ---------------------- |
| Main App    | `App.tsx`                          | Navigation and theming |
| Home Screen | `src/components/HomeScreen.tsx`    | Menu and progress      |
| Game Screen | `src/components/GameScreen.tsx`    | Main gameplay          |
| Game Board  | `src/components/GameGrid.tsx`      | Visual grid            |
| HUD         | `src/components/HUD.tsx`           | Game info display      |
| Settings    | `src/components/SettingsModal.tsx` | User preferences       |
| Game Logic  | `src/utils/gameLogic.ts`           | Core mechanics         |
| Audio       | `src/utils/soundManager.ts`        | Sound effects          |
| Haptics     | `src/utils/hapticsManager.ts`      | Vibration              |
| Levels      | `src/data/levelGenerator.ts`       | 200 levels             |
| Store       | `src/store/index.ts`               | State management       |
| Types       | `src/types/index.ts`               | TypeScript types       |

## Configuration Quick Reference

### AdMob IDs Location

File: `src/utils/adManager.ts`

```typescript
const AD_UNIT_IDS = {
  BANNER: "your-banner-id",
  INTERSTITIAL: "your-interstitial-id",
  REWARDED: "your-rewarded-id",
};
```

### App Package Name

File: `app.json`

```json
{
  "android": {
    "package": "com.yourcompany.arrowpuzzle"
  },
  "ios": {
    "bundleIdentifier": "com.yourcompany.arrowpuzzle"
  }
}
```

### Version Control

File: `app.json`

```json
{
  "version": "1.0.0",
  "android": {
    "versionCode": 1
  },
  "ios": {
    "buildNumber": "1.0.0"
  }
}
```

## Feature Quick Toggle

### Enable/Disable Sounds

`src/utils/soundManager.ts` - Comment out `await soundManager.loadSound()`

### Change Ad Frequency

`src/utils/adManager.ts` - Modify `getAdFrequency()`

### Adjust Difficulty

`src/data/levelGenerator.ts` - Modify progression functions

### Dark Mode Default

`src/store/index.ts` - Change `darkMode: false` to `true`

## File Size Optimization

### Compress Images

```bash
# Using TinyPNG API
curl -u api:key --data-binary @assets/icon.png https://api.tinify.com/output

# Or use TinyPNG website: https://tinypng.com
```

### Remove Unused Dependencies

```bash
npm prune --production  # Remove devDependencies
npm dedupe              # Remove duplicate packages
```

## Testing on Devices

### iOS Device

1. Connect device via USB
2. `npm run ios`
3. Select device when prompted

### Android Device

1. Enable USB Debugging in device settings
2. Connect via USB
3. `npm run android`

### Android Emulator

```bash
# List available emulators
emulator -list-avds

# Start emulator
emulator -avd {name}

# Run app
npm run android
```

## Store Configuration Links

| Store               | Link                              |
| ------------------- | --------------------------------- |
| Google Play Console | https://play.google.com/console   |
| App Store Connect   | https://appstoreconnect.apple.com |
| AdMob               | https://admob.google.com          |
| EAS Console         | https://expo.dev/eas              |

## Common Error Solutions

| Error                 | Solution                               |
| --------------------- | -------------------------------------- |
| "Cannot find module"  | `npm install`                          |
| "Duplicate providers" | Clear cache: `npm start -c`            |
| "Build failed"        | `expo prebuild --clean && npm install` |
| "Ads not showing"     | Verify AdMob IDs, check AdMob status   |
| "App crashes"         | Check console logs: `npm start`        |
| "Sound doesn't play"  | Verify sound files in assets/sounds    |
| "Settings not saving" | Check AsyncStorage permissions         |

## Performance Profiling

### React Native Profiler

```bash
npm start
# Press 'j' in terminal to open debugger
# Use React Profiler tab
```

### Memory Usage

```bash
# Android
adb shell dumpsys meminfo com.yourcompany.arrowpuzzle

# iOS
Xcode > Debug > View Memory Graph
```

## Deployment Timeline Estimate

- **Setup & Configuration**: 2-4 hours
- **Asset Creation**: 4-8 hours
- **Testing**: 2-4 hours
- **Building**: 30 minutes
- **Submission**: 15 minutes
- **Review**: 1-24 hours

**Total**: 10-40 hours depending on asset creation

## Revenue Calculation

Estimated based on 100K downloads:

- Ad impressions: ~500K per month
- eCPM: $3 average
- Monthly revenue: $1,500+

With optimization: $2,000-5,000+ monthly

## Promotion Ideas

1. YouTube gameplay videos
2. TikTok puzzle challenges
3. Reddit communities
4. Facebook gaming groups
5. Discord communities
6. App review sites
7. Press releases
8. Social media ads

## Legal Requirements

- [ ] Privacy Policy (linked in Play Store)
- [ ] Terms of Service (recommended)
- [ ] AdMob compliance
- [ ] COPPA compliance (if targeting <13)
- [ ] Age rating completed
- [ ] Content descriptors accurate

## Support Resources

- **Docs**: https://docs.expo.dev
- **Forum**: https://forums.expo.dev
- **Discord**: https://discord.gg/expo
- **GitHub Issues**: https://github.com/expo/expo
- **Stack Overflow**: Tag with `expo` and `react-native`

## Useful Tools

- **Analytics**: Firebase Analytics (free)
- **Crash Reports**: Sentry (free tier)
- **Performance**: Firebase Performance Monitoring
- **A/B Testing**: Firebase Remote Config
- **Push Notifications**: Firebase Cloud Messaging

## Version Update Process

1. `git tag v1.0.1`
2. Update `app.json` version
3. Increment `versionCode` (Android) and `buildNumber` (iOS)
4. Update `CHANGELOG.md`
5. Build new AAB/IPA
6. Submit to stores
7. Monitor for crashes

## Backup Checklist

- [ ] Keystore file backed up (in secure location)
- [ ] Source code in Git
- [ ] Assets backed up
- [ ] AdMob credentials saved
- [ ] Signing certificates backed up
- [ ] Privacy policy saved

---

## Quick Start Summary

```bash
# 1. Setup
cd "Arrow Puzzle"
npm install

# 2. Add assets (see ASSETS.md)
# - Copy icon.png, splash.png, sounds

# 3. Configure
# - Update AdMob IDs
# - Update package name

# 4. Test
npm start
npm run android
npm run ios

# 5. Build
eas build --platform android --profile production

# 6. Submit
eas submit --platform android

# Done! 🎉
```

---

**Now you're ready! 🚀**
