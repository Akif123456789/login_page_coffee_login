import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { COLORS, RADIUS, SPACING } from '../theme';

/* Fade + Slide + Stagger Reveal */
export function FadeSlideIn({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 480,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 480,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

/* Tactile Spring Press Button */
export function SpringButton({
  children,
  onPress,
  style,
  disabled = false,
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () => {
    Animated.spring(scale, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();
  };

  const pressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 24,
      bounciness: 8,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={pressIn}
      onPressOut={pressOut}
      disabled={disabled}
    >
      <Animated.View
        style={[
          style,
          { transform: [{ scale }], opacity: disabled ? 0.5 : 1 },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

/* Rising Coffee Steam Wisps */
export function CoffeeSteamRN() {
  const wisp1 = useRef(new Animated.Value(0)).current;
  const wisp2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loopWisp = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 2800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      );

    const a1 = loopWisp(wisp1, 0);
    const a2 = loopWisp(wisp2, 1200);
    a1.start();
    a2.start();
    return () => {
      a1.stop();
      a2.stop();
    };
  }, [wisp1, wisp2]);

  const makeStyle = (anim: Animated.Value, color: string) => ({
    width: 6,
    height: 22,
    borderRadius: 6,
    backgroundColor: color,
    opacity: anim.interpolate({
      inputRange: [0, 0.3, 1],
      outputRange: [0, 0.55, 0],
    }),
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [8, -28],
        }),
      },
      {
        scaleY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.8, 1.5],
        }),
      },
    ],
  });

  return (
    <View pointerEvents="none" style={styles.steamRow}>
      <Animated.View style={makeStyle(wisp1, COLORS.primary)} />
      <Animated.View style={makeStyle(wisp2, COLORS.secondaryContainer)} />
    </View>
  );
}

/* Infinite Horizontal Marquee Banner */
const TICKER_TEXT =
  'SHIBUYA ROAST #04  ◆  YUZU ESPRESSO TONIC  ◆  OPEN UNTIL 02:00  ◆  SKY-AQUA DIRTY MATCHA  ◆  12KG WEEKLY BATCHES  ◆  ';

export function MarqueeBanner() {
  const tx = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(tx, {
        toValue: -520,
        duration: 16000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [tx]);

  return (
    <View style={styles.marqueeWrap}>
      <Animated.View
        style={[styles.marqueeTrack, { transform: [{ translateX: tx }] }]}
      >
        <Text style={styles.marqueeText}>{TICKER_TEXT}</Text>
        <Text style={styles.marqueeText}>{TICKER_TEXT}</Text>
      </Animated.View>
    </View>
  );
}

/* Accordion Item */
export function AccordionItem({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <View style={styles.accordionItem}>
      <Pressable onPress={onToggle} style={styles.accordionHeader}>
        <Text style={styles.accordionQuestion}>{question}</Text>
        <Text style={styles.accordionArrow}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open && <Text style={styles.accordionAnswer}>{answer}</Text>}
    </View>
  );
}

/* Spinning Vinyl Loop Icon */
export function SpinningVinyl() {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 7000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [spin]);

  return (
    <Animated.View
      style={[
        styles.vinyl,
        {
          transform: [
            {
              rotate: spin.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', '360deg'],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.vinylCore} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  steamRow: {
    flexDirection: 'row',
    gap: 8,
    position: 'absolute',
    top: -12,
    right: 24,
    zIndex: 10,
  },
  marqueeWrap: {
    overflow: 'hidden',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceLowest,
    paddingVertical: SPACING.sm + 2,
  },
  marqueeTrack: {
    flexDirection: 'row',
    width: 1600,
  },
  marqueeText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  accordionItem: {
    borderBottomWidth: 1,
    borderColor: COLORS.outlineVariant,
    paddingVertical: SPACING.md,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  accordionQuestion: {
    flex: 1,
    color: COLORS.onSurface,
    fontSize: 15,
    fontWeight: '600',
  },
  accordionArrow: {
    color: COLORS.secondaryContainer,
    fontSize: 20,
    fontWeight: '700',
  },
  accordionAnswer: {
    marginTop: SPACING.sm,
    color: COLORS.onSurfaceVariant,
    fontSize: 13,
    lineHeight: 20,
  },
  vinyl: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: COLORS.primaryContainer,
    backgroundColor: COLORS.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylCore: {
    width: 12,
    height: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.secondaryContainer,
  },
});
