import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import MapPickerModal from '../../components/citizen/MapPickerModal';
import { USE_MOCK_API } from '../../config/devMode';
import { SELECTED_MAP_DELTA } from '../../constants/map';
import { colors, spacing } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { buildAddressText, reverseGeocode } from '../../utils/geocoding';
import { getApiErrorMessage } from '../../utils/apiErrors';
import * as issueService from '../../services/issueService';

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
export default function CitizenReportFormScreen({ navigation }) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [il, setIl] = useState('');
  const [ilce, setIlce] = useState('');
  const [mahalle, setMahalle] = useState('');
  const [sokak, setSokak] = useState('');
  const [binaNo, setBinaNo] = useState('');
  const [imageUri, setImageUri] = useState('');
  const [location, setLocation] = useState(null);
  const [locationSelected, setLocationSelected] = useState(false);
  const [mapModalVisible, setMapModalVisible] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formKey, setFormKey] = useState(0);
  const submittedRef = useRef(false);

  const resetForm = useCallback(() => {
    setTitle('');
    setDescription('');
    setIl('');
    setIlce('');
    setMahalle('');
    setSokak('');
    setBinaNo('');
    setImageUri('');
    setLocation(null);
    setLocationSelected(false);
    setMapModalVisible(false);
    setAddressLoading(false);
    setErrors({});
    setFormKey((key) => key + 1);
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        if (submittedRef.current) {
          submittedRef.current = false;
          setTitle('');
          setDescription('');
          setIl('');
          setIlce('');
          setMahalle('');
          setSokak('');
          setBinaNo('');
          setImageUri('');
          setLocation(null);
          setLocationSelected(false);
          setMapModalVisible(false);
          setAddressLoading(false);
          setErrors({});
          setFormKey((key) => key + 1);
        }
      };
    }, []),
  );

  const finishSubmitSuccess = useCallback(
    (message) => {
      submittedRef.current = true;
      resetForm();
      navigation.navigate('CitizenRequests');
      Alert.alert('Başarılı', message);
    },
    [navigation, resetForm],
  );

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('İzin gerekli', 'Galeri erişimine izin vermeniz gerekiyor.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > MAX_IMAGE_SIZE) {
        setErrors((prev) => ({ ...prev, image: 'Görsel en fazla 10MB olabilir.' }));
        return;
      }
      setImageUri(asset.uri);
      setErrors((prev) => ({ ...prev, image: '' }));
    }
  };

  const handleMapConfirm = async (position) => {
    setLocation({ latitude: position.lat, longitude: position.lng });
    setLocationSelected(true);
    setMapModalVisible(false);
    setErrors((prev) => ({ ...prev, location: '' }));
    setAddressLoading(true);

    try {
      const address = await reverseGeocode(position.lat, position.lng);
      setIl(address.il);
      setIlce(address.ilce);
      setMahalle(address.mahalle);
      setSokak(address.sokak);
      setBinaNo(address.binaNo);
      setErrors((prev) => ({
        ...prev,
        il: '',
        ilce: '',
        mahalle: '',
        sokak: '',
        binaNo: '',
      }));
    } catch {
      Alert.alert(
        'Adres',
        'Konum seçildi fakat adres otomatik doldurulamadı. Lütfen adres alanlarını elle tamamlayın.',
      );
    } finally {
      setAddressLoading(false);
    }
  };

  const getSubmitErrorMessage = (error) =>
    getApiErrorMessage(error, 'Bildirim gönderilirken bir hata oluştu.');
  const validate = () => {
    const next = {};
    if (!imageUri) next.image = 'Görsel yüklemek zorunludur.';
    if (!locationSelected || !location) next.location = 'Haritadan konum seçmek zorunludur.';
    if (!il.trim()) next.il = 'İl bilgisi zorunludur.';
    if (!ilce.trim()) next.ilce = 'İlçe bilgisi zorunludur.';
    if (!mahalle.trim()) next.mahalle = 'Mahalle bilgisi zorunludur.';
    if (!sokak.trim()) next.sokak = 'Sokak bilgisi zorunludur.';
    if (!binaNo.trim()) next.binaNo = 'Bina no zorunludur.';
    if (!title.trim()) next.title = 'Başlık girmek zorunludur.';
    if (!description.trim()) next.description = 'Açıklama girmek zorunludur.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    if (!USE_MOCK_API && !user?.id) {
      Alert.alert('Hata', 'Bildirim göndermek için giriş yapmalısınız.');
      return;
    }

    setSubmitting(true);
    try {
      if (USE_MOCK_API) {
        await new Promise((r) => setTimeout(r, 800));
        finishSubmitSuccess(
          'Bildiriminiz demo modda kaydedildi. SmartMesh AI: Elektrik — Öncelik: Orta.',
        );
        return;
      }

      const adressText = buildAddressText({ il, ilce, mahalle, sokak, binaNo });
      const response = await issueService.createIssue({
        imageUri,
        title: title.trim(),
        description: description.trim(),
        adressText,
        latitude: location.latitude,
        longitude: location.longitude,
      });

      const ai = response?.smartMeshAi;
      const isUncertain = !ai?.category || ai.category === 'Belirsiz';
      const aiNote = isUncertain
        ? '\n\nSmartMesh AI servisine ulaşılamadı. Kategori geçici olarak "Belirsiz" kaydedildi.\n(smartmesh-ai servisinin çalıştığından emin olun)'
        : `\n\nSmartMesh AI (Groq)\nKategori: ${ai.category}\nÖncelik: ${ai.priorityLabel}${ai.reason ? `\nGerekçe: ${ai.reason}` : ''}`;

      finishSubmitSuccess(
        `Bildiriminiz iletildi.${isUncertain ? '' : ' Yapay zeka tarafından kategorize edildi.'}${aiNote}`,
      );
    } catch (error) {
      Alert.alert('Hata', getSubmitErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const renderLabel = (text) => (
    <Text style={styles.label}>
      {text} <Text style={styles.required}>*</Text>
    </Text>
  );

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.topHeader}>
        <Pressable style={styles.backBtn} onPress={() => navigation.navigate('CitizenHome')}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.topTitle}>Yeni Sorun Bildirimi</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View key={formKey} style={styles.card}>
          {renderLabel('GÖRSEL YÜKLE')}
          <Pressable style={styles.uploadZone} onPress={pickImage}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={32} color={colors.textMuted} />
                <Text style={styles.uploadTitle}>Görseli sürükleyin veya dosya seçin</Text>
                <Text style={styles.uploadHint}>PNG, JPG (Maks. 10MB)</Text>
              </>
            )}
          </Pressable>
          {errors.image ? <Text style={styles.errorText}>{errors.image}</Text> : null}

          {renderLabel('BAŞLIK')}
          <TextInput
            style={styles.input}
            placeholder="Sorunu kısaca özetleyin..."
            placeholderTextColor={colors.muted}
            value={title}
            onChangeText={setTitle}
          />
          {errors.title ? <Text style={styles.errorText}>{errors.title}</Text> : null}

          {renderLabel('KONUM (HARİTA)')}
          <View style={styles.mapPreview}>
            {locationSelected && location ? (
              <MapView
                style={styles.mapPreviewMap}
                region={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                  latitudeDelta: SELECTED_MAP_DELTA,
                  longitudeDelta: SELECTED_MAP_DELTA,
                }}                scrollEnabled={false}
                zoomEnabled={false}
                rotateEnabled={false}
                pitchEnabled={false}
                pointerEvents="none"
              >
                <Marker coordinate={location} />
              </MapView>            ) : (
              <Ionicons name="map-outline" size={48} color="#cbd5e1" />
            )}
            <View style={styles.mapBadge}>
              <Text style={styles.mapBadgeText}>
                {addressLoading
                  ? 'Adres alınıyor...'
                  : locationSelected
                    ? 'Konum seçildi'
                    : 'Henüz konum seçilmedi'}
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.mapBtn}
            onPress={() => setMapModalVisible(true)}
            disabled={addressLoading}
          >
            {addressLoading ? (
              <ActivityIndicator color="#1e3a8a" size="small" />
            ) : (
              <Ionicons name="open-outline" size={16} color="#1e3a8a" />
            )}
            <Text style={styles.mapBtnText}>
              {addressLoading ? 'Adres dolduruluyor...' : 'Haritada Seç'}
            </Text>
          </Pressable>
          {errors.location ? <Text style={styles.errorText}>{errors.location}</Text> : null}

          {renderLabel('İL')}
          <TextInput
            style={styles.input}
            placeholder="İl"
            placeholderTextColor={colors.muted}
            value={il}
            onChangeText={setIl}
          />
          {errors.il ? <Text style={styles.errorText}>{errors.il}</Text> : null}

          {renderLabel('İLÇE')}
          <TextInput
            style={styles.input}
            placeholder="İlçe"
            placeholderTextColor={colors.muted}
            value={ilce}
            onChangeText={setIlce}
          />
          {errors.ilce ? <Text style={styles.errorText}>{errors.ilce}</Text> : null}

          {renderLabel('MAHALLE')}
          <TextInput
            style={styles.input}
            placeholder="Mahalle"
            placeholderTextColor={colors.muted}
            value={mahalle}
            onChangeText={setMahalle}
          />
          {errors.mahalle ? <Text style={styles.errorText}>{errors.mahalle}</Text> : null}

          {renderLabel('SOKAK')}
          <TextInput
            style={styles.input}
            placeholder="Sokak / cadde"
            placeholderTextColor={colors.muted}
            value={sokak}
            onChangeText={setSokak}
          />
          {errors.sokak ? <Text style={styles.errorText}>{errors.sokak}</Text> : null}

          {renderLabel('BİNA NO')}
          <TextInput
            style={styles.input}
            placeholder="Bina numarası"
            placeholderTextColor={colors.muted}
            value={binaNo}
            onChangeText={setBinaNo}
          />
          {errors.binaNo ? <Text style={styles.errorText}>{errors.binaNo}</Text> : null}

          {renderLabel('AÇIKLAMA')}
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Lütfen sorunun detaylarını mühendislik titizliğiyle açıklayınız..."
            placeholderTextColor={colors.muted}
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />
          {errors.description ? <Text style={styles.errorText}>{errors.description}</Text> : null}

          {locationSelected ? (
            <Text style={styles.addressPreview}>
              Adres: {buildAddressText({ il, ilce, mahalle, sokak, binaNo })}
            </Text>
          ) : null}

          <View style={styles.divider} />

          <Pressable
            style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.surface} size="small" />
            ) : (
              <Ionicons name="send" size={16} color={colors.surface} />
            )}
            <Text style={styles.submitText}>
              {submitting ? 'AI ANALİZ EDİLİYOR...' : 'GÖNDER'}
            </Text>
          </Pressable>

          <Text style={styles.footerNote}>
            * Kategori ve öncelik SmartMesh AI tarafından otomatik belirlenir.
          </Text>
        </View>
      </ScrollView>

      <MapPickerModal
        visible={mapModalVisible}
        initialPosition={location}
        onClose={() => setMapModalVisible(false)}
        onConfirm={handleMapConfirm}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#eef4ff' },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#e8eef8',
    borderBottomWidth: 1,
    borderBottomColor: '#dbeafe',
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e3a8a',
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 4,
  },
  required: { color: colors.danger },
  uploadZone: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    borderRadius: 10,
    backgroundColor: '#fafafa',
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    marginBottom: 8,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 160,
    borderRadius: 8,
  },
  uploadTitle: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  uploadHint: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textMuted,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: colors.text,
    marginBottom: 4,
  },
  textarea: {
    minHeight: 110,
    paddingTop: 12,
  },
  mapPreview: {
    height: 120,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    overflow: 'hidden',
  },
  mapPreviewMap: {
    ...StyleSheet.absoluteFillObject,
  },
  mapBadge: {
    position: 'absolute',
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  mapBadgeText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    marginBottom: 8,
  },
  mapBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e3a8a',
  },
  addressPreview: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 8,
    marginBottom: 4,
  },
  divider: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#cbd5e1',
    marginVertical: 20,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#1e3a8a',
    borderRadius: 10,
    paddingVertical: 15,
  },
  submitBtnDisabled: { opacity: 0.7 },
  submitText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  footerNote: {
    marginTop: 14,
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginBottom: 6,
  },
});
