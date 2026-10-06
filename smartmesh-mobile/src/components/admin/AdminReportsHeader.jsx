import { Pressable, StyleSheet, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import BrandLogo from '../common/BrandLogo';

import HeaderProfileLogout from '../common/HeaderProfileLogout';

import NotificationBell from '../common/NotificationBell';

import { colors } from '../../constants/theme';

import { useResponsive } from '../../utils/responsive';



export default function AdminReportsHeader({ userName = 'Admin' }) {

  const insets = useSafeAreaInsets();

  const { rs, horizontalPadding } = useResponsive();



  return (

    <View

      style={[

        styles.header,

        {

          paddingTop: insets.top + rs(8),

          paddingBottom: rs(12),

          paddingHorizontal: horizontalPadding,

        },

      ]}

    >

      <BrandLogo height={rs(28)} width={rs(110)} />

      <View style={styles.right}>

        <NotificationBell iconColor={colors.primary} />

        <HeaderProfileLogout userName={userName} />

      </View>

    </View>

  );

}



const styles = StyleSheet.create({

  header: {

    flexDirection: 'row',

    alignItems: 'center',

    justifyContent: 'space-between',

    backgroundColor: colors.surface,

    borderBottomWidth: 1,

    borderBottomColor: '#e2e8f0',

  },

  right: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 8,

  },

  iconBtn: {

    alignItems: 'center',

    justifyContent: 'center',

  },

});

