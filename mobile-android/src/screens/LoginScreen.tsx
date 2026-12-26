import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MEDIA } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { COLORS, RADIUS, SPACING } from '../theme';
import {
  CoffeeSteamRN,
  FadeSlideIn,
  SpringButton,
} from '../components/MotionComponents';

export function LoginScreen() {
  const { user, signIn, signUp, signOut, setRoute, bagCount, reservations } =
    useStore();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Enter your name to create a member pass.');
      return;
    }
    setError(null);
    if (mode === 'signin') signIn(trimmed);
    else signUp(name, trimmed);
    setPassword('');
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <FadeSlideIn style={styles.heroWrap}>
        <CoffeeSteamRN />
        <Image source={MEDIA.cafe} style={styles.banner} resizeMode="cover" />
        <View style={styles.bannerOverlay}>
          <Text style={styles.monoAqua}>KUROKISSA MEMBER PASS</Text>
          <Text style={styles.heroTitle}>Late-Night Roasts, Saved For You.</Text>
        </View>
      </FadeSlideIn>

      {user ? (
        <FadeSlideIn style={styles.card}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user.name.slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.monoAqua}>PASS {user.memberId}</Text>
              <Text style={styles.cardTitle}>{user.name}</Text>
              <Text style={styles.body}>{user.email}</Text>
            </View>
          </View>

          <View style={styles.statRow}>
            <View style={styles.statBox}>
              <Text style={styles.monoAqua}>BAG ITEMS</Text>
              <Text style={styles.statNum}>{bagCount}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.monoOrange}>RESERVATIONS</Text>
              <Text style={styles.statNum}>{reservations.length}</Text>
            </View>
          </View>

          <SpringButton
            onPress={() => setRoute('menu')}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Order Ahead at Counter #2</Text>
          </SpringButton>

          <SpringButton
            onPress={() => setRoute('events')}
            style={styles.secondaryBtn}
          >
            <Text style={styles.secondaryBtnText}>View Screening Schedule</Text>
          </SpringButton>

          <Pressable onPress={signOut} style={styles.signOutBtn}>
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>
        </FadeSlideIn>
      ) : (
        <FadeSlideIn style={styles.card}>
          <View style={styles.segment}>
            <Pressable
              onPress={() => {
                setMode('signin');
                setError(null);
              }}
              style={[styles.segBtn, mode === 'signin' && styles.segBtnActive]}
            >
              <Text
                style={[
                  styles.segText,
                  mode === 'signin' && styles.segTextActive,
                ]}
              >
                Sign In
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMode('signup');
                setError(null);
              }}
              style={[styles.segBtn, mode === 'signup' && styles.segBtnActive]}
            >
              <Text
                style={[
                  styles.segText,
                  mode === 'signup' && styles.segTextActive,
                ]}
              >
                Create Account
              </Text>
            </Pressable>
          </View>

          {mode === 'signup' && (
            <View style={{ gap: 6 }}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Kenji Sato"
                placeholderTextColor={COLORS.outline}
                style={styles.input}
              />
            </View>
          )}

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@kurokissa.jp"
              placeholderTextColor={COLORS.outline}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passRow}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="At least 6 characters"
                placeholderTextColor={COLORS.outline}
                secureTextEntry={!showPass}
                style={[styles.input, { flex: 1 }]}
              />
              <Pressable
                onPress={() => setShowPass((p) => !p)}
                style={styles.toggleBtn}
              >
                <Text style={styles.toggleText}>{showPass ? 'Hide' : 'Show'}</Text>
              </Pressable>
            </View>
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <SpringButton onPress={handleSubmit} style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>
              {mode === 'signin' ? 'Sign In' : 'Create Member Pass'}
            </Text>
          </SpringButton>

          <Pressable onPress={() => setRoute('home')} style={styles.guestBtn}>
            <Text style={styles.guestText}>Continue as guest →</Text>
          </Pressable>

          <Text style={styles.note}>
            Local device session only — no cloud account connected.
          </Text>
        </FadeSlideIn>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.surface },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  heroWrap: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
    backgroundColor: COLORS.surfaceLow,
  },
  banner: { width: '100%', height: 170 },
  bannerOverlay: {
    padding: SPACING.md,
    borderTopWidth: 1,
    borderColor: COLORS.outlineVariant,
    gap: 4,
  },
  heroTitle: { color: COLORS.onSurface, fontSize: 22, fontWeight: '700' },
  monoAqua: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  monoOrange: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  card: {
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
    gap: SPACING.md,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceLowest,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    padding: 4,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  segBtnActive: { backgroundColor: COLORS.secondaryContainer },
  segText: { color: COLORS.onSurfaceVariant, fontWeight: '600', fontSize: 13 },
  segTextActive: { color: COLORS.onSecondaryContainer, fontWeight: '700' },
  label: { color: COLORS.onSurfaceVariant, fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.onSurface,
    fontSize: 14,
  },
  passRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  toggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceHigh,
  },
  toggleText: { color: COLORS.secondary, fontSize: 12, fontWeight: '700' },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.error,
    backgroundColor: 'rgba(147,0,10,0.28)',
  },
  primaryBtn: {
    backgroundColor: COLORS.primaryContainer,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primaryShadow,
  },
  primaryBtnText: {
    color: COLORS.onPrimaryContainer,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: COLORS.surfaceHigh,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
  },
  secondaryBtnText: {
    color: COLORS.secondary,
    fontSize: 14,
    fontWeight: '700',
  },
  guestBtn: { alignSelf: 'center', paddingVertical: 4 },
  guestText: { color: COLORS.secondary, fontSize: 13, fontWeight: '600' },
  note: {
    color: COLORS.outline,
    fontSize: 11,
    textAlign: 'center',
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.onPrimaryContainer,
    fontSize: 20,
    fontWeight: '700',
  },
  cardTitle: { color: COLORS.onSurface, fontSize: 20, fontWeight: '700' },
  body: { color: COLORS.onSurfaceVariant, fontSize: 13 },
  statRow: { flexDirection: 'row', gap: SPACING.sm },
  statBox: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    gap: 2,
  },
  statNum: { color: COLORS.onSurface, fontSize: 22, fontWeight: '700' },
  signOutBtn: {
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
  },
  signOutText: { color: COLORS.error, fontSize: 13, fontWeight: '700' },
});
