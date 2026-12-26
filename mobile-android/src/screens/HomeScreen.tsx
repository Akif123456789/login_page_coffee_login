import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CAFE_EVENTS, MEDIA, MENU_ITEMS, SHOP_PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { COLORS, RADIUS, SPACING } from '../theme';
import {
  CoffeeSteamRN,
  FadeSlideIn,
  MarqueeBanner,
  SpringButton,
} from '../components/MotionComponents';

export function HomeScreen() {
  const { setRoute, addToBag, getSeatsLeft } = useStore();
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const tonightSeats = getSeatsLeft(CAFE_EVENTS[0].id);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: SPACING.xl }}
    >
      {/* Hero */}
      <FadeSlideIn style={styles.hero}>
        <View style={styles.chipRow}>
          <Text style={styles.chipAqua}>Open Until 02:00 • 8 min pickup</Text>
          <Text style={styles.chipOrange}>SHIBUYA ROAST #04</Text>
        </View>

        <Text style={styles.heroTitle}>
          Obsidian Roast Meets Late-Night Anime.
        </Text>
        <Text style={styles.heroBody}>
          Small-batch espresso pulled over charred orange peel and sky-aqua
          tonics. Order ahead for Counter #2 pickup, shop house-roasted beans, or
          reserve a booth for tonight&apos;s OVA screening.
        </Text>

        <View style={styles.ctaRow}>
          <SpringButton
            onPress={() => setRoute('menu')}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>Order Drinks Ahead</Text>
          </SpringButton>
          <SpringButton
            onPress={() => setRoute('events')}
            style={styles.secondaryBtn}
          >
            <Text style={styles.secondaryBtnText}>Reserve a Table</Text>
          </SpringButton>
        </View>

        <View style={styles.heroCard}>
          <CoffeeSteamRN />
          <Image source={MEDIA.cafe} style={styles.heroImg} resizeMode="cover" />
          <View style={styles.heroCardFooter}>
            <View style={{ flex: 1 }}>
              <Text style={styles.monoAqua}>TONIGHT AT 20:00 JST</Text>
              <Text style={styles.cardTitle}>
                Cyberpunk OVA Marathon + Cold Brew Flight
              </Text>
            </View>
            <Pressable onPress={() => setRoute('events')}>
              <Text style={styles.linkOrange}>
                {tonightSeats > 0 ? `${tonightSeats} Seats Left →` : 'Waitlist →'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Highlights */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>8 min</Text>
            <Text style={styles.statLabel}>Express Bar</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValueAqua}>24</Text>
            <Text style={styles.statLabel}>OVA Seats</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>12kg</Text>
            <Text style={styles.statLabel}>Weekly Roast</Text>
          </View>
        </View>
      </FadeSlideIn>

      <MarqueeBanner />

      {/* Signature Drinks */}
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <View>
            <Text style={styles.monoAqua}>BARISTA SIGNATURES</Text>
            <Text style={styles.sectionTitle}>Orange &amp; Sky-Aqua Pours</Text>
          </View>
          <Pressable onPress={() => setRoute('menu')}>
            <Text style={styles.linkOrange}>Full Menu →</Text>
          </Pressable>
        </View>

        {MENU_ITEMS.slice(0, 2).map((drink, idx) => {
          const isFlipped = Boolean(flipped[drink.id]);
          return (
            <FadeSlideIn key={drink.id} delay={idx * 90}>
              <View style={styles.card}>
                {!isFlipped ? (
                  <>
                    {drink.image && (
                      <Image
                        source={drink.image}
                        style={styles.drinkImg}
                        resizeMode="cover"
                      />
                    )}
                    <View style={styles.rowBetween}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>{drink.name}</Text>
                        <Text
                          style={
                            drink.kickerTone === 'primary'
                              ? styles.monoOrange
                              : styles.monoAqua
                          }
                        >
                          {drink.kicker}
                        </Text>
                      </View>
                      <Text style={styles.price}>${drink.price.toFixed(2)}</Text>
                    </View>
                    <Text style={styles.cardBody}>{drink.description}</Text>
                  </>
                ) : (
                  <View style={{ gap: SPACING.sm, paddingVertical: SPACING.sm }}>
                    <Text style={styles.monoAqua}>BARISTA NOTES</Text>
                    <Text style={styles.cardTitle}>{drink.name}</Text>
                    <Text style={styles.monoOrange}>ORIGIN</Text>
                    <Text style={styles.cardBody}>{drink.origin}</Text>
                    <Text style={styles.monoAqua}>FLAVOR PROFILE</Text>
                    <Text style={styles.cardBody}>{drink.notes}</Text>
                  </View>
                )}

                <View style={styles.cardFooter}>
                  <Pressable
                    onPress={() =>
                      setFlipped((prev) => ({ ...prev, [drink.id]: !isFlipped }))
                    }
                  >
                    <Text style={styles.linkAqua}>
                      {isFlipped ? 'Back to Photo' : 'Tasting Notes'}
                    </Text>
                  </Pressable>
                  <SpringButton
                    onPress={() =>
                      addToBag({
                        id: drink.id,
                        name: drink.name,
                        price: drink.price,
                        source: 'menu',
                      })
                    }
                    style={styles.smallOrangeBtn}
                  >
                    <Text style={styles.smallOrangeBtnText}>Order Drink</Text>
                  </SpringButton>
                </View>
              </View>
            </FadeSlideIn>
          );
        })}
      </View>

      {/* Roastery & Merch Drop */}
      <View style={styles.section}>
        <View style={styles.sectionHead}>
          <View>
            <Text style={styles.monoOrange}>SMALL-BATCH &amp; APPAREL</Text>
            <Text style={styles.sectionTitle}>Take KuroKissa Home</Text>
          </View>
          <Pressable onPress={() => setRoute('shop')}>
            <Text style={styles.linkAqua}>Shop All →</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: SPACING.md }}
        >
          {SHOP_PRODUCTS.slice(0, 2).map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setRoute('shop')}
              style={styles.horizCard}
            >
              <Image
                source={item.image}
                style={styles.horizImg}
                resizeMode="cover"
              />
              <Text
                style={
                  item.kickerTone === 'primary'
                    ? styles.monoOrange
                    : styles.monoAqua
                }
              >
                {item.kicker}
              </Text>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.price}>${item.price.toFixed(2)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.surface },
  hero: { padding: SPACING.md, gap: SPACING.md },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  chipAqua: {
    color: COLORS.secondary,
    borderColor: COLORS.secondaryContainer,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 11,
    fontWeight: '600',
    backgroundColor: COLORS.surfaceLow,
  },
  chipOrange: {
    color: COLORS.primary,
    borderColor: COLORS.primaryContainer,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 11,
    fontWeight: '700',
    backgroundColor: COLORS.surfaceLow,
  },
  heroTitle: {
    color: COLORS.onSurface,
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 38,
    letterSpacing: -0.6,
  },
  heroBody: { color: COLORS.onSurfaceVariant, fontSize: 15, lineHeight: 22 },
  ctaRow: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  primaryBtn: {
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primaryShadow,
  },
  primaryBtnText: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryBtn: {
    backgroundColor: COLORS.surfaceHigh,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
  },
  secondaryBtnText: {
    color: COLORS.secondary,
    fontWeight: '700',
    fontSize: 14,
  },
  heroCard: {
    marginTop: SPACING.sm,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
    backgroundColor: COLORS.surfaceLow,
    overflow: 'hidden',
  },
  heroImg: { width: '100%', height: 210 },
  heroCardFooter: {
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    borderTopWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  statsRow: { flexDirection: 'row', gap: SPACING.sm },
  statCard: {
    flex: 1,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
  },
  statValue: { color: COLORS.primary, fontSize: 18, fontWeight: '700' },
  statValueAqua: { color: COLORS.secondaryContainer, fontSize: 18, fontWeight: '700' },
  statLabel: { color: COLORS.onSurfaceVariant, fontSize: 11, marginTop: 2 },
  section: { padding: SPACING.md, gap: SPACING.md },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sectionTitle: { color: COLORS.onSurface, fontSize: 22, fontWeight: '700' },
  monoAqua: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  monoOrange: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  linkOrange: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  linkAqua: { color: COLORS.secondary, fontSize: 13, fontWeight: '700' },
  card: {
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    gap: SPACING.sm,
  },
  drinkImg: {
    width: '100%',
    height: 180,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  cardTitle: { color: COLORS.onSurface, fontSize: 17, fontWeight: '700' },
  cardBody: { color: COLORS.onSurfaceVariant, fontSize: 13, lineHeight: 19 },
  price: { color: COLORS.onSurface, fontSize: 15, fontWeight: '700' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  smallOrangeBtn: {
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primaryShadow,
  },
  smallOrangeBtnText: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '700',
    fontSize: 13,
  },
  horizCard: {
    width: 240,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    gap: SPACING.xs,
  },
  horizImg: {
    width: '100%',
    height: 170,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xs,
  },
});
