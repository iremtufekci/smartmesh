import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import {
  DEFAULT_MAP_DELTA,
  SAMSUN_CENTER,
  SELECTED_MAP_DELTA,
  toMapRegion,
} from '../../constants/map';
import { colors } from '../../constants/theme';

export default function MapPickerModal({ visible, initialPosition, onClose, onConfirm }) {
  const mapRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const initialRegion = useMemo(() => {
    if (initialPosition?.latitude && initialPosition?.longitude) {
      return toMapRegion(initialPosition, SELECTED_MAP_DELTA);
    }
    return toMapRegion(SAMSUN_CENTER, DEFAULT_MAP_DELTA);
  }, [initialPosition]);

  const focusOnSamsun = () => {
    mapRef.current?.animateToRegion(initialRegion, 0);
  };

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      mapRef.current?.animateToRegion(initialRegion, 0);
    }, 250);
    return () => clearTimeout(timer);
  }, [visible, initialRegion]);

  useEffect(() => {
    if (!visible) return;
    if (initialPosition?.latitude && initialPosition?.longitude) {
      setSelected({
        latitude: initialPosition.latitude,
        longitude: initialPosition.longitude,
      });
      return;
    }
    setSelected(null);
    setLocationError('');
  }, [visible, initialPosition]);

  const handleMapPress = (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    setSelected({ latitude, longitude });
    setLocationError('');
  };

  const handleUseMyLocation = async () => {
    setLocating(true);
    setLocationError('');
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocationError('Konum izni verilmedi.');
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const position = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };
      setSelected(position);
      mapRef.current?.animateToRegion(toMapRegion(position, SELECTED_MAP_DELTA), 400);
    } catch {
      setLocationError('Konum alınamadı. Haritadan manuel seçin.');
    } finally {
      setLocating(false);
    }
  };

  const handleConfirm = () => {
    if (!selected) return;
    onConfirm({
      lat: selected.latitude,
      lng: selected.longitude,
    });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Haritadan Konum Seçin</Text>
          <Pressable onPress={onClose} hitSlop={8} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>

        <Text style={styles.hint}>
          Samsun haritasında sorunun bulunduğu noktaya dokunun veya konumunuzu kullanın.
        </Text>

        {selected ? (
          <Text style={styles.coords}>
            {selected.latitude.toFixed(6)}° N, {selected.longitude.toFixed(6)}° E
          </Text>
        ) : (
          <Text style={styles.coordsMuted}>Henüz konum seçilmedi</Text>
        )}

        <View style={styles.mapWrap}>
          <MapView
            key={visible ? 'map-open' : 'map-closed'}
            ref={mapRef}
            style={styles.map}
            initialRegion={initialRegion}
            onMapReady={focusOnSamsun}
            onPress={handleMapPress}
            showsUserLocation
            showsMyLocationButton={false}
          >
            {selected ? <Marker coordinate={selected} /> : null}
          </MapView>
        </View>

        {locationError ? <Text style={styles.errorText}>{locationError}</Text> : null}

        <Pressable
          style={[styles.locationBtn, locating && styles.btnDisabled]}
          onPress={handleUseMyLocation}
          disabled={locating}
        >
          {locating ? (
            <ActivityIndicator color="#1e3a8a" size="small" />
          ) : (
            <Ionicons name="locate-outline" size={18} color="#1e3a8a" />
          )}
          <Text style={styles.locationBtnText}>
            {locating ? 'Konum alınıyor...' : 'Konumumu Kullan'}
          </Text>
        </Pressable>

        <View style={styles.actions}>
          <Pressable style={[styles.actionBtn, styles.ghostBtn]} onPress={onClose}>
            <Text style={styles.ghostBtnText}>İptal</Text>
          </Pressable>
          <Pressable
            style={[styles.actionBtn, styles.primaryBtn, !selected && styles.btnDisabled]}
            onPress={handleConfirm}
            disabled={!selected}
          >
            <Text style={styles.primaryBtnText}>Konumu Onayla</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    flex: 1,
  },
  closeBtn: {
    padding: 4,
  },
  hint: {
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
    marginBottom: 8,
  },
  coords: {
    fontSize: 12,
    color: '#1e3a8a',
    fontWeight: '600',
    marginBottom: 10,
  },
  coordsMuted: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 10,
  },
  mapWrap: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minHeight: 280,
  },
  map: {
    flex: 1,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
  },
  locationBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e3a8a',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ghostBtn: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  ghostBtnText: {
    color: colors.textMuted,
    fontWeight: '700',
  },
  primaryBtn: {
    backgroundColor: '#1e3a8a',
  },
  primaryBtnText: {
    color: colors.surface,
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.55,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 8,
  },
});
