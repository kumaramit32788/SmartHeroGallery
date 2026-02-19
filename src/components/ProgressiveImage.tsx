import React, { useState } from 'react';
import FastImage from '../utils/FastImage';
import { getImageSources } from '../utils/cdn';

type Props = {
  src: string;
  style?: any;
};

export const ProgressiveImage = ({ src, style }: Props) => {
  const sources = getImageSources(src);
  const [current, setCurrent] = useState(sources.preview);

  const onError = () => {
    if (current === sources.preview) {
      setCurrent(sources.processed);
    } else if (current === sources.processed) {
      setCurrent(sources.original);
    }
  };

  return (
    <FastImage
      style={style}
      source={{ uri: current }}
      resizeMode={FastImage.resizeMode.cover}
      onError={onError}
    />
  );
};
