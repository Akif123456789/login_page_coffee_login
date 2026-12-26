import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PICKUP_WINDOWS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { COLORS, RADIUS, SPACING } from '../theme';
import { SpringButton } from './MotionComponents';

export function BagModal() {
  const {
    isBagOpen,
    closeBag,
    bag,
    bagCount,
    bagTotal,
    pickupWindow,
    setPickupWindow,
    updateQuantity,
    removeFromBag,
    clearBag,
    placeOrder,
    lastOrder,
  } = useStore();
  const [confirmed, setConfirmed] = useState(false);

  const shopSubtotal = bag
    .filter((i) => i.source === 'shop')
    .reduce((sum, i) => sum + i.price * i.quantity, 0);
  const freeLeft = Math.max(0, 50 - shopSubtotal);

  const handleCheckout = () => {
    const order = placeOrder();
    if (order) setConfirmed(true);
  };

  return (
    <Modal
      visible={isBagOpen}
      animationType="slide"
      transparent
      onRequestClose={() => {
        setConfirmed(false);
        closeBag();
      }}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.kicker}>COUNTER #2</Text>
              <Text style={styles.title}>Pickup Bag ({bagCount})</Text>
            </View>
            <Pressable
              onPress={() => {
                setConfirmed(false);
                closeBag();
              }}
              style={styles.closeBtn}
            >
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={{ gap: SPACING.md, paddingBottom: SPACING.lg }}
          >
            {shopSubtotal > 0 && (
              <View style={styles.shipCard}>
                <Text style={styles.shipText}>
                  {freeLeft === 0
                    ? 'Free shipping unlocked'
                    : `$${freeLeft.toFixed(2)} away from free shipping`}
                </Text>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${Math.min(100, (shopSubtotal / 50) * 100)}%` },
                    ]}
                  />
                </View>
              </View>
            )}

            <View style={{ gap: SPACING.sm }}>
              <Text style={styles.label}>Pickup Time</Text>
              {PICKUP_WINDOWS.map((win) => {
                const active = pickupWindow === win;
                return (
                  <Pressable
                    key={win}
                    onPress={() => setPickupWindow(win)}
                    style={[
                      styles.windowChip,
                      active && styles.windowChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.windowChipText,
                        active && styles.windowChipTextActive,
                      ]}
                    >
                      {win}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {bag.length === 0 ? (
              <Text style={styles.empty}>
                Your bag is empty. Add drinks, beans, or merch to order ahead.
              </Text>
            ) : (
              bag.map((item) => (
                <View key={item.key} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemMeta}>
                      {item.variant ? `${item.variant} • ` : ''}$
                      {item.price.toFixed(2)} each
                    </Text>
                  </View>
                  <View style={styles.qtyRow}>
                    <Pressable
                      onPress={() => updateQuantity(item.key, -1)}
                      style={styles.qtyBtn}
                    >
                      <Text style={styles.qtyBtnText}>−</Text>
                    </Pressable>
                    <Text style={styles.qtyValue}>{item.quantity}</Text>
                    <Pressable
                      onPress={() => updateQuantity(item.key, 1)}
                      style={styles.qtyBtn}
                    >
                      <Text style={styles.qtyBtnText}>+</Text>
                    </Pressable>
                    <Pressable onPress={() => removeFromBag(item.key)}>
                      <Text style={styles.removeText}>Del</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}

            {bag.length > 0 && (
              <Pressable onPress={clearBag}>
                <Text style={styles.clearText}>Clear bag</Text>
              </Pressable>
            )}

            {confirmed && lastOrder && (
              <View style={styles.confirmBox}>
                <Text style={styles.confirmText}>
                  Order #{lastOrder.orderNumber} sent to Counter #2 (
                  {lastOrder.itemCount} items • ${lastOrder.total.toFixed(2)}).
                  Window: {lastOrder.pickupWindow}.
                </Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${bagTotal.toFixed(2)}</Text>
            </View>
            <SpringButton
              disabled={bag.length === 0}
              onPress={handleCheckout}
              style={styles.checkoutBtn}
            >
              <Text style={styles.checkoutText}>Place Pickup Order</Text>
            </SpringButton>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: COLORS.surfaceLow,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderTopWidth: 1,
    borderColor: COLORS.secondaryContainer,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  kicker: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: COLORS.onSurface,
    fontSize: 22,
    fontWeight: '700',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: COLORS.onSurface, fontSize: 16 },
  body: { padding: SPACING.lg },
  shipCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    gap: SPACING.xs,
  },
  shipText: { color: COLORS.secondary, fontSize: 12, fontWeight: '600' },
  progressTrack: {
    height: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceLowest,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.secondaryContainer },
  label: { color: COLORS.onSurfaceVariant, fontSize: 12, fontWeight: '600' },
  windowChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  windowChipActive: {
    borderColor: COLORS.secondaryContainer,
    backgroundColor: COLORS.surfaceHigh,
  },
  windowChipText: { color: COLORS.onSurfaceVariant, fontSize: 13 },
  windowChipTextActive: { color: COLORS.secondary, fontWeight: '600' },
  empty: {
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
    paddingVertical: SPACING.lg,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  itemName: { color: COLORS.onSurface, fontSize: 14, fontWeight: '600' },
  itemMeta: { color: COLORS.onSurfaceVariant, fontSize: 12 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceHigh,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: { color: COLORS.onSurface, fontSize: 16, fontWeight: '700' },
  qtyValue: {
    color: COLORS.onSurface,
    width: 20,
    textAlign: 'center',
    fontWeight: '600',
  },
  removeText: { color: COLORS.error, fontSize: 12, marginLeft: 4 },
  clearText: {
    color: COLORS.onSurfaceVariant,
    fontSize: 12,
    textAlign: 'right',
    textDecorationLine: 'underline',
  },
  confirmBox: {
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
  },
  confirmText: { color: COLORS.secondary, fontSize: 13, lineHeight: 19 },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceLowest,
    gap: SPACING.md,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { color: COLORS.onSurfaceVariant, fontSize: 15, fontWeight: '600' },
  totalValue: { color: COLORS.primary, fontSize: 22, fontWeight: '700' },
  checkoutBtn: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primaryShadow,
  },
  checkoutText: {
    color: COLORS.onPrimaryContainer,
    fontSize: 15,
    fontWeight: '700',
  },
});
