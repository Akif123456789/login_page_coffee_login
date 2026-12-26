import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MENU_ITEMS, type MenuCategory } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { COLORS, RADIUS, SPACING } from '../theme';
import { FadeSlideIn, SpringButton } from '../components/MotionComponents';

const FILTERS: { value: MenuCategory; label: string }[] = [
  { value: 'all', label: 'All Items' },
  { value: 'anime', label: 'Anime Specials' },
  { value: 'espresso', label: 'Espresso Bar' },
  { value: 'pourover', label: 'Pour-Over' },
  { value: 'bakery', label: 'Night Bakery' },
];

export function MenuScreen() {
  const { addToBag, openBag, bagCount, bagTotal } = useStore();
  const [filter, setFilter] = useState<MenuCategory>('all');

  const items =
    filter === 'all'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === filter);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.monoAqua}>EXPRESS COUNTER PICKUP • 8 MIN WAIT</Text>
          <Text style={styles.title}>Drink &amp; Kitchen Menu</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: SPACING.sm }}
        >
          {FILTERS.map((f) => {
            const active = filter === f.value;
            return (
              <Pressable
                key={f.value}
                onPress={() => setFilter(f.value)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ gap: SPACING.md }}>
          {items.map((item, idx) => (
            <FadeSlideIn key={`${filter}-${item.id}`} delay={idx * 60}>
              <View style={styles.card}>
                {item.image && (
                  <Image
                    source={item.image}
                    style={styles.img}
                    resizeMode="cover"
                  />
                )}
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{item.name}</Text>
                    <Text
                      style={
                        item.kickerTone === 'primary'
                          ? styles.monoOrange
                          : styles.monoAqua
                      }
                    >
                      {item.kicker}
                    </Text>
                  </View>
                  <Text style={styles.price}>${item.price.toFixed(2)}</Text>
                </View>
                <Text style={styles.body}>{item.description}</Text>
                <View style={styles.footer}>
                  <Text style={styles.monoAqua}>{item.calories}</Text>
                  <SpringButton
                    onPress={() =>
                      addToBag({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        source: 'menu',
                      })
                    }
                    style={styles.addBtn}
                  >
                    <Text style={styles.addBtnText}>Add to Bag</Text>
                  </SpringButton>
                </View>
              </View>
            </FadeSlideIn>
          ))}
        </View>
      </ScrollView>

      {bagCount > 0 && (
        <View style={styles.stickyBar}>
          <View>
            <Text style={styles.monoAqua}>COUNTER #2 • {bagCount} ITEMS</Text>
            <Text style={styles.stickyTotal}>${bagTotal.toFixed(2)}</Text>
          </View>
          <SpringButton onPress={openBag} style={styles.addBtn}>
            <Text style={styles.addBtnText}>View Bag</Text>
          </SpringButton>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.surface },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: 100 },
  header: { gap: 4 },
  title: { color: COLORS.onSurface, fontSize: 28, fontWeight: '700' },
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
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceHigh,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  chipActive: {
    backgroundColor: COLORS.secondaryContainer,
    borderColor: COLORS.secondaryContainer,
  },
  chipText: { color: COLORS.onSurface, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: COLORS.onSecondaryContainer, fontWeight: '700' },
  card: {
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    gap: SPACING.sm,
  },
  img: { width: '100%', height: 170, borderRadius: RADIUS.md },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  itemTitle: { color: COLORS.onSurface, fontSize: 17, fontWeight: '700' },
  price: { color: COLORS.onSurface, fontSize: 15, fontWeight: '700' },
  body: { color: COLORS.onSurfaceVariant, fontSize: 13, lineHeight: 19 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  addBtn: {
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primaryShadow,
  },
  addBtnText: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '700',
    fontSize: 13,
  },
  stickyBar: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    bottom: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
  },
  stickyTotal: { color: COLORS.primary, fontSize: 18, fontWeight: '700' },
});
