import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  getDocs,
  Timestamp 
} from "firebase/firestore";
import { db } from "./firebase";

export interface Expense {
  id: string;
  userId: string;
  title: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ExpenseInput {
  title: string;
  amount: number;
  category: string;
  description?: string;
  date: string;
}

// Add a new expense
export const addExpense = async (userId: string, expenseData: ExpenseInput): Promise<Expense> => {
  try {
    const expensesRef = collection(db, "expenses");
    const newExpense = {
      ...expenseData,
      userId,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };
    
    const docRef = await addDoc(expensesRef, newExpense);
    return { id: docRef.id, ...newExpense } as Expense;
  } catch (error) {
    console.error("Error adding expense:", error);
    throw error;
  }
};

// Get all expenses for a user
export const getUserExpenses = async (userId: string): Promise<Expense[]> => {
  try {
    const expensesRef = collection(db, "expenses");
    const q = query(
      expensesRef,
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    
    const snapshot = await getDocs(q);
    const expenses: Expense[] = [];
    
    snapshot.forEach((doc) => {
      expenses.push({
        id: doc.id,
        ...doc.data()
      } as Expense);
    });
    
    return expenses;
  } catch (error) {
    console.error("Error fetching expenses:", error);
    throw error;
  }
};

// Update an expense
export const updateExpense = async (expenseId: string, expenseData: Partial<ExpenseInput>): Promise<Expense> => {
  try {
    const expenseRef = doc(db, "expenses", expenseId);
    const updatedData = {
      ...expenseData,
      updatedAt: Timestamp.now()
    };
    
    await updateDoc(expenseRef, updatedData);
    return { id: expenseId, ...updatedData } as Expense;
  } catch (error) {
    console.error("Error updating expense:", error);
    throw error;
  }
};

// Delete an expense
export const deleteExpense = async (expenseId: string): Promise<boolean> => {
  try {
    const expenseRef = doc(db, "expenses", expenseId);
    await deleteDoc(expenseRef);
    return true;
  } catch (error) {
    console.error("Error deleting expense:", error);
    throw error;
  }
};

// Get expenses filtered by category
export const getExpensesByCategory = async (userId: string, category: string): Promise<Expense[]> => {
  try {
    const expensesRef = collection(db, "expenses");
    const q = query(
      expensesRef,
      where("userId", "==", userId),
      where("category", "==", category),
      orderBy("createdAt", "desc")
    );
    
    const snapshot = await getDocs(q);
    const expenses: Expense[] = [];
    
    snapshot.forEach((doc) => {
      expenses.push({
        id: doc.id,
        ...doc.data()
      } as Expense);
    });
    
    return expenses;
  } catch (error) {
    console.error("Error fetching expenses by category:", error);
    throw error;
  }
};

// Get total expenses for a user
export const getTotalExpenses = async (userId: string): Promise<number> => {
  try {
    const expenses = await getUserExpenses(userId);
    return expenses.reduce((total, expense) => total + (expense.amount || 0), 0);
  } catch (error) {
    console.error("Error calculating total expenses:", error);
    throw error;
  }
};