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
import {
  CAFE_EVENTS,
  MEDIA,
  RESERVATION_GUESTS,
  RESERVATION_TIMES,
  RESERVATION_ZONES,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { COLORS, RADIUS, SPACING } from '../theme';
import {
  AccordionItem,
  FadeSlideIn,
  SpinningVinyl,
  SpringButton,
} from '../components/MotionComponents';

const FAQS = [
  {
    id: 'hours',
    question: 'What are your late-night hours?',
    answer:
      'Open daily from 08:00 to 02:00 with 8-minute express pickup at Counter #2.',
  },
  {
    id: 'ova',
    question: 'Do I need a reservation for the OVA marathon?',
    answer:
      'Yes, Sky-Aqua lounge screenings cap at 24 seats and include a cold brew flight.',
  },
  {
    id: 'roast',
    question: 'When are beans roasted?',
    answer:
      'Small 12kg batches are roasted every Tuesday. Free shipping unlocks at $50.',
  },
];

export function EventsScreen() {
  const { reservations, addReservation, cancelReservation, getSeatsLeft } =
    useStore();
  const [guests, setGuests] = useState(RESERVATION_GUESTS[0]);
  const [time, setTime] = useState(RESERVATION_TIMES[0]);
  const [zone, setZone] = useState(RESERVATION_ZONES[0]);
  const [name, setName] = useState('');
  const [eventId, setEventId] = useState<string | undefined>(undefined);
  const [confirmed, setConfirmed] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>(FAQS[0].id);

  const handleBook = () => {
    if (!name.trim()) return;
    addReservation({ name, guests, time, zone, eventId });
    setConfirmed(true);
    setName('');
    setEventId(undefined);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <FadeSlideIn style={{ gap: SPACING.sm }}>
        <Text style={styles.monoAqua}>EST. 2024 • 412 NEON ALLEY</Text>
        <Text style={styles.title}>Born in Late-Night Tokyo Kissaten Culture</Text>
        <Text style={styles.body}>
          Precision third-wave coffee roasting paired with anime screening
          lounges until 02:00.
        </Text>
        <Image
          source={MEDIA.screening}
          style={styles.heroImg}
          resizeMode="cover"
        />
      </FadeSlideIn>

      <View style={{ gap: SPACING.sm }}>
        <Text style={styles.monoOrange}>WEEKLY PROGRAMMING</Text>
        <Text style={styles.sectionTitle}>Anime Screenings &amp; Vinyl Sets</Text>
        {CAFE_EVENTS.map((ev) => {
          const left = getSeatsLeft(ev.id);
          return (
            <View key={ev.id} style={styles.eventCard}>
              <View style={styles.eventRow}>
                {ev.id === 'city-pop-vinyl-night' && <SpinningVinyl />}
                <View style={{ flex: 1, gap: 4 }}>
                  <Text
                    style={
                      ev.tone === 'secondary' ? styles.monoAqua : styles.monoOrange
                    }
                  >
                    {ev.schedule} • {left} SEATS LEFT
                  </Text>
                  <Text style={styles.eventTitle}>{ev.title}</Text>
                  <Text style={styles.body}>{ev.description}</Text>
                </View>
              </View>
              <SpringButton
                disabled={left === 0}
                onPress={() => {
                  setEventId(ev.id);
                  setTime(ev.presetTime);
                  setZone(ev.presetZone);
                  setConfirmed(false);
                }}
                style={styles.smallBtn}
              >
                <Text style={styles.smallBtnText}>
                  {left === 0 ? 'Sold Out' : 'Select Screening'}
                </Text>
              </SpringButton>
            </View>
          );
        })}
      </View>

      {/* Reservation Form */}
      <View style={styles.reserveCard}>
        <Text style={styles.monoAqua}>INSTANT CONFIRMATION</Text>
        <Text style={styles.sectionTitle}>Reserve a Table</Text>

        <Text style={styles.label}>Guests</Text>
        <View style={styles.chipRow}>
          {RESERVATION_GUESTS.map((g) => (
            <Pressable
              key={g}
              onPress={() => setGuests(g)}
              style={[styles.chip, guests === g && styles.chipActive]}
            >
              <Text
                style={[styles.chipText, guests === g && styles.chipTextActive]}
              >
                {g}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Time</Text>
        <View style={styles.chipRow}>
          {RESERVATION_TIMES.map((t) => (
            <Pressable
              key={t}
              onPress={() => setTime(t)}
              style={[styles.chip, time === t && styles.chipActive]}
            >
              <Text
                style={[styles.chipText, time === t && styles.chipTextActive]}
              >
                {t}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Seating Zone</Text>
        <View style={{ gap: 6 }}>
          {RESERVATION_ZONES.map((z) => (
            <Pressable
              key={z}
              onPress={() => setZone(z)}
              style={[styles.zoneBtn, zone === z && styles.zoneBtnActive]}
            >
              <Text
                style={[styles.chipText, zone === z && { color: COLORS.secondary }]}
              >
                {z}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Your Name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Kenji Sato"
          placeholderTextColor={COLORS.outline}
          style={styles.input}
        />

        <SpringButton onPress={handleBook} style={styles.submitBtn}>
          <Text style={styles.submitBtnText}>Confirm Table Reservation</Text>
        </SpringButton>

        {confirmed && (
          <Text style={styles.confirm}>
            Table reserved! Held for 15 minutes past your arrival time.
          </Text>
        )}
      </View>

      {reservations.length > 0 && (
        <View style={{ gap: SPACING.sm }}>
          <Text style={styles.sectionTitle}>
            Your Reservations ({reservations.length})
          </Text>
          {reservations.map((r) => (
            <View key={r.id} style={styles.resRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.eventTitle}>
                  {r.name} • {r.guests}
                </Text>
                <Text style={styles.monoAqua}>
                  {r.time} • {r.zone}
                </Text>
              </View>
              <Pressable onPress={() => cancelReservation(r.id)}>
                <Text style={{ color: COLORS.error, fontWeight: '700' }}>
                  Cancel
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}

      <View style={{ marginTop: SPACING.sm }}>
        <Text style={styles.monoAqua}>LOUNGE GUIDE</Text>
        <Text style={styles.sectionTitle}>FAQ</Text>
        {FAQS.map((item) => (
          <AccordionItem
            key={item.id}
            question={item.question}
            answer={item.answer}
            open={openFaq === item.id}
            onToggle={() => setOpenFaq(openFaq === item.id ? null : item.id)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.surface },
  content: { padding: SPACING.md, gap: SPACING.lg, paddingBottom: SPACING.xl },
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
  title: { color: COLORS.onSurface, fontSize: 28, fontWeight: '700', lineHeight: 34 },
  sectionTitle: { color: COLORS.onSurface, fontSize: 20, fontWeight: '700' },
  body: { color: COLORS.onSurfaceVariant, fontSize: 13, lineHeight: 19 },
  heroImg: {
    width: '100%',
    height: 200,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
    marginTop: SPACING.xs,
  },
  eventCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    gap: SPACING.sm,
  },
  eventRow: { flexDirection: 'row', gap: SPACING.md, alignItems: 'center' },
  eventTitle: { color: COLORS.onSurface, fontSize: 16, fontWeight: '700' },
  smallBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primaryShadow,
  },
  smallBtnText: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '700',
    fontSize: 13,
  },
  reserveCard: {
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
    gap: SPACING.sm,
  },
  label: { color: COLORS.onSurfaceVariant, fontSize: 12, fontWeight: '600', marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  chipActive: {
    backgroundColor: COLORS.secondaryContainer,
    borderColor: COLORS.secondaryContainer,
  },
  chipText: { color: COLORS.onSurface, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: COLORS.onSecondaryContainer, fontWeight: '700' },
  zoneBtn: {
    padding: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  zoneBtnActive: {
    borderColor: COLORS.secondaryContainer,
    backgroundColor: COLORS.surfaceHigh,
  },
  input: {
    backgroundColor: COLORS.surfaceContainer,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.onSurface,
    fontSize: 14,
  },
  submitBtn: {
    marginTop: 6,
    backgroundColor: COLORS.primaryContainer,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primaryShadow,
  },
  submitBtnText: {
    color: COLORS.onPrimaryContainer,
    fontWeight: '700',
    fontSize: 14,
  },
  confirm: {
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.secondaryContainer,
    color: COLORS.secondary,
    fontSize: 13,
  },
  resRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
});
