import React, { useState } from 'react';
import { View, Image, StyleSheet, Platform } from 'react-native';
import Video from 'react-native-video';
import { getVideoSources } from '../utils/cdn';

type Props = {
  src: string;
  style?: any;
  paused?: boolean;
};

const isValidUri = (uri: string) => typeof uri === 'string' && uri.length > 0 && uri.startsWith('http');

/** Set to false to disable native Video on iOS if it crashes (show poster only). */
const USE_VIDEO_ON_IOS = true;

function PosterOnly({ posterUri, style }: { posterUri: string; style?: any }) {
  return (
    <View style={[styles.container, style]}>
      {isValidUri(posterUri) ? (
        <Image source={{ uri: posterUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <View style={StyleSheet.absoluteFill} />
      )}
    </View>
  );
}

export const ProgressiveVideo = ({ src, style, paused = false }: Props) => {
  if (!src?.trim()) {
    return <View style={[styles.placeholder, style]} />;
  }

  const sources = getVideoSources(src);
  const [videoUri, setVideoUri] = useState(sources.video.processed);
  const [posterUri, setPosterUri] = useState(sources.poster.preview);
  const [playbackFailed, setPlaybackFailed] = useState(false);

  const onVideoError = () => {
    if (videoUri === sources.video.processed) {
      setVideoUri(sources.video.original);
    } else {
      setPlaybackFailed(true);
    }
  };

  const safeVideoUri = isValidUri(videoUri) ? videoUri : sources.video.original;
  const safePosterUri = isValidUri(posterUri) ? posterUri : sources.poster.original;

  if (!isValidUri(safeVideoUri)) {
    return <View style={[styles.placeholder, style]} />;
  }

  if (playbackFailed) {
    return <PosterOnly posterUri={safePosterUri} style={style} />;
  }

  const isVisible = !paused;
  const isIOS = Platform.OS === 'ios';

  if (isIOS && !USE_VIDEO_ON_IOS) {
    return <PosterOnly posterUri={safePosterUri} style={style} />;
  }

  if (!isVisible) {
    return <PosterOnly posterUri={safePosterUri} style={style} />;
  }

  return (
    <View style={[styles.container, style]}>
      <Video
        key={src}
        source={{ uri: safeVideoUri }}
        poster={isValidUri(safePosterUri) ? safePosterUri : undefined}
        posterResizeMode="cover"
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
        repeat
        muted
        onError={onVideoError}
        ignoreSilentSwitch="obey"
        playInBackground={false}
        playWhenInactive={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
  placeholder: { flex: 1, backgroundColor: '#1a1a1a' },
});
