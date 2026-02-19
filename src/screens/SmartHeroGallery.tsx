import React, { useMemo, useRef, useState, useCallback } from 'react';
import {
  View,
  FlatList,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  Text,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { useGallery } from '../hooks/useGallary';
import { buildPages } from '../utils/buildPages';
import { ProgressiveImage } from '../components/ProgressiveImage';
import { ProgressiveVideo } from '../components/ProgressiveVideo';
import { FullscreenGallery } from '../components/FullscreenGallery';

const { width } = Dimensions.get('window');
const PAGE_WIDTH = width;
const HERO_HEIGHT = 280;

const Tile = ({
  item,
  isPageVisible,
  onPress,
}: {
  item: any;
  isPageVisible?: boolean;
  onPress?: () => void;
}) => {
  const content =
    item.type === 'video' ? (
      <ProgressiveVideo src={item.src} style={styles.tile} paused={!isPageVisible} />
    ) : (
      <ProgressiveImage src={item.src} style={styles.tile} />
    );
  return (
    <TouchableOpacity style={styles.tileTouchable} onPress={onPress} activeOpacity={1}>
      {content}
    </TouchableOpacity>
  );
};

const Page = React.memo(
  ({
    page,
    index,
    isFirstPage,
    isVisible,
    onTilePress,
  }: {
    page: any;
    index: number;
    isFirstPage: boolean;
    isVisible: boolean;
    onTilePress: (flatIndex: number) => void;
  }) => {
    const base = index * 3;
    return (
      <View style={styles.page}>
        <View style={styles.left}>
          <Tile item={page.left} isPageVisible={isVisible} onPress={() => onTilePress(base)} />
        </View>
        <View style={styles.right}>
          <View style={styles.rightTile}>
            <Tile item={page.rightTop} isPageVisible={isVisible} onPress={() => onTilePress(base + 1)} />
          </View>
          <View style={styles.rightTile}>
            <Tile item={page.rightBottom} isPageVisible={isVisible} onPress={() => onTilePress(base + 2)} />
          </View>
        </View>
      </View>
    );
  }
);

export const SmartHeroGallery = () => {
  const { gallery } = useGallery();
  const flatListRef = useRef<FlatList>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [showNudge, setShowNudge] = useState(true);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [fullscreenIndex, setFullscreenIndex] = useState(0);

  const pages = useMemo(() => buildPages(gallery), [gallery]);
  const flatData = useMemo(
    () => pages.flatMap((p) => [p.left, p.rightTop, p.rightBottom]),
    [pages]
  );

  const onTilePress = useCallback((flatIndex: number) => {
    setFullscreenIndex(flatIndex);
    setFullscreenOpen(true);
  }, []);

  const onMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const page = Math.round(e.nativeEvent.contentOffset.x / PAGE_WIDTH);
      setCurrentPage(page);
      if (page !== 0) setShowNudge(false);
    },
    []
  );

  const goNext = useCallback(() => {
    flatListRef.current?.scrollToIndex({ index: 1, animated: true });
    setShowNudge(false);
  }, []);

  return (
    <View style={styles.container}>

      <FlatList
        ref={flatListRef}
        data={pages}
        keyExtractor={(item) => `${item.left._id}-${item.rightTop._id}-${item.rightBottom._id}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <Page
            page={item}
            index={index}
            isFirstPage={index === 0}
            isVisible={index === currentPage}
            onTilePress={onTilePress}
          />
        )}
        removeClippedSubviews
        windowSize={3}
        maxToRenderPerBatch={2}
        initialNumToRender={2}
        onMomentumScrollEnd={onMomentumScrollEnd}
        getItemLayout={(_, i) => ({
          length: PAGE_WIDTH,
          offset: PAGE_WIDTH * i,
          index: i,
        })}
      />

      {/* NUDGE - red circle, white arrow (reference) */}
      {currentPage === 0 && showNudge && (
        <TouchableOpacity style={styles.nudge} onPress={goNext} activeOpacity={0.8}>
          <Text style={styles.nudgeArrow}>›</Text>
        </TouchableOpacity>
      )}

      {/* Page dots indicator */}
      {pages.length > 1 && (
        <View style={styles.dotsContainer}>
          {pages.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === currentPage && styles.dotActive]}
            />
          ))}
        </View>
      )}

      <FullscreenGallery
        visible={fullscreenOpen}
        data={flatData}
        index={fullscreenIndex}
        onClose={() => setFullscreenOpen(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  page: {
    width: PAGE_WIDTH,
    height: HERO_HEIGHT,
    flexDirection: 'row',
  },
  left: {
    flex: 1,
    height: HERO_HEIGHT,
    padding: 4,
  },
  right: { flex: 1 },
  rightTile: { flex: 1, padding: 4 },
  tile: { flex: 1, borderRadius: 10, overflow: 'hidden' },
  tileTouchable: { flex: 1 },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 60,
    paddingLeft: 16,
    justifyContent: 'flex-start',
  },
  logo: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  tagline: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
  },
  nudge: {
    position: 'absolute',
    right: 12,
    top: '50%',
    marginTop: -24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E53935',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  nudgeArrow: { color: '#fff', fontSize: 28, fontWeight: '300' },
  dotsContainer: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    zIndex: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  dotActive: {
    backgroundColor: 'red',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});