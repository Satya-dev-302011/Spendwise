import { create } from 'zustand';
import axios from 'axios';

const API_URL = 'https://6b268a8b15c95b15f60fead2.mockapi.io/expenseDB';

const getSavedUser = () => {
  try {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const useExpenseStore = create((set, get) => ({
  user: getSavedUser(),
  userId: localStorage.getItem('token') || null,
  expenses: [],
  isLoading: false,
  error: null,

  clearError: () => set({ error: null }),

  // Register a new user
  register: async ({ fullName, email, password }) => {
    set({ isLoading: true, error: null });
    try {
      const { data: existingUsers } = await axios.get(API_URL);
      const emailExists = existingUsers.some(
        (u) => u.email?.toLowerCase() === email.trim().toLowerCase()
      );

      if (emailExists) {
        set({
          error: 'An account with this email already exists.',
          isLoading: false,
        });
        return false;
      }

      const { data: createdUser } = await axios.post(API_URL, {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        expenses: [],
      });

      localStorage.setItem('token', createdUser.id);
      localStorage.setItem('user', JSON.stringify(createdUser));

      set({
        user: createdUser,
        userId: createdUser.id,
        expenses: [],
        isLoading: false,
      });
      return true;
    } catch (err) {
      set({
        error:
          err.response?.data?.message ||
          err.message ||
          'Could not create account.',
        isLoading: false,
      });
      return false;
    }
  },

  // Login an existing user
  login: async ({ email, password }) => {
    set({ isLoading: true, error: null });
    try {
      const { data: users } = await axios.get(API_URL);
      const matchedUser = users.find(
        (u) =>
          u.email?.toLowerCase() === email.trim().toLowerCase() &&
          u.password === password
      );

      if (!matchedUser) {
        set({ error: 'Invalid email or password.', isLoading: false });
        return false;
      }

      localStorage.setItem('token', matchedUser.id);
      localStorage.setItem('user', JSON.stringify(matchedUser));

      set({
        user: matchedUser,
        userId: matchedUser.id,
        expenses: matchedUser.expenses || [],
        isLoading: false,
      });
      return true;
    } catch (err) {
      set({
        error:
          err.response?.data?.message || err.message || 'Unable to sign in.',
        isLoading: false,
      });
      return false;
    }
  },

  // Logout user
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, userId: null, expenses: [], error: null });
  },

  // Fetch user expenses
  fetchExpenses: async () => {
    const { userId } = get();
    if (!userId) return;

    set({ isLoading: true, error: null });
    try {
      const { data } = await axios.get(`${API_URL}/${userId}`);
      set({ expenses: data.expenses || [], isLoading: false });
    } catch (err) {
      set({
        error: 'Failed to load expenses.',
        isLoading: false,
      });
    }
  },

  // Add a new expense with ISO timestamp
  addExpense: async (expenseData) => {
    const { userId, expenses } = get();
    if (!userId) return false;

    set({ isLoading: true, error: null });
    const newEntry = {
      ...expenseData,
      id: Date.now(),
      createdAt: new Date().toISOString(), // Stores exact date & time
    };

    const updatedExpenses = [newEntry, ...expenses];

    try {
      await axios.put(`${API_URL}/${userId}`, {
        expenses: updatedExpenses,
      });
      set({ expenses: updatedExpenses, isLoading: false });
      return true;
    } catch (err) {
      set({ error: 'Failed to save expense.', isLoading: false });
      return false;
    }
  },

  // Delete an expense by ID
  deleteExpense: async (expenseId) => {
    const { userId, expenses } = get();
    if (!userId) return;

    set({ isLoading: true, error: null });
    const updatedExpenses = expenses.filter((item) => item.id !== expenseId);

    try {
      await axios.put(`${API_URL}/${userId}`, {
        expenses: updatedExpenses,
      });
      set({ expenses: updatedExpenses, isLoading: false });
    } catch (err) {
      set({ error: 'Failed to delete expense.', isLoading: false });
    }
  },
}));
