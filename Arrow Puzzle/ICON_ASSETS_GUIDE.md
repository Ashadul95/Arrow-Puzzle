# Icon and Image Assets Guide for Arrow Puzzle

## App Icon Requirements

### iOS App Icon

- **Size**: 1024×1024 px
- **Format**: PNG (transparency not required, but background should be solid)
- **Safe Area**: Keep important elements within 900×900 px
- **Colors**: Vibrant, distinctive
- **File**: `app_icon_1024.png`

### Android App Icon

- **Sizes Required**:
  - 192×192 px (xxxhdpi)
  - 144×144 px (xxhdpi)
  - 96×96 px (xhdpi)
  - 72×72 px (hdpi)
  - 48×48 px (mdpi)
- **Format**: PNG with alpha transparency
- **Background**: Transparent (app will add rounded corners)
- **Files**: Place in `android/app/src/main/res/mipmap-[density]/ic_launcher.png`

## Splash Screen

### Splash Screen Image

- **Size**: 2048×2048 px (for high DPI devices)
- **Aspect Ratio**: 1:1 (square)
- **Safe Area**: Keep logo/text within center 1600×1600 px
- **File**: `splash_1024.png`

## Google Play Store Assets

### 1. Feature Graphic (Banner)

- **Size**: 1024×500 px
- **Aspect Ratio**: 2.04:1
- **Format**: PNG or JPG
- **Usage**: Main banner on Play Store listing
- **Design Tips**:
  - Show game gameplay
  - Include app name
  - Show 2-3 highlight features
  - Use vibrant colors
- **File**: `feature_graphic_1024x500.png`

### 2. Icon

- **Size**: 512×512 px
- **Aspect Ratio**: 1:1
- **Format**: PNG (32-bit)
- **Usage**: App icon on Play Store
- **File**: `play_store_icon_512.png`

### 3. Screenshot - Phone

- **Size**: 1080×1920 px (9:16 ratio) or 1440×2560 px
- **Format**: PNG
- **Quantity**: Need 2-8 screenshots
- **Content**:
  - Screenshot 1: Main game screen
  - Screenshot 2: Level selection
  - Screenshot 3: Difficulty options
  - Screenshot 4: Achievements/Stats
  - Screenshot 5: Settings
  - Screenshot 6: Game in progress
  - Screenshot 7: Level complete
  - Screenshot 8: Leaderboard

### 4. Tablet Screenshot

- **Size**: 1440×1080 px (4:3 ratio) or 1600×2560 px
- **Format**: PNG
- **Quantity**: 2-8 screenshots
- **Same content as phone but optimized for tablet layout**

### 5. Promo Graphic

- **Size**: 480×320 px
- **Aspect Ratio**: 1.5:1
- **Format**: PNG or JPG
- **Usage**: For Play Store promotional campaigns
- **File**: `promo_graphic_480x320.png`

## Design Guidelines

### Color Scheme

- **Primary**: #FF6B6B (Vibrant Red)
- **Secondary**: #4ECDC4 (Teal)
- **Tertiary**: #FFE66D (Yellow)
- **Background**: #1A1A1A (Dark)

### Typography

- **Font**: Roboto (Google Play Store standard)
- **Weights**: Bold for titles, Regular for body

### Arrow Design

- Use consistent arrow styles across all assets
- Consider animated arrows for dynamic feel
- Ensure arrows are recognizable at small sizes (48px minimum)

## Tools to Create Assets

### Design Tools

1. **Figma** (Free)
   - Cloud-based, collaborative
   - Pre-made game UI kits
   - Download as PNG

2. **Adobe XD** (Free tier available)
   - Professional design tool
   - Export to multiple formats

3. **Sketch** (macOS)
   - Industry standard for app design

4. **Pixlr** (Free online)
   - Browser-based editor
   - Similar to Photoshop

5. **Canva** (Free)
   - User-friendly templates
   - Mobile app design templates

### Icon Generators

1. **Icon.kitchen**
   - Design iOS and Android icons
   - Automatic sizing
   - Free

2. **AppIcon.co**
   - Upload image, auto-generates all sizes
   - Free

3. **Photopea**
   - Online Photoshop alternative
   - Full PSD support

## Recommended Creating Process

### Step 1: Create Master Design (1024×1024)

- Open Figma or Photoshop
- Create arrow puzzle-themed icon
- Make sure it's recognizable at small sizes

### Step 2: Scale Down for Other Sizes

- 512×512 for Play Store
- 192×192, 144×144, 96×96, 72×72, 48×48 for Android

### Step 3: Create Splash Screen

- 1024×1024 or larger
- Include app name, logo, tagline
- Use brand colors

### Step 4: Create Store Graphics

- Feature graphic: 1024×500
- Screenshots: Multiple device sizes
- Promo graphics: 480×320

## Quick Start with Free Tools

### Using Figma (Recommended)

1. Go to figma.com (free account)
2. Create new design file
3. Set artboard to 1024×1024
4. Add arrow puzzle elements
5. Export as PNG
6. Use AppIcon.co to auto-generate other sizes

### Using Canva

1. Go to canva.com
2. Search "App Icon"
3. Customize template with your design
4. Download all sizes at once

## File Structure

```
assets/
  ├── icons/
  │   ├── app_icon_1024.png
  │   ├── splash_icon_1024.png
  │   └── android/
  │       ├── ic_launcher_192.png
  │       ├── ic_launcher_144.png
  │       ├── ic_launcher_96.png
  │       ├── ic_launcher_72.png
  │       └── ic_launcher_48.png
  └── play_store/
      ├── feature_graphic_1024x500.png
      ├── icon_512.png
      ├── screenshots/
      │   ├── phone_1.png
      │   ├── phone_2.png
      │   ├── ...
      │   ├── tablet_1.png
      │   └── tablet_2.png
      └── promo_graphic_480x320.png
```

## Next Steps

1. **Design Master Icon**: Create in Figma/Photoshop
2. **Generate Sizes**: Use AppIcon.co for quick generation
3. **Create Splash Screen**: Use Figma template
4. **Take Screenshots**: Install app, capture gameplay
5. **Create Store Graphics**: Use Canva or design tool
6. **Optimize**: Compress PNGs with TinyPNG
7. **Test**: Preview on different devices

## Resources

- **Figma App Design Kit**: https://www.figma.com
- **AppIcon.co**: https://www.appicon.co
- **Google Play Store Guidelines**: https://play.google.com/console
- **Canva App Icons**: https://www.canva.com
- **TinyPNG (Image Compression)**: https://tinypng.com
