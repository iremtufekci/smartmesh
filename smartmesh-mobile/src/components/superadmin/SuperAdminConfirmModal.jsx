import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

export default function SuperAdminConfirmModal({
  visible,
  title,
  userName,
  roleLabel,
  message,
  note,
  confirmLabel,
  confirmVariant = 'primary',
  loading = false,
  onCancel,
  onConfirm,
}) {
  const { rs } = useResponsive();

  const bodyMessage =
    message ||
    (roleLabel
      ? `${userName} (${roleLabel}) kullanıcısını belediye admini olarak atamak istiyor musunuz?`
      : `${userName} kullanıcısının belediye admin yetkisini kaldırmak istiyor musunuz?`);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={() => !loading && onCancel()}>
        <Pressable style={[styles.modal, { borderRadius: rs(14), padding: rs(20) }]} onPress={(e) => e.stopPropagation()}>
          <View style={styles.header}>
            <Text style={[styles.title, { fontSize: rs(18) }]}>{title}</Text>
            <Pressable hitSlop={8} onPress={onCancel} disabled={loading}>
              <Ionicons name="close" size={rs(20)} color={colors.textMuted} />
            </Pressable>
          </View>

          <Text style={[styles.message, { fontSize: rs(14), lineHeight: rs(21), marginTop: rs(12) }]}>
            {userName ? (
              <>
                <Text style={styles.bold}>{userName}</Text>
                {bodyMessage.replace(userName, '').trimStart()}
              </>
            ) : (
              bodyMessage
            )}
          </Text>

          {note ? (
            <View style={[styles.noteBox, { padding: rs(12), marginTop: rs(14), borderRadius: rs(10) }]}>
              <Ionicons name="information-circle-outline" size={rs(16)} color="#2563eb" />
              <Text style={[styles.noteText, { fontSize: rs(12), lineHeight: rs(18) }]}>{note}</Text>
            </View>
          ) : null}

          <View style={[styles.actions, { marginTop: rs(18) }]}>
            <Pressable
              style={[styles.cancelBtn, { paddingVertical: rs(11), paddingHorizontal: rs(16), borderRadius: rs(8) }]}
              onPress={onCancel}
              disabled={loading}
            >
              <Text style={[styles.cancelText, { fontSize: rs(13) }]}>İptal</Text>
            </Pressable>
            <Pressable
              style={[
                styles.confirmBtn,
                confirmVariant === 'danger' && styles.confirmBtnDanger,
                { paddingVertical: rs(11), paddingHorizontal: rs(16), borderRadius: rs(8) },
              ]}
              onPress={onConfirm}
              disabled={loading}
            >
              <Text style={[styles.confirmText, { fontSize: rs(13) }]}>
                {loading ? 'İşleniyor...' : confirmLabel}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modal: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontWeight: '800',
    color: colors.primary,
    flex: 1,
  },
  message: {
    color: colors.textMuted,
  },
  bold: {
    fontWeight: '800',
    color: colors.text,
  },
  noteBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  noteText: {
    flex: 1,
    color: '#1e40af',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: colors.surface,
  },
  cancelText: {
    color: colors.primary,
    fontWeight: '700',
  },
  confirmBtn: {
    backgroundColor: colors.primary,
  },
  confirmBtnDanger: {
    backgroundColor: '#b91c1c',
  },
  confirmText: {
    color: colors.surface,
    fontWeight: '700',
  },
});
