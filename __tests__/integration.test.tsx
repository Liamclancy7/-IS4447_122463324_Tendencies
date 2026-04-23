import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import HabitsScreen from '../app/(tabs)/index';
import { db } from '../db/client';

jest.mock('../db/client', () => ({
  db: {
    select: jest.fn(),
    insert: jest.fn(),
  },
}));

jest.mock('@/app/_layout', () => ({
  useAuth: () => ({
    user: { id: 1, email: 'test@test.com' },
    setUser: jest.fn(),
  }),
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useFocusEffect: (cb: () => void) => cb(),
}));

const mockDb = db as unknown as { select: jest.Mock; insert: jest.Mock };

describe('HabitsScreen integration', () => {
  it('displays habits from the database', async () => {
    const mockWhere = jest.fn().mockResolvedValue([
      { id: 1, name: 'Morning Run', notes: '5km', userId: 1, categoryId: 1 },
    ]);

    const mockFrom = jest.fn().mockReturnValue({
      where: mockWhere,
      then: (resolve: any) => resolve([
        { id: 1, name: 'Health', colour: '#4CAF50', icon: 'H', userId: null },
      ]),
    });

    mockDb.select.mockReturnValue({ from: mockFrom });

    const { findByText } = render(<HabitsScreen />);

    await waitFor(() => {
      expect(findByText('Morning Run')).toBeTruthy();
    });
  });
});