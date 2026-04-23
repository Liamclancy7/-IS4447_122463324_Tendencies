import { useAuth } from '@/app/_layout';
import { db } from '@/db/client';
import { categories, habits } from '@/db/schema';
import { useRouter } from 'expo-router';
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

export default function AddHabitScreen() {
  const auth = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const rows = await db.select().from(categories);
      setCategoryList(rows);
    })();
  }, []);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a habit name');
      return;
    }
    if (!selectedCategory) {
      Alert.alert('Error', 'Please select a category');
      return;
    }

    await db.insert(habits).values({
      userId: auth?.user?.id ?? null,
      categoryId: selectedCategory,
      name: name.trim(),
      notes: notes.trim() || null,
    });

    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>New Habit</Text>

        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Morning Run"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 5km target"
          value={notes}
          onChangeText={setNotes}
        />

        <Text style={styles.label}>Category</Text>
        {categoryList.length === 0 ? (
          <Text style={styles.empty}>
            No categories yet. Go to Settings to add one.
          </Text>
        ) : (
          categoryList.map(cat => (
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
          ))
        )}

        <View style={styles.buttonRow}>
          <Button title="Save Habit" onPress={save} />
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
  empty: { color: '#888', marginBottom: 16 },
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
  buttonRow: { marginTop: 24, gap: 10 },
});