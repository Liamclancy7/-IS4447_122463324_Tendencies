import { db } from '@/db/client';
import { categories } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  SafeAreaView,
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

const COLOURS = [
  '#4CAF50', '#2196F3', '#9C27B0',
  '#FF9800', '#E91E63', '#00BCD4',
];

export default function CategoriesScreen() {
  const router = useRouter();
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [selectedColour, setSelectedColour] = useState(COLOURS[0]);

  const load = async () => {
    const rows = await db.select().from(categories);
    setCategoryList(rows);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter a category name');
      return;
    }

    const icon = name.trim().substring(0, 1).toUpperCase();

    await db.insert(categories).values({
      userId: null,
      name: name.trim(),
      colour: selectedColour,
      icon,
    });

    setName('');
    load();
  };

  const deleteCategory = async (id: number) => {
    await db.delete(categories).where(eq(categories.id, id));
    load();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.form}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Categories</Text>
          <Button title="Back" onPress={() => router.back()} color="#888" />
        </View>

        <TextInput
          style={styles.input}
          placeholder="Category name"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Colour</Text>
        <View style={styles.colourRow}>
          {COLOURS.map(colour => (
            <TouchableOpacity
              key={colour}
              onPress={() => setSelectedColour(colour)}
              style={[
                styles.colourBtn,
                { backgroundColor: colour },
                selectedColour === colour && styles.colourBtnActive,
              ]}
            />
          ))}
        </View>

        <Button title="Add Category" onPress={save} />
      </View>

      <FlatList
        data={categoryList}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={[styles.card, { borderLeftColor: item.colour }]}>
            <View style={[styles.iconBadge, { backgroundColor: item.colour }]}>
              <Text style={styles.iconText}>{item.icon}</Text>
            </View>
            <Text style={styles.cardName}>{item.name}</Text>
            <TouchableOpacity onPress={() => deleteCategory(item.id)}>
              <Text style={styles.delete}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
        contentContainerStyle={{ padding: 16 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  form: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 22, fontWeight: 'bold' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#444' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  colourRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  colourBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colourBtnActive: {
    borderColor: '#000',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderLeftWidth: 5,
    padding: 14,
    marginBottom: 10,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  cardName: { flex: 1, fontSize: 16 },
  delete: { color: '#e53935', fontSize: 14 },
});