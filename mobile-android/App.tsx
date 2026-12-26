import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from './src/context/StoreContext';
import type { ScreenRoute } from './src/data/catalog';
import { HomeScreen } from './src/screens/HomeScreen';
import { MenuScreen } from './src/screens/MenuScreen';
import { ShopScreen } from './src/screens/ShopScreen';
import { EventsScreen } from './src/screens/EventsScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { BagModal } from './src/components/BagModal';
import { COLORS, RADIUS, SPACING } from './src/theme';

const TABS: { route: ScreenRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'menu', label: 'Menu' },
  { route: 'shop', label: 'Shop' },
  { route: 'events', label: 'Events' },
];

function AppShell() {
  const { route, setRoute, user, bagCount, cartPulse, openBag, toast } =
    useStore();
  const bagScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (cartPulse === 0) return;
    bagScale.setValue(1);
    Animated.sequence([
      Animated.timing(bagScale, {
        toValue: 1.24,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(bagScale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  }, [cartPulse, bagScale]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="light" backgroundColor={COLORS.surfaceLowest} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>KUROKISSA</Text>
          <Text style={styles.subBrand}>ROASTERY &amp; ANIME BAR</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setRoute('login')}
            style={[
              styles.authBtn,
              route === 'login' && styles.authBtnActive,
            ]}
          >
            <Text style={styles.authText}>
              {user ? user.name.slice(0, 1).toUpperCase() : 'Sign In'}
            </Text>
          </Pressable>
          <Pressable onPress={openBag}>
            <Animated.View
              style={[styles.bagBtn, { transform: [{ scale: bagScale }] }]}
            >
              <Text style={styles.bagText}>Bag</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{bagCount}</Text>
              </View>
            </Animated.View>
          </Pressable>
        </View>
      </View>

      {/* Active Screen */}
      <View style={styles.body}>
        {route === 'home' && <HomeScreen />}
        {route === 'menu' && <MenuScreen />}
        {route === 'shop' && <ShopScreen />}
        {route === 'events' && <EventsScreen />}
        {route === 'login' && <LoginScreen />}
      </View>

      {/* Toast */}
      {toast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}

      {/* Bottom Tab Bar */}
      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const active = route === tab.route;
          return (
            <Pressable
              key={tab.route}
              onPress={() => setRoute(tab.route)}
              style={[styles.tabItem, active && styles.tabItemActive]}
            >
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <BagModal />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surfaceLowest },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    borderBottomWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceLowest,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  authBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceHigh,
  },
  authBtnActive: {
    borderColor: COLORS.primaryContainer,
  },
  authText: { color: COLORS.primary, fontWeight: '700', fontSize: 12 },
  brand: {
    color: COLORS.onSurface,
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: 1,
  },
  subBrand: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  bagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceHigh,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  bagText: { color: COLORS.onSurface, fontWeight: '700', fontSize: 13 },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: COLORS.onSecondaryContainer,
    fontSize: 11,
    fontWeight: '700',
  },
  body: { flex: 1, backgroundColor: COLORS.surface },
  toast: {
    position: 'absolute',
    bottom: 72,
    left: SPACING.md,
    right: SPACING.md,
    padding: SPACING.sm + 4,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceHigh,
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
    alignItems: 'center',
  },
  toastText: { color: COLORS.onSurface, fontSize: 13, fontWeight: '600' },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceLowest,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs + 2,
    gap: SPACING.xs,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  tabItemActive: {
    backgroundColor: COLORS.surfaceHigh,
    borderTopWidth: 2,
    borderTopColor: COLORS.primaryContainer,
  },
  tabLabel: {
    color: COLORS.onSurfaceVariant,
    fontSize: 13,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
