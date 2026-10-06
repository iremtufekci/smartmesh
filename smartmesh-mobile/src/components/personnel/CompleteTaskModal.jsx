import { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../constants/theme';
import { useResponsive } from '../../utils/responsive';

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export default function CompleteTaskModal({ visible, task, saving, onClose, onSubmit }) {
  const { rs } = useResponsive();
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) {
      setNote('');
      setPhotoUri('');
      setPhotoName('');
      setError('');
    }
  }, [visible, task?.id]);

  const handlePickPhoto = async () => {
    setError('');
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Galeri erişimine izin vermeniz gerekiyor.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });

    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > MAX_IMAGE_SIZE) {
        setError('Görsel en fazla 10MB olabilir.');
        return;
      }
      setPhotoUri(asset.uri);
      setPhotoName(asset.fileName || 'secilen-foto.jpg');
    }
  };

  const handleSubmit = () => {
    const trimmedNote = note.trim();
    if (!trimmedNote) {
      setError('Tamamlama açıklaması zorunludur.');
      return;
    }
    if (!photoUri) {
      setError('Tamamlama fotoğrafı zorunludur.');
      return;
    }

    setError('');
    onSubmit({
      resolutionNotes: trimmedNote,
      imageUri: photoUri,
    });
  };

  const handleClose = () => {
    if (saving) return;
    onClose();
  };

  if (!task) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { padding: rs(20), borderRadius: rs(14) }]}>
          <Text style={[styles.title, { fontSize: rs(22) }]}>Görevi Tamamla</Text>
          <Text style={[styles.subtitle, { fontSize: rs(13) }]}>
            {task.code} · {task.title}
          </Text>

          <Text style={styles.label}>Tamamlama Açıklaması</Text>
          <TextInput
            style={[styles.textarea, { fontSize: rs(14), minHeight: rs(100) }]}
            placeholder="Yapılan işlemi kısaca açıklayın..."
            placeholderTextColor="#94a3b8"
            multiline
            value={note}
            onChangeText={setNote}
            editable={!saving}
          />

          <Text style={styles.label}>Saha Fotoğrafı</Text>
          <View style={styles.fileRow}>
            <Pressable style={styles.fileBtn} onPress={handlePickPhoto} disabled={saving}>
              <Text style={styles.fileBtnText}>Dosya Seç</Text>
            </Pressable>
            <Text style={styles.fileHint} numberOfLines={1}>
              {photoName || 'Dosya seçilmedi'}
            </Text>
          </View>

          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={[styles.preview, { height: rs(140), borderRadius: rs(10), marginTop: rs(10) }]}
              resizeMode="cover"
            />
          ) : null}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.actions}>
            <Pressable style={styles.cancelBtn} onPress={handleClose} disabled={saving}>
              <Text style={styles.cancelText}>İptal</Text>
            </Pressable>
            <Pressable
              style={[styles.submitBtn, saving && styles.disabled]}
              onPress={handleSubmit}
              disabled={saving}
            >
              <Text style={styles.submitText}>{saving ? 'Kaydediliyor...' : 'Tamam'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  title: { fontWeight: '800', color: colors.text },
  subtitle: { color: colors.textMuted, marginTop: 4, marginBottom: 16 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e3a8a',
    marginBottom: 8,
    marginTop: 4,
  },
  textarea: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    padding: 12,
    textAlignVertical: 'top',
    color: colors.text,
    backgroundColor: colors.surface,
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fileBtn: {
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  fileBtnText: { fontWeight: '700', color: colors.text, fontSize: 13 },
  fileHint: { flex: 1, color: colors.textMuted, fontSize: 12 },
  preview: {
    width: '100%',
    backgroundColor: '#e2e8f0',
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 20,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  cancelText: { color: colors.primary, fontWeight: '700' },
  submitBtn: {
    backgroundColor: '#15803d',
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  submitText: { color: colors.surface, fontWeight: '700' },
  disabled: { opacity: 0.7 },
});
