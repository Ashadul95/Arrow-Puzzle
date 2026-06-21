# Google Play Store Deployment Guide

## Step 1: Prepare Your Application

### Update Version and Build Number

Edit `app.json`:

```json
{
  "expo": {
    "version": "1.0.0",
    "android": {
      "versionCode": 1,
      "package": "com.yourcompany.arrowpuzzle"
    },
    "ios": {
      "bundleIdentifier": "com.yourcompany.arrowpuzzle",
      "buildNumber": "1.0.0"
    }
  }
}
```

### Create App Icon (1024x1024 PNG)

- Replace `assets/icon.png` with professional clickbait icon
- Recommended tools: Adobe XD, Figma, or Canva

### Add Sound Files

Place actual MP3 files in `assets/sounds/`:

- `move.mp3`
- `success.mp3`
- `level_complete.mp3`
- `hint.mp3`
- `error.mp3`
- `click.mp3`

## Step 2: Set Up AdMob

1. Create Google AdMob account: https://admob.google.com
2. Create app property for "Arrow Puzzle"
3. Generate Ad Unit IDs:
   - Banner Ad Unit ID
   - Interstitial Ad Unit ID
   - Rewarded Ad Unit ID

4. Update `src/utils/adManager.ts`:

```typescript
const AD_UNIT_IDS = {
  BANNER: "ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx",
  INTERSTITIAL: "ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx",
  REWARDED: "ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx",
};
```

5. Update `app.json` package name to match AdMob app

## Step 3: Set Up Google Play Developer Account

1. Visit: https://play.google.com/console
2. Create Developer Account ($25 one-time fee)
3. Accept all agreements
4. Set up merchant account for payments (optional)
5. Create new app with your package name

## Step 4: Create Signing Key (Android)

```bash
# Generate keystore file
keytool -genkey -v -keystore arrow-puzzle.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias arrow-puzzle-key

# Convert to JSON for EAS (if using EAS builds)
# Or configure in app.json with keystore details
```

**Store Details to Remember:**

- Keystore path: `arrow-puzzle.keystore`
- Key alias: `arrow-puzzle-key`
- Password: [YOUR SECURE PASSWORD]
- Keep this file safe - you'll need it for all future updates!

## Step 5: Build for Production

### Option A: EAS Build (Recommended)

```bash
# Log in to EAS
eas login

# Configure project
eas build:configure

# Build AAB for Play Store (Android)
eas build --platform android --profile production

# Build IPA for App Store (iOS)
eas build --platform ios --profile production
```

### Option B: Local Build

```bash
# Android AAB
expo prebuild --clean
cd android
./gradlew bundleRelease

# iOS
expo prebuild --clean
xcodebuild -workspace ios/ArrowPuzzle.xcworkspace \
  -scheme ArrowPuzzle -configuration Release
```

## Step 6: Submit to Google Play Store

### Using Play Console Web

1. Go to Google Play Console
2. Select your app
3. Navigate to "Release" → "Production"
4. Click "Create new release"
5. Upload the AAB file (build/app/outputs/bundle/release/app-release.aab)
6. Review version and release notes
7. Click "Review" → "Start rollout to production"

### Using EAS CLI

```bash
eas submit --platform android --latest
```

## Step 7: App Store Listing

### Screenshots (2-5 required)

Create screenshots showing:

1. Home screen with level progress
2. Gameplay with arrows
3. Pause menu with settings
4. Level complete screen
5. Achievement screen

Recommended size: 1440×2960px (9:20 aspect ratio)

### Description

```
Arrow Puzzle - Master challenging puzzles!

Solve 200 levels of increasingly difficult arrow puzzles!
Navigate through a grid by rotating and moving arrows in this
addictive puzzle game.

Features:
✨ 200 unique levels with progressive difficulty
🎮 Intuitive swipe controls
🏆 Achievement system with 8+ unlockable achievements
🌙 Dark mode for comfortable gaming
🔊 Dynamic sound and haptic feedback
💰 Earn coins and unlock rewards
⚡ Fast-paced gameplay with time challenges
💡 Strategic hints system

Perfect for puzzle lovers who enjoy brain-teasing challenges!

GAMEPLAY:
- Navigate arrows through grid cells
- Complete puzzles without collisions
- Manage health and limited moves per level
- Use hints wisely
- Unlock achievements and collect coins

SETTINGS:
- Customize sound and music volumes
- Enable/disable vibration feedback
- Toggle dark mode
- Smooth animations and transitions

No ads between levels - enjoy seamless gameplay!

Download now and start solving!
```

### Keywords

`puzzle, games, arrow, brain teaser, casual, strategy`

### Content Rating

- Violence: None
- Sexual Content: None
- Category: Puzzle/Casual

## Step 8: Pre-Launch Checklist

- [ ] Tested on Android 8.0+ devices
- [ ] Tested on iOS 13+ devices
- [ ] App launches without crashes
- [ ] All 200 levels accessible
- [ ] Sound works correctly
- [ ] Haptics/vibration works
- [ ] Dark mode works
- [ ] Settings persist after restart
- [ ] Ads display properly
- [ ] Game saves progress
- [ ] UI responsive on all screen sizes
- [ ] No overlapping text
- [ ] No missing assets
- [ ] Performance smooth (60fps)
- [ ] Privacy policy included
- [ ] Terms of service included

## Step 9: Submit for Review

1. Complete all store listing sections
2. Review content rating questionnaire
3. Set pricing (Free with ads recommended)
4. Select supported countries
5. Click "Submit to Review"
6. Wait for review (typically 1-2 hours, up to 24 hours)

## After Publication

### Monitor and Optimize

1. **Analytics**: Set up Firebase or Mixpanel
2. **Ratings**: Respond to user reviews
3. **Crashes**: Monitor crash reports in Play Console
4. **Updates**: Plan regular updates with new features
5. **A/B Testing**: Test different ad placements

### Update Process

For future updates:

1. Increment version number
2. Update build number
3. Create release notes
4. Build new AAB
5. Upload to Play Console
6. Submit for review
7. Monitor rollout

## Monetization Tips

1. **Ad Placement**: Show ads after every 3 levels (not intrusive)
2. **Rewarded Ads**: Offer extra lives for watching
3. **Premium**: Consider ad-free version for $0.99-$2.99
4. **In-App Currency**: Coins for cosmetics/power-ups
5. **IAP Strategy**: Don't make paid content essential to gameplay

## Common Issues & Solutions

### App Crashes on Startup

- Check app.json package name matches AdMob
- Ensure all dependencies are installed
- Test on emulator before building

### Ads Not Displaying

- Verify AdMob Unit IDs are correct
- Check AdMob account is active
- Use test ads during development
- Allow time for ads to be served

### Version Code Issues

- Ensure versionCode > previous version
- Can only increment, never decrease

### Privacy & Compliance

- Include Privacy Policy URL
- Disclose ad networks (AdMob)
- Request necessary permissions only
- Comply with COPPA if targeting children

## Marketing After Launch

1. **App Store Optimization (ASO)**
   - Monitor keyword rankings
   - A/B test title and description
   - Update keywords based on trends

2. **Social Media**
   - Share gameplay videos
   - Post achievement milestones
   - Engage with players

3. **Press Release**
   - Announce launch
   - Highlight unique features
   - Share download link

4. **User Acquisition**
   - Organic growth focus initially
   - Consider paid ads after launch
   - Partner with reviewers

## Support Resources

- **Expo Docs**: https://docs.expo.dev
- **React Native Docs**: https://reactnative.dev
- **Play Console Help**: https://support.google.com/googleplay/android-developer
- **AdMob Help**: https://support.google.com/admob

## Security & Best Practices

1. **Never share keystore file**
2. **Use strong passwords**
3. **Keep backup of keystore**
4. **Regular security updates**
5. **Test thoroughly before launch**
6. **Monitor analytics**
7. **Respond to user feedback**

---

**Ready to publish? Let's make Arrow Puzzle a hit! 🚀**
