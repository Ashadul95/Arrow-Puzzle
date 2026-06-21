# Arrow Puzzle Game - Development Guide

## Quick Start

### Installation

```bash
npm install
```

### Development Server

```bash
npm start
```

### Mobile Testing

```bash
# iOS
npm run ios

# Android
npm run android

# Web (testing only)
npm run web
```

## Project Architecture

### Core Components

#### GameScreen (`src/components/GameScreen.tsx`)

- Main game loop and logic
- Timer management
- Input handling
- Level progression
- Audio/haptics integration

#### HomeScreen (`src/components/HomeScreen.tsx`)

- Main menu
- Progress tracking
- Achievement display
- Statistics view
- Settings access

#### GameGrid (`src/components/GameGrid.tsx`)

- Renders game board
- Arrow visualization
- Tile interaction
- Path calculation

#### HUD (`src/components/HUD.tsx`)

- Game information display
- Score, health, moves tracking
- Hints and pause button
- Time display

### State Management

Using Zustand for efficient state:

```typescript
useGameStore(); // Game progress and current state
useSettingsStore(); // User preferences
useAchievementStore(); // Achievements tracking
```

### Game Logic

#### Level Generation (`src/data/levelGenerator.ts`)

- Generates 200 unique levels
- Progressive difficulty
- Dynamic grid sizing
- Arrow placement algorithm

#### Game Mechanics (`src/utils/gameLogic.ts`)

- Path calculation
- Collision detection
- Score calculation
- Time formatting

### Audio System

#### Sound Manager (`src/utils/soundManager.ts`)

- Audio playback control
- Volume management
- Sound preloading
- Error handling

#### Haptics Manager (`src/utils/hapticsManager.ts`)

- Vibration feedback
- Different feedback types
- Device compatibility

### Ads Integration

#### Ad Manager (`src/utils/adManager.ts`)

- AdMob configuration
- Ad unit management
- Rewarded ad callbacks
- Ad frequency control

## Development Workflow

### Adding a New Feature

1. **Define Types** (`src/types/index.ts`)

   ```typescript
   export interface NewFeature {
     id: string;
     value: any;
   }
   ```

2. **Create Store** (update `src/store/index.ts`)

   ```typescript
   useNewFeatureStore = create((set) => ({
     features: [],
     addFeature: (f) => set(...)
   }))
   ```

3. **Create Component** (`src/components/NewFeature.tsx`)

   ```typescript
   export const NewFeature: React.FC<Props> = () => {};
   ```

4. **Integrate** into HomeScreen or GameScreen

### Modifying Game Levels

Edit `src/data/levelGenerator.ts`:

```typescript
function generateLevel(levelNumber: number): Level {
  // Adjust difficulty curve
  // Modify grid size progression
  // Change hint availability
  // Adjust time limits
}
```

### Adding Sounds

1. Place MP3 in `assets/sounds/`
2. Add to `SOUNDS` in `src/utils/soundManager.ts`
3. Load in GameScreen `useEffect`
4. Play with `soundManager.playSound(key)`

### Customizing Appearance

Colors and styling in `src/components/*.tsx`:

```typescript
const theme = isDarkMode ? "dark" : "light";
const backgroundColor = theme === "dark" ? "#111827" : "#ffffff";
```

## Testing

### Manual Testing Checklist

- [ ] Game starts without errors
- [ ] Menu displays correctly
- [ ] Level loads properly
- [ ] Arrows render correctly
- [ ] Game controls responsive
- [ ] Score updates correctly
- [ ] Timer counts down
- [ ] Pause/Resume works
- [ ] Settings save
- [ ] Dark mode toggles
- [ ] Sound plays on actions
- [ ] Vibration on interactions
- [ ] Level complete modal shows
- [ ] Next level loads
- [ ] Progress saves

### Testing Specific Levels

In `GameScreen.tsx`, modify initial level:

```typescript
const [level, setLevel] = useState(generateLevel(150)); // Test level 150
```

### Testing Settings

Settings persist in AsyncStorage. To clear:

```javascript
AsyncStorage.multiRemove([
  "game-storage",
  "settings-storage",
  "achievement-storage",
]);
```

## Performance Optimization

### Memoization

Components use `React.memo` and `useCallback` to prevent unnecessary renders.

### Code Splitting

Import components as needed, not globally.

### Asset Optimization

- Compress images
- Use SVG for icons
- Lazy load audio

### Profiling

Use React Native profiler:

```bash
npm start
# Press 'j' in terminal
```

## Debugging

### Console Logs

```typescript
console.log("Debug:", data);
console.error("Error:", error);
```

### React Native Debugger

```bash
# Start debugger
react-native start --debugger-ui

# In app: Shake phone > Debug JS Remotely
```

### Expo CLI Debug

```bash
expo start --clear
```

## Deployment

### Local Build

```bash
# Android
expo prebuild --clean
cd android
./gradlew bundleRelease

# iOS
expo prebuild --clean
cd ios
xcodebuild -workspace ArrowPuzzle.xcworkspace \
  -scheme ArrowPuzzle -configuration Release
```

### EAS Build (Recommended)

```bash
eas build --platform android --profile production
eas build --platform ios --profile production
```

### Submitting

See `DEPLOYMENT.md` for detailed instructions.

## Common Tasks

### Change App Name

1. Update `app.json` name
2. Update `app.json` slug
3. Update `app.json` package name (Android)
4. Update `app.json` bundleIdentifier (iOS)

### Change Colors

1. Update primary color in `App.tsx` navigation theme
2. Update accent colors in components
3. Test in both light and dark modes

### Add New Achievement

1. Add to `achievements` array in `src/store/index.ts`
2. Call `unlockAchievement(id)` when condition met
3. Display in HomeScreen

### Modify Level Difficulty

In `levelGenerator.ts`:

- `getGridSize()` - Change grid progression
- `getRandomArrowType()` - Adjust arrow complexity
- `getDifficultyLevel()` - Modify thresholds
- `generateArrows()` - Change arrow count

### Add New Modals

1. Create component in `src/components/`
2. Add to `Modals.tsx` or create new file
3. Import and use in GameScreen or HomeScreen
4. Handle state with store or local state

## Dependencies Management

### Updating Dependencies

```bash
npm update  # Update to latest compatible versions
npm outdated  # Check what can be updated
```

### Adding New Dependency

```bash
npm install package-name
expo install package-name  # For native packages
```

### Removing Dependency

```bash
npm uninstall package-name
```

## Environment Variables

Create `.env` file:

```
REACT_APP_ADMOB_ANDROID_ID=ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx
REACT_APP_ADMOB_IOS_ID=ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx
```

Access in code:

```typescript
import { REACT_APP_ADMOB_ANDROID_ID } from "@env";
```

## Troubleshooting

### White Screen on Startup

- Clear cache: `npm start -c`
- Check Console.logs
- Verify dependencies installed: `npm install`

### Build Errors

- Clean build: `expo prebuild --clean`
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear Expo cache: `rm -rf ~/.expo`

### Performance Issues

- Profile with React Native Debugger
- Check for unnecessary re-renders
- Optimize images and assets
- Use `React.memo` for heavy components

### Emulator Issues

- Restart emulator
- Clear app data: `adb shell pm clear com.app.package`
- Check device storage: `adb shell df /data`

## Resources

- **Expo Documentation**: https://docs.expo.dev
- **React Native Docs**: https://reactnative.dev
- **TypeScript Handbook**: https://www.typescriptlang.org/docs
- **Zustand Docs**: https://github.com/pmndrs/zustand
- **React Navigation**: https://reactnavigation.org

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes
git add .
git commit -m "feat: add new feature"

# Push to remote
git push origin feature/new-feature

# Create pull request on GitHub
```

## Release Process

1. Update version in `app.json`
2. Update `CHANGELOG.md`
3. Tag release: `git tag v1.0.1`
4. Build for production
5. Submit to stores
6. Monitor crash reports

## Performance Targets

- **Load Time**: < 3 seconds
- **FPS**: 60 consistent
- **Memory**: < 150MB
- **Storage**: < 50MB installed

---

Happy coding! 🚀
