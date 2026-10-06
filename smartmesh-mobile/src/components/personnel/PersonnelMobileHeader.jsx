import { Pressable, StyleSheet, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import BrandLogo from '../common/BrandLogo';

import HeaderProfileLogout from '../common/HeaderProfileLogout';

import NotificationBell from '../common/NotificationBell';

import { colors } from '../../constants/theme';

import { useResponsive } from '../../utils/responsive';



export default function PersonnelMobileHeader({ userName = 'Personel', variant = 'default' }) {

  const insets = useSafeAreaInsets();

  const { rs, horizontalPadding } = useResponsive();



  if (variant === 'settings') {

    return (

      <View

        style={[

          styles.header,

          {

            paddingTop: insets.top + rs(8),

            paddingBottom: rs(10),

            paddingHorizontal: horizontalPadding,

          },

        ]}

      >

        <View style={styles.left}>

          <Ionicons name="grid-outline" size={rs(20)} color={colors.text} />

          <BrandLogo height={rs(28)} />

        </View>

        <View style={styles.right}>

            <NotificationBell />

            <HeaderProfileLogout userName={userName} />

          </View>

        </View>

    );

  }



  return (

    <View

      style={[

        styles.header,

        {

          paddingTop: insets.top + rs(8),

          paddingBottom: rs(10),

          paddingHorizontal: horizontalPadding,

        },

      ]}

    >

      <View style={styles.left}>

        <Ionicons name="grid-outline" size={rs(20)} color={colors.text} />

        <BrandLogo height={rs(28)} width={rs(88)} />

      </View>

      <View style={styles.right}>

        <NotificationBell />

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

  sideSlot: {

    justifyContent: 'center',

  },

  sideSlotRight: {

    alignItems: 'flex-end',

    minWidth: 36,

  },

  left: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 8,

    flexShrink: 1,

    minWidth: 0,

  },

  right: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 4,

  },

});

