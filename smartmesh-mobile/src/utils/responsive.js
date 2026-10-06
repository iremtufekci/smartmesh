import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

function scale(size, width) {
  return (width / BASE_WIDTH) * size;
}

function verticalScale(size, height) {
  return (height / BASE_HEIGHT) * size;
}

function moderateScale(size, width, factor = 0.45) {
  return size + (scale(size, width) - size) * factor;
}

export function useResponsive() {
  const { width, height, fontScale } = useWindowDimensions();

  return useMemo(() => {
    const isSmall = width < 360;
    const isCompact = width < 390;
    const isLarge = width >= 414;

    const rs = (size) => Math.round(moderateScale(size, width) / fontScale);
    const vs = (size) => Math.round(verticalScale(size, height));

    return {
      width,
      height,
      isSmall,
      isCompact,
      isLarge,
      rs,
      vs,
      wp: (pct) => (width * pct) / 100,
      hp: (pct) => (height * pct) / 100,
      horizontalPadding: rs(isSmall ? 12 : 16),
      bottomScrollPadding: vs(isSmall ? 24 : 32),
    };
  }, [width, height, fontScale]);
}
