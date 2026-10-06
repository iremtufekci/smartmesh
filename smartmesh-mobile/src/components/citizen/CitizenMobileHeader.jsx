import { Pressable, StyleSheet, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import BrandLogo from '../common/BrandLogo';

import HeaderProfileLogout from '../common/HeaderProfileLogout';

import NotificationBell from '../common/NotificationBell';

import { colors } from '../../constants/theme';

import { useResponsive } from '../../utils/responsive';



export default function CitizenMobileHeader({

  userName = 'Kullanıcı',

  variant = 'default',

  onBackPress,

}) {

  const insets = useSafeAreaInsets();

  const { rs, horizontalPadding } = useResponsive();



  const leftIcon =

    variant === 'back' ? 'arrow-back' : variant === 'menu' ? 'menu-outline' : 'grid-outline';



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

        <Pressable

          style={[styles.iconBtn, { width: rs(36), height: rs(36) }]}

          hitSlop={8}

          onPress={variant === 'back' ? onBackPress : undefined}

        >

          <Ionicons name={leftIcon} size={rs(22)} color={colors.text} />

        </Pressable>

        <BrandLogo height={rs(28)} />

      </View>



      <View style={styles.right}>

        {variant !== 'back' ? (

          <NotificationBell />

        ) : null}

        <HeaderProfileLogout

          userName={userName}

          avatarMode={variant === 'default' ? 'initials' : 'icon'}

          avatarOutline={variant !== 'default'}

        />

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

  left: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 8,

    flexShrink: 1,

    minWidth: 0,

  },

  iconBtn: {

    alignItems: 'center',

    justifyContent: 'center',

  },

  right: {

    flexDirection: 'row',

    alignItems: 'center',

    gap: 4,

    flexShrink: 0,

  },

});
