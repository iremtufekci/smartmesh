import { StyleSheet, TextInput } from 'react-native';
import { colors, spacing } from '../../constants/theme';

export default function Input(props) {
  return <TextInput style={styles.input} placeholderTextColor={colors.textMuted} {...props} />;
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.md,
    color: colors.text,
  },
});
