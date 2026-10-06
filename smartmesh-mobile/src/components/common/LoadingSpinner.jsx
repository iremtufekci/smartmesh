import { ActivityIndicator, View } from 'react-native';
import { colors } from '../../constants/theme';

export default function LoadingSpinner() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}
