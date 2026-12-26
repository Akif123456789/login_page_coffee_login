import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SHOP_PRODUCTS, type ShopCategory } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { COLORS, RADIUS, SPACING } from '../theme';
import { FadeSlideIn, SpringButton } from '../components/MotionComponents';

const SHOP_FILTERS: { value: ShopCategory; label: string }[] = [
  { value: 'all', label: 'All Goods' },
  { value: 'beans', label: 'Coffee Beans' },
  { value: 'merch', label: 'Anime Apparel' },
];

export function ShopScreen() {
  const { addToBag } = useStore();
  const [filter, setFilter] = useState<ShopCategory>('all');
  const [selected, setSelected] = useState<Record<string, string>>({
    'shibuya-midnight-blend': 'Whole Bean',
    'aqua-drip-heavy-hoodie': 'L',
    'akihabara-yuzu-natural': 'Whole Bean',
  });

  const products =
    filter === 'all'
      ? SHOP_PRODUCTS
      : SHOP_PRODUCTS.filter((p) => p.kind === filter);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <View style={{ gap: 4 }}>
        <Text style={styles.monoOrange}>ROASTED WEEKLY • FREE SHIPPING OVER $50</Text>
        <Text style={styles.title}>Beans &amp; Anime Merch</Text>
      </View>

      <View style={styles.filterRow}>
        {SHOP_FILTERS.map((f) => {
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
      </View>

      {products.map((product, idx) => {
        const variant = selected[product.id] ?? product.options[0];
        return (
          <FadeSlideIn key={`${filter}-${product.id}`} delay={idx * 80}>
            <View style={styles.card}>
              <Image
                source={product.image}
                style={styles.img}
                resizeMode="cover"
              />
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{product.name}</Text>
                  <Text
                    style={
                      product.kickerTone === 'primary'
                        ? styles.monoOrange
                        : styles.monoAqua
                    }
                  >
                    {product.kicker}
                  </Text>
                </View>
                <Text style={styles.price}>${product.price.toFixed(2)}</Text>
              </View>
              <Text style={styles.body}>{product.description}</Text>

              <Text style={styles.optLabel}>{product.optionsLabel}</Text>
              <View style={styles.optRow}>
                {product.options.map((opt) => {
                  const active = variant === opt;
                  return (
                    <Pressable
                      key={opt}
                      onPress={() =>
                        setSelected((prev) => ({ ...prev, [product.id]: opt }))
                      }
                      style={[styles.optBtn, active && styles.optBtnActive]}
                    >
                      <Text
                        style={[
                          styles.optBtnText,
                          active && styles.optBtnTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.footer}>
                <Text style={styles.monoAqua}>{product.availability}</Text>
                <SpringButton
                  onPress={() =>
                    addToBag({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      source: 'shop',
                      variant,
                    })
                  }
                  style={styles.addBtn}
                >
                  <Text style={styles.addBtnText}>Add to Bag</Text>
                </SpringButton>
              </View>
            </View>
          </FadeSlideIn>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.surface },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  title: { color: COLORS.onSurface, fontSize: 28, fontWeight: '700' },
  monoOrange: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  monoAqua: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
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
  img: { width: '100%', height: 240, borderRadius: RADIUS.md },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  itemTitle: { color: COLORS.onSurface, fontSize: 18, fontWeight: '700' },
  price: { color: COLORS.onSurface, fontSize: 16, fontWeight: '700' },
  body: { color: COLORS.onSurfaceVariant, fontSize: 13, lineHeight: 19 },
  optLabel: { color: COLORS.onSurfaceVariant, fontSize: 12, fontWeight: '600' },
  optRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  optBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  optBtnActive: {
    backgroundColor: COLORS.secondaryContainer,
    borderColor: COLORS.secondaryContainer,
  },
  optBtnText: { color: COLORS.onSurfaceVariant, fontSize: 12, fontWeight: '600' },
  optBtnTextActive: { color: COLORS.onSecondaryContainer, fontWeight: '700' },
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
});
