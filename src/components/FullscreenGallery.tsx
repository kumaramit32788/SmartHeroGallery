import React, { useRef, useState, useEffect } from 'react';
import {
  Modal,
  Dimensions,
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Image,
} from 'react-native';

import PagerView from 'react-native-pager-view';
import ImageZoom from 'react-native-image-pan-zoom';
import type { ImageZoomProps } from 'react-native-image-pan-zoom';
import Video from 'react-native-video';
import FastImage from '../utils/FastImage';
import { GalleryItem } from '../types/gallery';
import { getImageSources, getVideoSources } from '../utils/cdn';

const { width, height } = Dimensions.get('window');

const ImageZoomWithChildren = ImageZoom as React.ComponentType<
  ImageZoomProps & { children?: React.ReactNode }
>;

type Props = {
  visible: boolean;
  data: GalleryItem[];
  index: number;
  onClose: () => void;
};

export const FullscreenGallery = ({
  visible,
  data,
  index,
  onClose,
}: Props) => {
  const pagerRef = useRef<PagerView>(null);
  const [currentPage, setCurrentPage] = useState(index);

  useEffect(() => {
    if (visible) {
      setCurrentPage(index);
      pagerRef.current?.setPage(index);
    }
  }, [visible, index]);

  const onPageSelected = (e: { nativeEvent: { position: number } }) => {
    setCurrentPage(e.nativeEvent.position);
  };

  const goPrev = () => {
    if (currentPage <= 0) return;
    const next = currentPage - 1;
    pagerRef.current?.setPage(next);
    setCurrentPage(next);
  };

  const goNext = () => {
    if (currentPage >= data.length - 1) return;
    const next = currentPage + 1;
    pagerRef.current?.setPage(next);
    setCurrentPage(next);
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent>
      <PagerView
        ref={pagerRef}
        key={`pager-${index}`}
        style={styles.pager}
        initialPage={index}
        onPageSelected={onPageSelected}
      >
        {data.map((item, i) => {
          if (item.type === 'image') {
            const src = getImageSources(item.src).original;
            return (
              <View key={i} style={styles.page}>
                <ImageZoomWithChildren
                  cropWidth={width}
                  cropHeight={height}
                  imageWidth={width}
                  imageHeight={height}
                >
                  <FastImage
                    style={styles.fullMedia}
                    source={{ uri: src }}
                    resizeMode={FastImage.resizeMode.contain}
                  />
                </ImageZoomWithChildren>
              </View>
            );
          }

          const videoSources = getVideoSources(item.src);
          const isCurrentVideoPage = i === currentPage;
          return (
            <View key={i} style={styles.page}>
              {isCurrentVideoPage ? (
                <Video
                  source={{ uri: videoSources.video.original }}
                  style={styles.fullMedia}
                  resizeMode="contain"
                  controls
                  paused={false}
                />
              ) : (
                <Image
                  source={{ uri: videoSources.poster.original }}
                  style={styles.fullMedia}
                  resizeMode="contain"
                />
              )}
            </View>
          );
        })}
      </PagerView>

      <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      {data.length > 1 && (
        <>
          {currentPage > 0 && (
            <TouchableOpacity onPress={goPrev} style={[styles.navBtn, styles.navLeft]}>
              <Text style={styles.navText}>‹</Text>
            </TouchableOpacity>
          )}
          {currentPage < data.length - 1 && (
            <TouchableOpacity onPress={goNext} style={[styles.navBtn, styles.navRight]}>
              <Text style={styles.navText}>›</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  pager: { flex: 1, backgroundColor: '#000' },
  page: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  fullMedia: { width, height },
  closeBtn: { position: 'absolute', top: 40, right: 20, zIndex: 20 },
  closeText: { color: '#fff', fontSize: 22 },
  navBtn: {
    position: 'absolute',
    top: '50%',
    marginTop: -24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  navLeft: { left: 16 },
  navRight: { right: 16 },
  navText: { color: '#fff', fontSize: 32 },
});
