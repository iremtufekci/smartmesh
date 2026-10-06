import { Image, StyleSheet, View } from 'react-native';
import { usePortalIdentity } from '../../context/PortalIdentityContext';

const DEFAULT_LOGO = require('../../../assets/logo.png');

export default function BrandLogo({ height = 32, width, style, accessibilityLabel = 'SmartMesh' }) {
  const { logoUri } = usePortalIdentity();
  const source = logoUri ? { uri: logoUri } : DEFAULT_LOGO;
  const imageWidth = width ?? Math.round(height * 3.2);

  return (
    <View style={[styles.wrap, style]}>
      <Image
        source={source}
        style={{ width: imageWidth, height }}
        resizeMode="contain"
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
});
