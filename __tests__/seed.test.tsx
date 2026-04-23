import { db } from '../db/client';
import { seedIfEmpty } from '../db/seed';

jest.mock('../db/client', () => ({
  db: {
    select: jest.fn(),
    insert: jest.fn(),
  },
}));

const mockDb = db as unknown as { select: jest.Mock; insert: jest.Mock };

describe('seedIfEmpty', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('inserts data when tables are empty', async () => {
    const mockValues = jest.fn().mockResolvedValue(undefined);
    mockDb.insert.mockReturnValue({ values: mockValues });

    let callCount = 0;
    const mockFrom = jest.fn().mockImplementation(() => {
      callCount++;
      if (callCount === 1) return Promise.resolve([]);
      if (callCount === 2) return Promise.resolve([
        { id: 1, name: 'Health', colour: '#4CAF50', icon: 'H', userId: null },
        { id: 2, name: 'Learning', colour: '#2196F3', icon: 'L', userId: null },
        { id: 3, name: 'Mindfulness', colour: '#9C27B0', icon: 'M', userId: null },
      ]);
      if (callCount === 3) return Promise.resolve([]);
      if (callCount === 4) return Promise.resolve([
        { id: 1, email: 'demo@habittracker.com', passwordHash: 'demo123' },
      ]);
      return Promise.resolve([
        { id: 1, name: 'Morning Run', notes: '5km', userId: 1, categoryId: 1 },
        { id: 2, name: 'Drink Water', notes: '8 glasses', userId: 1, categoryId: 1 },
        { id: 3, name: 'Read', notes: '30 minutes', userId: 1, categoryId: 2 },
        { id: 4, name: 'Meditate', notes: '10 minutes', userId: 1, categoryId: 3 },
      ]);
    });

    mockDb.select.mockReturnValue({ from: mockFrom });

    await seedIfEmpty();

    expect(mockDb.insert).toHaveBeenCalled();
  });

  it('does nothing when data already exists', async () => {
    const mockFrom = jest.fn().mockResolvedValue([
      { id: 1, name: 'Health', colour: '#4CAF50', icon: 'H', userId: null },
    ]);
    mockDb.select.mockReturnValue({ from: mockFrom });

    await seedIfEmpty();

    expect(mockDb.insert).not.toHaveBeenCalled();
  });
});