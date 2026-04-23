import { useAuth } from '@/app/_layout';
import { db } from '@/db/client';
import { categories, habitLogs, habits } from '@/db/schema';
import { useTheme } from '@/context/ThemeContext';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type DaySummary = { date: string; count: number };
type CategorySummary = { name: string; colour: string; icon: string; count: number };

export default function InsightsScreen() {
  const auth = useAuth();
  const { theme } = useTheme();
  const t = theme.colours;
  const [weeklySummary, setWeeklySummary] = useState<DaySummary[]>([]);
  const [categorySummary, setCategorySummary] = useState<CategorySummary[]>([]);
  const [totalLogs, setTotalLogs] = useState(0);

  const loadInsights = async () => {
    if (!auth?.user) return;
    const allHabits = await db.select().from(habits);
    const habitIds = allHabits.map(h => h.id);
    if (habitIds.length === 0) {
      setWeeklySummary([]);
      setCategorySummary([]);
      setTotalLogs(0);
      return;
    }
    const allLogs = await db.select().from(habitLogs);
    const userLogs = allLogs.filter(l => habitIds.includes(l.habitId ?? 0));
    setTotalLogs(userLogs.length);

    const days: DaySummary[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = userLogs.filter(l => l.date === dateStr).length;
      days.push({ date: dateStr, count });
    }
    setWeeklySummary(days);

    const allCategories = await db.select().from(categories);
    const catSummary: CategorySummary[] = allCategories.map(cat => {
      const catHabitIds = allHabits.filter(h => h.categoryId === cat.id).map(h => h.id);
      const count = userLogs.filter(l => catHabitIds.includes(l.habitId ?? 0)).length;
      return { name: cat.name, colour: cat.colour, icon: cat.icon, count };
    });
    setCategorySummary(catSummary);
  };

  useFocusEffect(useCallback(() => { loadInsights(); }, [auth?.user]));

  const maxCount = Math.max(...weeklySummary.map(d => d.count), 1);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: t.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.title, { color: t.textPrimary }]}>Insights</Text>
        <Text style={[styles.subtitle, { color: t.textSecondary }]}>Total logs: {totalLogs}</Text>

        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.cardTitle, { color: t.textPrimary }]}>Last 7 Days</Text>
          {weeklySummary.length === 0 ? (
            <Text style={[styles.emptyText, { color: t.textSecondary }]}>No data yet. Start logging your habits!</Text>
          ) : (
            <View style={styles.chart}>
              {weeklySummary.map(day => (
                <View key={day.date} style={styles.barContainer}>
                  <Text style={[styles.barCount, { color: t.textSecondary }]}>{day.count}</Text>
                  <View style={[styles.bar, {
                    height: Math.max((day.count / maxCount) * 120, 4),
                    backgroundColor: day.count > 0 ? t.primary : t.border,
                  }]} />
                  <Text style={[styles.barLabel, { color: t.textSecondary }]}>{day.date.slice(5)}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.cardTitle, { color: t.textPrimary }]}>By Category</Text>
          {categorySummary.length === 0 ? (
            <Text style={[styles.emptyText, { color: t.textSecondary }]}>No categories yet.</Text>
          ) : (
            categorySummary.map(cat => (
              <View key={cat.name} style={styles.catRow}>
                <View style={[styles.catBadge, { backgroundColor: cat.colour }]}>
                  <Text style={styles.catBadgeText}>{cat.icon}</Text>
                </View>
                <Text style={[styles.catName, { color: t.textPrimary }]}>{cat.name}</Text>
                <View style={[styles.catBarWrap, { backgroundColor: t.border }]}>
                  <View style={[styles.catBar, {
                    width: totalLogs > 0 ? `${Math.max((cat.count / totalLogs) * 100, 2)}%` : '2%',
                    backgroundColor: cat.colour,
                  }]} />
                </View>
                <Text style={[styles.catCount, { color: t.textPrimary }]}>{cat.count}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 16 },
  card: { borderRadius: 12, padding: 16, marginBottom: 16, elevation: 1, borderWidth: 1 },
  cardTitle: { fontSize: 17, fontWeight: '600', marginBottom: 16 },
  emptyText: { fontSize: 14, textAlign: 'center', paddingVertical: 16 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 160 },
  barContainer: { alignItems: 'center', flex: 1 },
  barCount: { fontSize: 11, marginBottom: 4 },
  bar: { width: 28, borderRadius: 6 },
  barLabel: { fontSize: 10, marginTop: 4 },
  catRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  catBadge: { width: 28, height: 28, borderRadius: 6, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  catBadgeText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  catName: { fontSize: 14, width: 90 },
  catBarWrap: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  catBar: { height: 10, borderRadius: 5 },
  catCount: { fontSize: 14, marginLeft: 8, width: 24, textAlign: 'right' },
});