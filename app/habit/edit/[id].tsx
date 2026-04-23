import { useAuth } from '@/app/_layout';
import { db } from '@/db/client';
import { categories, habits, targets } from '@/db/schema';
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
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

type Category = {
  id: number;
  name: string;
  colour: string;
  icon: string;
};

export default function EditHabitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const auth = useAuth();

  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [targetPeriod, setTargetPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [targetGoal, setTargetGoal] = useState('');
  const [targetId, setTargetId] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      if (!auth?.user) return;

      const habitRows = await db
        .select()
        .from(habits)
        .where(eq(habits.id, Number(id)));

      if (habitRows.length === 0) return;
      const h = habitRows[0];
      setName(h.name);
      setNotes(h.notes ?? '');
      setSelectedCategory(h.categoryId);

      const catRows = await db.select().from(categories);
      setCategoryList(catRows);

      const targetRows = await db
        .select()
        .from(targets)
        .where(eq(targets.habitId, Number(id)));

      if (targetRows.length > 0) {
        setTargetId(targetRows[0].id);
        setTargetPeriod(targetRows[0].period as 'weekly' | 'monthly');
        setTargetGoal(targetRows[0].goal.toString());
      }
    })();
  }, [id]);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a habit name');
      return;
    }

    await db
      .update(habits)
      .set({
        name: name.trim(),
        notes: notes.trim() || null,
        categoryId: selectedCategory,
      })
      .where(eq(habits.id, Number(id)));

    if (targetGoal.trim()) {
      if (targetId) {
        await db
          .update(targets)
          .set({ period: targetPeriod, goal: Number(targetGoal) })
          .where(eq(targets.id, targetId));
      } else {
        await db.insert(targets).values({
          habitId: Number(id),
          period: targetPeriod,
          goal: Number(targetGoal),
        });
      }
    }

    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Edit Habit</Text>

        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={styles.input}
          value={notes}
          onChangeText={setNotes}
        />

        <Text style={styles.label}>Category</Text>
        {categoryList.map(cat => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.catOption,
              selectedCategory === cat.id && {
                borderColor: cat.colour,
                borderWidth: 2,
              },
            ]}
            onPress={() => setSelectedCategory(cat.id)}
          >
            <Text style={styles.catIcon}>{cat.icon}</Text>
            <Text style={styles.catName}>{cat.name}</Text>
            {selectedCategory === cat.id && (
              <Text style={{ marginLeft: 'auto', color: cat.colour }}>✓</Text>
            )}
          </TouchableOpacity>
        ))}

        <Text style={styles.label}>Target (optional)</Text>
        <View style={styles.periodRow}>
          <TouchableOpacity
            style={[
              styles.periodBtn,
              targetPeriod === 'weekly' && styles.periodBtnActive,
            ]}
            onPress={() => setTargetPeriod('weekly')}
          >
            <Text>Weekly</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.periodBtn,
              targetPeriod === 'monthly' && styles.periodBtnActive,
            ]}
            onPress={() => setTargetPeriod('monthly')}
          >
            <Text>Monthly</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Goal (e.g. 5)"
          value={targetGoal}
          onChangeText={setTargetGoal}
          keyboardType="numeric"
        />

        <View style={styles.buttonRow}>
          <Button title="Save Changes" onPress={save} />
          <Button title="Cancel" onPress={() => router.back()} color="#888" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scroll: { padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#444' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  catOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  catIcon: { fontSize: 20, marginRight: 10 },
  catName: { fontSize: 16 },
  periodRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  periodBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  periodBtnActive: {
    borderColor: '#2196F3',
    backgroundColor: '#E3F2FD',
  },
  buttonRow: { marginTop: 24, gap: 10 },
});