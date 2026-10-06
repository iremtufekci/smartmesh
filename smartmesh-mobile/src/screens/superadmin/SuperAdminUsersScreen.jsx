import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import SuperAdminConfirmModal from '../../components/superadmin/SuperAdminConfirmModal';
import SuperAdminHubTabs, { SuperAdminManagerTabs } from '../../components/superadmin/SuperAdminHubTabs';
import SuperAdminMobileHeader from '../../components/superadmin/SuperAdminMobileHeader';
import SuperAdminUserListRow from '../../components/superadmin/SuperAdminUserListRow';
import SuperAdminUserStatCard from '../../components/superadmin/SuperAdminUserStatCard';
import { colors } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import * as superAdminService from '../../services/superAdminService';
import {
  buildAdminStatCards,
  buildManagedStatCards,
  mapAdminListRow,
  mapManagedListRow,
} from '../../utils/superAdminUserHelpers';
import { useResponsive } from '../../utils/responsive';

export default function SuperAdminUsersScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { rs, horizontalPadding, bottomScrollPadding, isSmall } = useResponsive();

  const [hubTab, setHubTab] = useState('admins');
  const [managedTab, setManagedTab] = useState('workers');
  const [adminStats, setAdminStats] = useState({ total: 0, online: 0, suspended: 0 });
  const [managedStats, setManagedStats] = useState({
    workers: { total: 0, online: 0, suspended: 0 },
    citizens: { total: 0, online: 0, suspended: 0 },
  });
  const [admins, setAdmins] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [promoteUser, setPromoteUser] = useState(null);
  const [revokeAdmin, setRevokeAdmin] = useState(null);

  const loadAdmins = useCallback(async () => {
    const data = await superAdminService.getAdmins();
    setAdminStats(data.stats || { total: 0, online: 0, suspended: 0 });
    setAdmins(data.admins || []);
  }, []);

  const loadManaged = useCallback(async () => {
    const data = await superAdminService.getManagedUsers();
    setManagedStats(
      data.stats || {
        workers: { total: 0, online: 0, suspended: 0 },
        citizens: { total: 0, online: 0, suspended: 0 },
      },
    );
    setWorkers(data.workers || []);
    setCitizens(data.citizens || []);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await Promise.all([loadAdmins(), loadManaged()]);
    } catch {
      setError('Kullanıcı bilgileri yüklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  }, [loadAdmins, loadManaged]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const adminStatCards = useMemo(
    () => buildAdminStatCards(adminStats, loading),
    [adminStats, loading],
  );
  const managedStatCards = useMemo(
    () => buildManagedStatCards(managedStats, managedTab === 'workers', loading),
    [managedStats, managedTab, loading],
  );
  const adminRows = useMemo(() => admins.map(mapAdminListRow), [admins]);
  const managedRows = useMemo(() => {
    const list = managedTab === 'workers' ? workers : citizens;
    return list.map((item) => mapManagedListRow(item, managedTab === 'workers'));
  }, [workers, citizens, managedTab]);

  const roleLabel = managedTab === 'workers' ? 'saha personeli' : 'vatandaş';

  const handlePromote = async () => {
    if (!promoteUser) return;
    setActionLoadingId(promoteUser.id);
    setActionError('');
    setFeedback('');
    try {
      const response = await superAdminService.promoteToAdmin(promoteUser.id);
      setFeedback(response.mesaj || `${promoteUser.name} admin olarak atandı.`);
      setPromoteUser(null);
      await refreshAll();
    } catch (err) {
      setActionError(err.message || 'Admin ataması sırasında bir hata oluştu.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRevoke = async () => {
    if (!revokeAdmin) return;
    setActionLoadingId(revokeAdmin.id);
    setActionError('');
    setFeedback('');
    try {
      const response = await superAdminService.revokeAdmin(revokeAdmin.id);
      setFeedback(response.mesaj || `${revokeAdmin.name} vatandaş yapıldı.`);
      setRevokeAdmin(null);
      await refreshAll();
    } catch (err) {
      setActionError(err.message || 'Admin yetkisi kaldırılırken bir hata oluştu.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const openProfile = (userId, userRole) => {
    navigation.navigate('SuperAdminUserDetail', { userId, userRole });
  };

  return (
    <View style={styles.container}>
      <SuperAdminMobileHeader userName={user?.name} />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingTop: rs(14),
          paddingBottom: bottomScrollPadding + rs(80),
        }}
        showsVerticalScrollIndicator={false}
      >
        <SuperAdminHubTabs activeTab={hubTab} onChange={setHubTab} />

        {hubTab === 'admins' ? (
          <>
            <Text style={[styles.badge, { fontSize: rs(11) }]}>Super Admin · ID: SM-9921-X</Text>
            <Text style={[styles.title, { fontSize: rs(isSmall ? 22 : 26) }]}>Yönetici Yönetimi</Text>
            <Text style={[styles.subtitle, { fontSize: rs(13), lineHeight: rs(19) }]}>
              Belediye admin hesaplarını görüntüleyin ve yetki yönetimi yapın.
            </Text>
          </>
        ) : (
          <>
            <Text style={[styles.badge, { fontSize: rs(11) }]}>Super Admin {'>'} Kullanıcı Yönetimi</Text>
            <Text style={[styles.title, { fontSize: rs(isSmall ? 22 : 26) }]}>Personel & Vatandaş Yönetimi</Text>
            <Text style={[styles.subtitle, { fontSize: rs(13), lineHeight: rs(19) }]}>
              Saha personeli ve vatandaş hesaplarını görüntüleyin, denetleyin ve yönetin.
            </Text>
            <SuperAdminManagerTabs activeTab={managedTab} onChange={setManagedTab} />
          </>
        )}

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {feedback ? <Text style={styles.successText}>{feedback}</Text> : null}
        {actionError ? <Text style={styles.errorText}>{actionError}</Text> : null}

        {(hubTab === 'admins' ? adminStatCards : managedStatCards).map((card) => (
          <SuperAdminUserStatCard key={card.id} {...card} />
        ))}

        <View style={[styles.card, { padding: rs(16), borderRadius: rs(12) }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { fontSize: rs(15) }]}>
              {hubTab === 'admins'
                ? 'Belediye Admin Hesapları'
                : managedTab === 'workers'
                  ? 'Saha Personeli Hesapları'
                  : 'Vatandaş Hesapları'}
            </Text>
            <Pressable style={styles.refreshBtn} onPress={refreshAll} disabled={loading}>
              <Ionicons name="refresh-outline" size={rs(14)} color={colors.primary} />
              <Text style={[styles.refreshText, { fontSize: rs(12) }]}>Yenile</Text>
            </Pressable>
          </View>

          <View style={[styles.tableHeader, { paddingVertical: rs(8) }]}>
            <Text style={[styles.th, { fontSize: rs(9), flex: 1 }]}>
              {hubTab === 'admins' ? 'ADMIN ID' : 'KULLANICI ID'}
            </Text>
            <Text style={[styles.th, { fontSize: rs(9), flex: 1.2 }]}>AD SOYAD</Text>
            <Text style={[styles.th, { fontSize: rs(9), flex: 1.4 }]}>E-POSTA</Text>
          </View>

          {loading ? (
            <Text style={styles.emptyText}>Liste yükleniyor...</Text>
          ) : hubTab === 'admins' ? (
            adminRows.length === 0 ? (
              <Text style={styles.emptyText}>Kayıtlı admin hesabı bulunmuyor.</Text>
            ) : (
              adminRows.map((row) => (
                <SuperAdminUserListRow
                  key={row.id}
                  {...row}
                  primaryLabel="Yetkileri Kaldır"
                  primaryLoading={actionLoadingId === row.id}
                  onPrimaryAction={() => setRevokeAdmin(admins.find((admin) => admin.id === row.id))}
                  onProfile={() => openProfile(row.id, 'admin')}
                />
              ))
            )
          ) : managedRows.length === 0 ? (
            <Text style={styles.emptyText}>
              {managedTab === 'workers' ? 'Kayıtlı personel bulunmuyor.' : 'Kayıtlı vatandaş bulunmuyor.'}
            </Text>
          ) : (
            managedRows.map((row) => (
              <SuperAdminUserListRow
                key={row.id}
                {...row}
                showMeta
                primaryLabel="Admin Olarak Ata"
                primaryLoading={actionLoadingId === row.id}
                onPrimaryAction={() =>
                  setPromoteUser(
                    (managedTab === 'workers' ? workers : citizens).find((item) => item.id === row.id),
                  )
                }
                onProfile={() => openProfile(row.id, row.role)}
              />
            ))
          )}
        </View>
      </ScrollView>

      <SuperAdminConfirmModal
        visible={Boolean(promoteUser)}
        title="Admin Ataması"
        userName={promoteUser?.name}
        message={` (${roleLabel}) kullanıcısını belediye admini olarak atamak istiyor musunuz?`}
        note="Bu işlemden sonra kullanıcı admin paneline erişebilir ve personel/vatandaş listesinden kaldırılır."
        confirmLabel="Admin Olarak Ata"
        confirmVariant="primary"
        loading={Boolean(actionLoadingId)}
        onCancel={() => !actionLoadingId && setPromoteUser(null)}
        onConfirm={handlePromote}
      />

      <SuperAdminConfirmModal
        visible={Boolean(revokeAdmin)}
        title="Admin Yetkisini Kaldır"
        userName={revokeAdmin?.name}
        message=" kullanıcısının belediye admin yetkisini kaldırmak istiyor musunuz?"
        note="Bu işlemden sonra kullanıcı vatandaş rolüne döner ve admin paneline erişemez. Hesap askıya alınmaz."
        confirmLabel="Adminliği Kaldır"
        confirmVariant="danger"
        loading={Boolean(actionLoadingId)}
        onCancel={() => !actionLoadingId && setRevokeAdmin(null)}
        onConfirm={handleRevoke}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  badge: {
    color: colors.textMuted,
    fontWeight: '700',
    marginBottom: 8,
  },
  title: {
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: 14,
  },
  errorText: {
    color: colors.danger,
    marginBottom: 10,
    fontSize: 13,
  },
  successText: {
    color: '#15803d',
    marginBottom: 10,
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: '700',
    color: colors.text,
    flex: 1,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  refreshText: {
    color: colors.primary,
    fontWeight: '700',
  },
  tableHeader: {
    flexDirection: 'row',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  th: {
    color: colors.textMuted,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
    paddingVertical: 16,
  },
});
