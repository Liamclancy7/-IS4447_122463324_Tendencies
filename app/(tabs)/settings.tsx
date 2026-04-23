import { useAuth } from '@/app/_layout';
import { db } from '@/db/client';
import { useTheme } from '@/context/ThemeContext';
import { categories, habitLogs, habits, targets, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import * as FileSystem from 'expo-file-system/legacy';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function SettingsScreen() {
  const auth = useAuth();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const t = theme.colours;

  const logout = () => {
    auth?.setUser(null);
  };

  const exportCSV = async () => {
    if (!auth?.user) return;
    try {
      const userHabits = await db.select().from(habits).where(eq(habits.userId, auth.user.id));
      const allCategories = await db.select().from(categories);
      const allLogs = await db.select().from(habitLogs);
      const rows = ['Habit,Category,Date,Count,Notes'];
      for (const habit of userHabits) {
        const cat = allCategories.find(c => c.id === habit.categoryId);
        const logs = allLogs.filter(l => l.habitId === habit.id);
        if (logs.length === 0) {
          rows.push(`"${habit.name}","${cat?.name ?? 'Uncategorised'}",,,"${habit.notes ?? ''}"`);
        } else {
          for (const log of logs) {
            rows.push(`"${habit.name}","${cat?.name ?? 'Uncategorised'}","${log.date}","${log.count}","${habit.notes ?? ''}"`);
          }
        }
      }
      const csv = rows.join('\n');
      const fileUri = FileSystem.documentDirectory + 'tendencies_export.csv';
      await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: 'utf8' });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv', dialogTitle: 'Export Habits CSV' });
      } else {
        Alert.alert('Exported', `File saved to: ${fileUri}`);
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Failed to export data. Please try again.');
    }
  };

  const deleteAccount = async () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all your habits. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!auth?.user) return;
            const userId = auth.user.id;
            const userHabits = await db.select().from(habits).where(eq(habits.userId, userId));
            for (const habit of userHabits) {
              await db.delete(habitLogs).where(eq(habitLogs.habitId, habit.id));
              await db.delete(targets).where(eq(targets.habitId, habit.id));
            }
            await db.delete(habits).where(eq(habits.userId, userId));
            await db.delete(users).where(eq(users.id, userId));
            auth.setUser(null);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: t.background }]}>
      <View style={styles.inner}>
        <Text style={[styles.title, { color: t.textPrimary }]}>Settings</Text>

        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.cardLabel, { color: t.textSecondary }]}>Logged in as</Text>
          <Text style={[styles.cardValue, { color: t.textPrimary }]}>{auth?.user?.email ?? 'Guest'}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.sectionTitle, { color: t.textSecondary }]}>Appearance</Text>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={toggleTheme}
            accessibilityLabel={`Switch to ${theme.dark ? 'light' : 'dark'} mode`}
            accessibilityRole="button"
          >
            <Text style={[styles.menuItemText, { color: t.textPrimary }]}>
              {theme.dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </Text>
            <Text style={[styles.menuArrow, { color: t.textSecondary }]}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.sectionTitle, { color: t.textSecondary }]}>Data</Text>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/habit/categories')}
            accessibilityLabel="Manage categories"
            accessibilityRole="button"
          >
            <Text style={[styles.menuItemText, { color: t.textPrimary }]}>Manage Categories</Text>
            <Text style={[styles.menuArrow, { color: t.textSecondary }]}>›</Text>
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: t.border }]} />
          <TouchableOpacity
            style={styles.menuItem}
            onPress={exportCSV}
            accessibilityLabel="Export habits to CSV file"
            accessibilityRole="button"
          >
            <Text style={[styles.menuItemText, { color: t.textPrimary }]}>Export to CSV</Text>
            <Text style={[styles.menuArrow, { color: t.textSecondary }]}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
          <Text style={[styles.sectionTitle, { color: t.textSecondary }]}>Account</Text>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={logout}
            accessibilityLabel="Log out of your account"
            accessibilityRole="button"
          >
            <Text style={[styles.menuItemText, { color: t.textPrimary }]}>Log Out</Text>
            <Text style={[styles.menuArrow, { color: t.textSecondary }]}>›</Text>
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: t.border }]} />
          <TouchableOpacity
            style={styles.menuItem}
            onPress={deleteAccount}
            accessibilityLabel="Delete your account permanently"
            accessibilityRole="button"
          >
            <Text style={[styles.menuItemText, { color: t.danger }]}>Delete Account</Text>
            <Text style={[styles.menuArrow, { color: t.danger }]}>›</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.appVersion, { color: t.textSecondary }]}>Tendencies v1.0.0</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24 },
  card: { borderRadius: 12, padding: 16, marginBottom: 16, elevation: 1, borderWidth: 1 },
  cardLabel: { fontSize: 12, marginBottom: 4 },
  cardValue: { fontSize: 16, fontWeight: '600' },
  sectionTitle: { fontSize: 13, fontWeight: '600', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  menuItemText: { fontSize: 16 },
  menuArrow: { fontSize: 20 },
  divider: { height: 1, marginVertical: 4 },
  appVersion: { textAlign: 'center', fontSize: 12, marginTop: 16 },
});