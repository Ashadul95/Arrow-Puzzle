# Asset Setup Guide

## Required Assets

### App Icon (assets/icon.png)

- **Size**: 1024x1024 pixels
- **Format**: PNG
- **Purpose**: Main app icon displayed on home screen
- **Design**: Clickbait arrow puzzle icon with bold colors
- **Recommendations**:
  - Use vibrant colors (#6366f1, #f59e0b, #22c55e)
  - Arrow motif prominent
  - Recognizable at small sizes
  - Test on dark and light backgrounds

### Adaptive Icon (assets/adaptive-icon.png)

- **Size**: 1024x1024 pixels
- **Format**: PNG
- **Purpose**: Android adaptive icon
- **Design**: Center icon with padding (top 33%, bottom 33%, left 33%, right 33%)
- **Note**: Android will mask to circular or other shapes

### Splash Screen (assets/splash.png)

- **Size**: 1200x2400 pixels (or custom for your layout)
- **Format**: PNG
- **Purpose**: Loading screen while app initializes
- **Design**: Game logo with "Arrow Puzzle" text
- **Background**: Match app theme (#ffffff light, #111827 dark)

### Favicon (assets/favicon.png)

- **Size**: 192x192 pixels minimum
- **Format**: PNG
- **Purpose**: Web version icon
- **Design**: Same as app icon

## Sound Files (assets/sounds/)

### move.mp3

- **Duration**: 100-200ms
- **Description**: Sound for tile selection
- **Volume**: Medium
- **Type**: Short beep or click

### success.mp3

- **Duration**: 300-500ms
- **Description**: Sound for successful action
- **Volume**: Medium-high
- **Type**: Uplifting tone

### level_complete.mp3

- **Duration**: 1-2 seconds
- **Description**: Sound for level completion
- **Volume**: High
- **Type**: Celebratory jingle

### hint.mp3

- **Duration**: 200-400ms
- **Description**: Sound for hint usage
- **Volume**: Medium
- **Type**: Sparkle or magic sound

### error.mp3

- **Duration**: 300-500ms
- **Description**: Sound for errors/failures
- **Volume**: Medium-high
- **Type**: Warning beep

### click.mp3

- **Duration**: 50-100ms
- **Description**: Sound for button clicks
- **Volume**: Low
- **Type**: Subtle click

## Tools for Creating Assets

### Icon Design

- **Canva**: https://canva.com (free templates)
- **Adobe XD**: https://adobe.com/products/xd
- **Figma**: https://figma.com (free for basic use)
- **Icons8**: https://icons8.com (free icons)

### Sound Design

- **Freesound**: https://freesound.org
- **Pixabay Music**: https://pixabay.com/music
- **Zapsplat**: https://www.zapsplat.com
- **Audacity**: Free audio editor (https://audacityteam.org)
- **bfxr**: 8-bit sound generator (https://www.bfxr.net)

### Image Optimization

- **TinyPNG**: https://tinypng.com (PNG compression)
- **ImageOptim**: Free on macOS
- **Optimizilla**: Online tool

## Installation Instructions

1. **Create icon image** (1024x1024 PNG)
   - Save as `assets/icon.png`

2. **Create adaptive icon** (1024x1024 PNG)
   - Save as `assets/adaptive-icon.png`

3. **Create splash screen** (1200x2400 PNG)
   - Save as `assets/splash.png`

4. **Create favicon** (192x192+ PNG)
   - Save as `assets/favicon.png`

5. **Create sound files** (.mp3 format)
   - Save to `assets/sounds/`
   - Files: move.mp3, success.mp3, level_complete.mp3, hint.mp3, error.mp3, click.mp3

6. **Update app.json** with asset paths if needed

## Color Palette

### Primary Colors

- **Indigo**: #6366f1 (Primary action, selected state)
- **Amber**: #f59e0b (Coins, secondary action)
- **Emerald**: #22c55e (Success, achievements)

### System Colors

- **Red**: #ef4444 (Errors, health danger)
- **Orange**: #f97316 (Warnings)
- **Blue**: #3b82f6 (Information)
- **Purple**: #8b5cf6 (Premium, hints)
- **Pink**: #ec4899 (Special)

### Neutral Colors

- **Dark Mode**: #111827 (Background)
- **Dark Mode Card**: #1f2937 (Card background)
- **Light Mode**: #ffffff (Background)
- **Light Mode Card**: #f3f4f6 (Card background)

## Screenshots for App Store

Create 2-5 screenshots (1440x2960 or 9:20 aspect ratio):

1. **Home Screen**
   - Show progress bar
   - Highlight next level

2. **Gameplay**
   - Arrows visible
   - HUD visible
   - Mid-level screenshot

3. **Settings**
   - Settings modal open
   - Show all options

4. **Level Complete**
   - Celebration screen
   - Score and coins displayed

5. **Achievements**
   - Achievement list visible
   - Multiple awards shown

## Version Updates

When updating assets:

1. Keep old versions backed up
2. Update app.json version number
3. Update CHANGELOG.md
4. Test on multiple devices
5. Submit to stores

## Quality Checklist

- [ ] Icon looks good at all sizes (16px to 1024px)
- [ ] Icon works on light background
- [ ] Icon works on dark background
- [ ] Sounds are clear without distortion
- [ ] Sounds are properly normalized (not too loud)
- [ ] All required files present
- [ ] File sizes optimized
- [ ] No transparency issues
- [ ] Screenshots show key features
- [ ] Screenshots have consistent branding

---

**Ready to add your custom assets!** 🎨
