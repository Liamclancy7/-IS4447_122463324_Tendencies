import { useAuth } from '@/app/_layout';
import { db } from '@/db/client';
import { categories, habitLogs, habits } from '@/db/schema';
import { useTheme } from '@/context/ThemeContext';
import { eq } from 'drizzle-orm';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Habit = {
  id: number;
  name: string;
  notes: string | null;
  categoryName: string;
  categoryColour: string;
  categoryIcon: string;
  loggedToday: boolean;
  streak: number;
};

type Category = {
  id: number;
  name: string;
  colour: string;
  icon: string;
};

export default function HabitsScreen() {
  const auth = useAuth();
  const router = useRouter();
  const { theme } = useTheme();
  const t = theme.colours;
  const [habitsList, setHabitsList] = useState<Habit[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const loadHabits = async () => {
    if (!auth?.user) return;

    const today = new Date().toISOString().split('T')[0];
    const habitRows = await db.select().from(habits).where(eq(habits.userId, auth.user.id));
    const cats = await db.select().from(categories);
    setAllCategories(cats);
    const allLogs = await db.select().from(habitLogs);
    const todayLogs = allLogs.filter(l => l.date === today);

    const enrichedHabits: Habit[] = await Promise.all(habitRows.map(async h => {
      const cat = cats.find(c => c.id === h.categoryId);
      const logged = todayLogs.some(l => l.habitId === h.id);
      const habitLogRows = allLogs.filter(l => l.habitId === h.id);
      let streak = 0;
      const today2 = new Date();
      for (let i = 0; i < 30; i++) {
        const d = new Date(today2);
        d.setDate(today2.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        if (habitLogRows.some(l => l.date === dateStr)) {
          streak++;
        } else {
          break;
        }
      }
      return {
        id: h.id,
        name: h.name,
        notes: h.notes,
        categoryName: cat?.name ?? 'Uncategorised',
        categoryColour: cat?.colour ?? '#888',
        categoryIcon: cat?.icon ?? '?',
        loggedToday: logged,
        streak,
      };
    }));

    setHabitsList(enrichedHabits);
  };

  useFocusEffect(useCallback(() => { loadHabits(); }, [auth?.user]));

  const logHabit = async (habitId: number) => {
    const today = new Date().toISOString().split('T')[0];
    await db.insert(habitLogs).values({ habitId, date: today, count: 1 });
    loadHabits();
  };

  const deleteHabit = async (id: number) => {
    Alert.alert('Delete Habit', 'Are you sure you want to delete this habit?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await db.delete(habits).where(eq(habits.id, id));
          loadHabits();
        },
      },
    ]);
  };

  const clearFilters = () => {
    setSearchText('');
    setSelectedCategory(null);
    setDateFrom('');
    setDateTo('');
  };

  const filtered = habitsList.filter(habit => {
    const matchesText = searchText.trim() === '' ||
      habit.name.toLowerCase().includes(searchText.toLowerCase()) ||
      (habit.notes?.toLowerCase().includes(searchText.toLowerCase()) ?? false);
    const matchesCategory = selectedCategory === null ||
      allCategories.find(c => c.id === selectedCategory)?.name === habit.categoryName;
    return matchesText && matchesCategory;
  });

  const activeFilterCount = [
    searchText.trim() !== '',
    selectedCategory !== null,
    dateFrom !== '',
    dateTo !== '',
  ].filter(Boolean).length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: t.background }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: t.textPrimary }]}>My Habits</Text>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={[styles.filterBtn, { backgroundColor: t.card, borderColor: activeFilterCount > 0 ? t.primary : t.border }]}
              onPress={() => setShowFilters(!showFilters)}
              accessibilityLabel={`Filter habits, ${activeFilterCount} active filters`}
              accessibilityRole="button"
            >
              <Text style={[styles.filterBtnText, { color: activeFilterCount > 0 ? t.primary : t.textSecondary }]}>
                Filter {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: t.primary }]}
              onPress={() => router.push('/habit/add')}
              accessibilityLabel="Add new habit"
              accessibilityRole="button"
            >
              <Text style={styles.addBtnText}>+ Add</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TextInput
          style={[styles.searchInput, { backgroundColor: t.card, borderColor: t.border, color: t.textPrimary }]}
          placeholder="Search habits..."
          placeholderTextColor={t.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
          accessibilityLabel="Search habits by name or notes"
        />

        {showFilters && (
          <View style={[styles.filterPanel, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={[styles.filterLabel, { color: t.textSecondary }]}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              <TouchableOpacity
                style={[styles.chip, { borderColor: selectedCategory === null ? t.primary : t.border, backgroundColor: selectedCategory === null ? t.primary : t.background }]}
                onPress={() => setSelectedCategory(null)}
              >
                <Text style={[styles.chipText, { color: selectedCategory === null ? '#fff' : t.textPrimary }]}>All</Text>
              </TouchableOpacity>
              {allCategories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.chip, { borderColor: selectedCategory === cat.id ? cat.colour : t.border, backgroundColor: selectedCategory === cat.id ? cat.colour : t.background }]}
                  onPress={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                >
                  <Text style={[styles.chipText, { color: selectedCategory === cat.id ? '#fff' : t.textPrimary }]}>
                    {cat.icon} {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.filterLabel, { color: t.textSecondary }]}>From date (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.dateInput, { backgroundColor: t.background, borderColor: t.border, color: t.textPrimary }]}
              placeholder="e.g. 2025-01-01"
              placeholderTextColor={t.textSecondary}
              value={dateFrom}
              onChangeText={setDateFrom}
            />

            <Text style={[styles.filterLabel, { color: t.textSecondary }]}>To date (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.dateInput, { backgroundColor: t.background, borderColor: t.border, color: t.textPrimary }]}
              placeholder="e.g. 2025-12-31"
              placeholderTextColor={t.textSecondary}
              value={dateTo}
              onChangeText={setDateTo}
            />

            {activeFilterCount > 0 && (
              <TouchableOpacity style={styles.clearBtn} onPress={clearFilters}>
                <Text style={[styles.clearBtnText, { color: t.textSecondary }]}>Clear Filters</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={[styles.emptyText, { color: t.textPrimary }]}>
              {habitsList.length === 0 ? 'No habits yet!' : 'No habits match your filters.'}
            </Text>
            <Text style={[styles.emptySubtext, { color: t.textSecondary }]}>
              {habitsList.length === 0 ? 'Tap "+ Add" to create your first habit.' : 'Try adjusting your search or filters.'}
            </Text>
          </View>
        ) : (
          filtered.map(habit => (
            <TouchableOpacity
              key={habit.id}
              style={[styles.card, { backgroundColor: t.card, borderLeftColor: habit.categoryColour }]}
              onPress={() => router.push(`/habit/${habit.id}`)}
              accessibilityLabel={`${habit.name}, ${habit.categoryName}${habit.loggedToday ? ', logged today' : ', not logged today'}${habit.streak > 0 ? `, ${habit.streak} day streak` : ''}, tap to view details`}
              accessibilityRole="button"
            >
              <View style={styles.cardTop}>
                <View style={[styles.iconBadge, { backgroundColor: habit.categoryColour }]}>
                  <Text style={styles.iconText}>{habit.categoryIcon}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={[styles.cardName, { color: t.textPrimary }]}>{habit.name}</Text>
                  <Text style={[styles.cardCategory, { color: t.textSecondary }]}>{habit.categoryName}</Text>
                  {habit.notes ? <Text style={[styles.cardNotes, { color: t.textSecondary }]}>{habit.notes}</Text> : null}
                  {habit.streak > 0 && (
                    <Text style={[styles.streakText, { color: t.accent }]}>{habit.streak} day streak</Text>
                  )}
                </View>
                <Text style={[styles.statusIcon, { color: t.textSecondary }]}>{habit.loggedToday ? '✓' : '○'}</Text>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={[styles.logBtn, { backgroundColor: habit.loggedToday ? '#E8F5E9' : t.primary }]}
                  onPress={() => !habit.loggedToday && logHabit(habit.id)}
                  disabled={habit.loggedToday}
                  accessibilityLabel={habit.loggedToday ? 'Already logged today' : `Log ${habit.name} for today`}
                >
                  <Text style={[styles.logBtnText, { color: habit.loggedToday ? t.success : '#fff' }]}>
                    {habit.loggedToday ? 'Logged' : 'Log Today'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.deleteBtn, { borderColor: t.danger }]}
                  onPress={() => deleteHabit(habit.id)}
                  accessibilityLabel={`Delete ${habit.name}`}
                >
                  <Text style={[styles.deleteBtnText, { color: t.danger }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: t.primary }]}
        onPress={() => router.push('/habit/add')}
        accessibilityLabel="Add new habit"
        accessibilityRole="button"
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 80 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerButtons: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 24, fontWeight: 'bold' },
  filterBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  filterBtnText: { fontSize: 14 },
  addBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  searchInput: { borderWidth: 1, borderRadius: 10, padding: 10, fontSize: 16, marginBottom: 12 },
  filterPanel: { borderRadius: 10, padding: 14, marginBottom: 12, borderWidth: 1 },
  filterLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 8 },
  categoryScroll: { marginBottom: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, marginRight: 8 },
  chipText: { fontSize: 13 },
  dateInput: { borderWidth: 1, borderRadius: 8, padding: 10, fontSize: 14, marginBottom: 8 },
  clearBtn: { marginTop: 4, padding: 8, alignItems: 'center' },
  clearBtnText: { fontSize: 14 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptySubtext: { fontSize: 14, textAlign: 'center' },
  card: { borderRadius: 12, borderLeftWidth: 5, padding: 14, marginBottom: 12, elevation: 1 },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  iconBadge: { width: 36, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  iconText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 17, fontWeight: '600' },
  cardCategory: { fontSize: 13, marginTop: 2 },
  cardNotes: { fontSize: 12, marginTop: 2 },
  streakText: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  statusIcon: { fontSize: 20 },
  cardActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, gap: 8 },
  logBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  logBtnText: { fontWeight: '600', fontSize: 14 },
  deleteBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, alignItems: 'center' },
  deleteBtnText: { fontWeight: '600', fontSize: 14 },
  fab: { position: 'absolute', bottom: 20, right: 20, width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  fabText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
});