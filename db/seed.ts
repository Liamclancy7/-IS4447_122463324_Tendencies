import { db } from './client';
import { categories, habitLogs, habits, targets, users } from './schema';

export async function seedIfEmpty() {
  const existingCategories = await db.select().from(categories);
  if (existingCategories.length > 0) return;

  // Seed categories
  await db.insert(categories).values([
    { userId: null, name: 'Health', colour: '#4CAF50', icon: 'H' },
    { userId: null, name: 'Learning', colour: '#2196F3', icon: 'L' },
    { userId: null, name: 'Mindfulness', colour: '#9C27B0', icon: 'M' },
  ]);

  const allCategories = await db.select().from(categories);

  // Seed demo user
  const existingUsers = await db.select().from(users);
  if (existingUsers.length > 0) return;

  await db.insert(users).values({
    email: 'demo@habittracker.com',
    passwordHash: 'demo123',
  });

  const allUsers = await db.select().from(users);
  const userId = allUsers[0].id;

  // Seed habits
  await db.insert(habits).values([
    { userId, categoryId: allCategories[0].id, name: 'Morning Run', notes: '5km target' },
    { userId, categoryId: allCategories[0].id, name: 'Drink Water', notes: '8 glasses a day' },
    { userId, categoryId: allCategories[1].id, name: 'Read', notes: '30 minutes' },
    { userId, categoryId: allCategories[2].id, name: 'Meditate', notes: '10 minutes' },
  ]);

  const allHabits = await db.select().from(habits);

  // Seed targets
  await db.insert(targets).values([
    { habitId: allHabits[0].id, period: 'weekly', goal: 5 },
    { habitId: allHabits[1].id, period: 'daily', goal: 8 },
    { habitId: allHabits[2].id, period: 'weekly', goal: 7 },
    { habitId: allHabits[3].id, period: 'weekly', goal: 5 },
  ]);

  // Seed habit logs for last 14 days
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];

    for (const habit of allHabits) {
      if (Math.random() > 0.3) {
        await db.insert(habitLogs).values({
          habitId: habit.id,
          date: dateStr,
          count: 1,
        });
      }
    }
  }
}