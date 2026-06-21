import React, { useCallback, useMemo } from 'react';
import { View, StyleSheet, Dimensions, Pressable, useColorScheme } from 'react-native';
import Svg, { Rect, Polygon } from 'react-native-svg';
import { Arrow, GameTile } from '../types';
import { getArrowRotation, calculatePath } from '../utils/gameLogic';
import { hapticsManager } from '../utils/hapticsManager';
import { useSettingsStore } from '../store';

interface GameGridProps {
  arrows: Arrow[];
  gridSize: number;
  selectedTiles: Set<string>;
  onTilePress: (row: number, col: number) => void;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const TILE_SIZE = (SCREEN_WIDTH - 32) / 6; // Max 6 tiles in a row with padding

export const GameGrid: React.FC<GameGridProps> = ({
  arrows,
  gridSize,
  selectedTiles,
  onTilePress,
}) => {
  const colorScheme = useColorScheme();
  const isDarkMode = useSettingsStore((state) => state.darkMode);
  const theme = isDarkMode || colorScheme === 'dark' ? 'dark' : 'light';

  const actualTileSize = (SCREEN_WIDTH - 32) / gridSize;

  const tiles = useMemo(() => {
    const result: GameTile[] = [];
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        result.push({
          id: `${row}-${col}`,
          row,
          col,
          isSelected: selectedTiles.has(`${row}-${col}`),
          isPath: false,
          arrowCount: 0,
        });
      }
    }
    return result;
  }, [gridSize, selectedTiles]);

  const handleTilePress = useCallback(
    (row: number, col: number) => {
      hapticsManager.light();
      onTilePress(row, col);
    },
    [onTilePress]
  );

  const getBackgroundColor = (tile: GameTile): string => {
    if (tile.isSelected) return '#6366f1';
    if (tile.isPath) return '#e0e7ff';
    return theme === 'dark' ? '#1f2937' : '#f3f4f6';
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme === 'dark' ? '#111827' : '#ffffff',
        },
      ]}
    >
      <View
        style={[
          styles.gridContainer,
          {
            width: actualTileSize * gridSize,
            height: actualTileSize * gridSize,
          },
        ]}
      >
        {tiles.map((tile) => (
          <Pressable
            key={tile.id}
            style={[
              styles.tile,
              {
                width: actualTileSize,
                height: actualTileSize,
                backgroundColor: getBackgroundColor(tile),
                borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
              },
            ]}
            onPress={() => handleTilePress(tile.row, tile.col)}
          >
            <View style={styles.tileContent}>
              {arrows.find((a) => a.row === tile.row && a.col === tile.col) && (
                <ArrowIcon
                  arrow={arrows.find((a) => a.row === tile.row && a.col === tile.col)!}
                  size={actualTileSize * 0.6}
                />
              )}
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

interface ArrowIconProps {
  arrow: Arrow;
  size: number;
}

const ArrowIcon: React.FC<ArrowIconProps> = ({ arrow, size }) => {
  const rotation = getArrowRotation(arrow.direction);
  const arrowCount = arrow.type === 'single' ? 1 : arrow.type === 'double' ? 2 : 3;

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ transform: [{ rotate: `${rotation}deg` }] }}
    >
      {/* Arrow body */}
      <Rect x={35} y={30} width={30} height={50} fill="#6366f1" rx={5} />
      
      {/* Arrow head - triangle */}
      <Polygon points="50,10 70,30 30,30" fill="#6366f1" />

      {/* Indicators for arrow type */}
      {arrowCount > 1 && (
        <>
          <Rect x={35} y={45} width={30} height={3} fill="#ffffff" opacity={0.7} />
        </>
      )}
      {arrowCount > 2 && (
        <>
          <Rect x={35} y={60} width={30} height={3} fill="#ffffff" opacity={0.7} />
        </>
      )}
    </Svg>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  gridContainer: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignContent: 'flex-start',
  },
  tile: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
