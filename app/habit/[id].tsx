import { useAuth } from '@/app/_layout';
import { db } from '@/db/client';
import { categories, habitLogs, habits, targets } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type HabitDetail = {
  id: number;
  name: string;
  notes: string | null;
  categoryName: string;
  categoryColour: string;
  categoryIcon: string;
};

type Target = {
  id: number;
  period: string;
  goal: number;
};

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const auth = useAuth();
  const [habit, setHabit] = useState<HabitDetail | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [logs, setLogs] = useState<{ date: string }[]>([]);
  const [progress, setProgress] = useState(0);
  const [streak, setStreak] = useState(0);

  const load = async () => {
    const habitRows = await db
      .select()
      .from(habits)
      .where(eq(habits.id, Number(id)));

    if (habitRows.length === 0) return;
    const h = habitRows[0];

    const allCategories = await db.select().from(categories);
    const cat = allCategories.find(c => c.id === h.categoryId);

    setHabit({
      id: h.id,
      name: h.name,
      notes: h.notes,
      categoryName: cat?.name ?? 'Uncategorised',
      categoryColour: cat?.colour ?? '#888',
      categoryIcon: cat?.icon ?? '📋',
    });

    const targetRows = await db
      .select()
      .from(targets)
      .where(eq(targets.habitId, Number(id)));

    if (targetRows.length > 0) {
      setTarget(targetRows[0]);
    }

    const logRows = await db
      .select()
      .from(habitLogs)
      .where(eq(habitLogs.habitId, Number(id)));

    setLogs(logRows);

    // Calculate progress for current week
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    const weekLogs = logRows.filter(l => new Date(l.date) >= weekStart);
    setProgress(weekLogs.length);

    // Calculate streak
    let streakCount = 0;
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      if (logRows.some(l => l.date === dateStr)) {
        streakCount++;
      } else {
        break;
      }
    }
    setStreak(streakCount);
  };

  useEffect(() => {
    load();
  }, [id]);

  const deleteHabit = async () => {
    Alert.alert('Delete Habit', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await db.delete(habitLogs).where(eq(habitLogs.habitId, Number(id)));
          await db.delete(targets).where(eq(targets.habitId, Number(id)));
          await db.delete(habits).where(eq(habits.id, Number(id)));
          router.back();
        },
      },
    ]);
  };

  if (!habit) return null;

  const targetMet = target ? progress >= target.goal : false;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        <View style={[styles.header, { borderLeftColor: habit.categoryColour }]}>
          <Text style={styles.icon}>{habit.categoryIcon}</Text>
          <View>
            <Text style={styles.name}>{habit.name}</Text>
            <Text style={styles.category}>{habit.categoryName}</Text>
            {habit.notes ? <Text style={styles.notes}>{habit.notes}</Text> : null}
          </View>
        </View>

        {/* Streak */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔥 Current Streak</Text>
          <Text style={styles.bigNumber}>{streak} days</Text>
        </View>

        {/* Target Progress */}
        {target && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              🎯 {target.period === 'weekly' ? 'Weekly' : 'Monthly'} Target
            </Text>
            <Text style={styles.progressText}>
              {progress} / {target.goal} logged
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min((progress / target.goal) * 100, 100)}%`,
                    backgroundColor: targetMet ? '#4CAF50' : '#2196F3',
                  },
                ]}
              />
            </View>
            {targetMet && (
              <Text style={styles.targetMet}>✅ Target met!</Text>
            )}
            {!targetMet && (
              <Text style={styles.targetRemaining}>
                {target.goal - progress} more to reach your goal
              </Text>
            )}
          </View>
        )}

        {/* Recent Logs */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Activity</Text>
          {logs.length === 0 ? (
            <Text style={styles.empty}>No logs yet</Text>
          ) : (
            logs
              .slice(-7)
              .reverse()
              .map((log, i) => (
                <Text key={i} style={styles.logRow}>
                  ✅ {log.date}
                </Text>
              ))
          )}
        </View>

        <View style={styles.actions}>
          <Button
            title="Edit Habit"
            onPress={() =>
              router.push({
                pathname: '/habit/edit/[id]',
                params: { id: id },
              })
            }
          />
          <Button title="Delete Habit" onPress={deleteHabit} color="#e53935" />
          <Button title="Back" onPress={() => router.back()} color="#888" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { padding: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderLeftWidth: 5,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  icon: { fontSize: 36 },
  name: { fontSize: 22, fontWeight: 'bold' },
  category: { fontSize: 14, color: '#666' },
  notes: { fontSize: 13, color: '#999', marginTop: 2 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  bigNumber: { fontSize: 40, fontWeight: 'bold', color: '#FF6B35' },
  progressText: { fontSize: 16, marginBottom: 8 },
  progressBar: {
    height: 12,
    backgroundColor: '#eee',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: { height: 12, borderRadius: 6 },
  targetMet: { color: '#4CAF50', marginTop: 8, fontWeight: '600' },
  targetRemaining: { color: '#888', marginTop: 8 },
  logRow: { fontSize: 14, color: '#444', marginBottom: 6 },
  empty: { color: '#888' },
  actions: { gap: 10 },
});