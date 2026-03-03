
import React, { useReducer, useState } from 'react';

// ─── 1. INTERFACES ───────────────────────────────────────

interface IncomeEntry {
  id: string;
  source: string;
  amount: number;
  currency: 'USD' | 'EUR';
}

interface ExpenseEntry {
  id: string;
  category: string;
  amount: number;
  currency: 'USD' | 'EUR';
}

interface BudgetState {
  incomes: IncomeEntry[];
  expenses: ExpenseEntry[];
}

// ─── 2. CONVERSION RATES (type-safe props) ───────────────

interface ConversionRates {
  USD: number;
  EUR: number;
}

// ─── 3. ACTIONS ──────────────────────────────────────────

type BudgetAction =
  | { type: 'addIncome';  payload: IncomeEntry  }
  | { type: 'addExpense'; payload: ExpenseEntry };

// ─── 4. REDUCER ──────────────────────────────────────────

const budgetReducer = (state: BudgetState, action: BudgetAction): BudgetState => {
  switch (action.type) {

    case 'addIncome':
      return {
        ...state,
        incomes: [...state.incomes, action.payload]
      };

    case 'addExpense':
      return {
        ...state,
        expenses: [...state.expenses, action.payload]
      };

    default:
      return state;
  }
};

// ─── 5. INITIAL STATE ────────────────────────────────────

const initialState: BudgetState = {
  incomes: [],
  expenses: []
};

// ─── 6. BUDGET TRACKER COMPONENT ────────────────────────

interface BudgetTrackerProps {
  conversionRates: ConversionRates;
}

const BudgetTracker: React.FC<BudgetTrackerProps> = ({ conversionRates }) => {

  const [state, dispatch] = useReducer(budgetReducer, initialState);
  const [selectedCurrency, setSelectedCurrency] = useState<'USD' | 'EUR'>('USD');

  // Form state
  const [incomeSource, setIncomeSource]     = useState('');
  const [incomeAmount, setIncomeAmount]     = useState('');
  const [incomeCurrency, setIncomeCurrency] = useState<'USD' | 'EUR'>('USD');

  const [expenseCategory, setExpenseCategory] = useState('');
  const [expenseAmount, setExpenseAmount]     = useState('');
  const [expenseCurrency, setExpenseCurrency] = useState<'USD' | 'EUR'>('USD');

  const [error, setError] = useState('');

  // ─── Convert any amount to selected display currency ──
  const convertToSelected = (amount: number, from: 'USD' | 'EUR'): number => {
    const inUSD = amount / conversionRates[from];  // convert to USD first
    return inUSD * conversionRates[selectedCurrency]; // then to selected
  };

  // ─── Calculate net balance ─────────────────────────────
  const totalIncome = state.incomes.reduce(
    (sum, entry) => sum + convertToSelected(entry.amount, entry.currency), 0
  );

  const totalExpenses = state.expenses.reduce(
    (sum, entry) => sum + convertToSelected(entry.amount, entry.currency), 0
  );

  const netBalance = totalIncome - totalExpenses;

  // ─── Add Income ────────────────────────────────────────
  const handleAddIncome = () => {
    if (!incomeSource || !incomeAmount) {
      setError('Please fill all income fields');
      return;
    }

    dispatch({
      type: 'addIncome',
      payload: {
        id: Date.now().toString(),
        source: incomeSource,
        amount: parseFloat(incomeAmount),
        currency: incomeCurrency
      }
    });

    setIncomeSource('');
    setIncomeAmount('');
    setError('');
  };

  // ─── Add Expense (with negative balance check) ─────────
  const handleAddExpense = () => {
    if (!expenseCategory || !expenseAmount) {
      setError('Please fill all expense fields');
      return;
    }

    const expenseInSelected = convertToSelected(parseFloat(expenseAmount), expenseCurrency);

    // ✅ Prevent negative balance — type-safe check
    if (expenseInSelected > netBalance) {
      setError(`❌ Insufficient balance! You only have ${netBalance.toFixed(2)} ${selectedCurrency}`);
      return;
    }

    dispatch({
      type: 'addExpense',
      payload: {
        id: Date.now().toString(),
        category: expenseCategory,
        amount: parseFloat(expenseAmount),
        currency: expenseCurrency
      }
    });

    setExpenseCategory('');
    setExpenseAmount('');
    setError('');
  };

  // ─── RENDER ────────────────────────────────────────────
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>💰 Budget Tracker</h1>

      {/* Display Currency Selector */}
      <label>Display Currency: </label>
      <select
        value={selectedCurrency}
        onChange={e => setSelectedCurrency(e.target.value as 'USD' | 'EUR')}
      >
        <option value="USD">USD</option>
        <option value="EUR">EUR</option>
      </select>

      {/* Balance Summary */}
      <div style={{ margin: '20px 0', padding: '10px', background: '#f0f0f0' }}>
        <p>Total Income:   {totalIncome.toFixed(2)}   {selectedCurrency}</p>
        <p>Total Expenses: {totalExpenses.toFixed(2)} {selectedCurrency}</p>
        <h3 style={{ color: netBalance >= 0 ? 'green' : 'red' }}>
          Net Balance: {netBalance.toFixed(2)} {selectedCurrency}
        </h3>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {/* Add Income Form */}
      <div style={{ marginBottom: '20px' }}>
        <h3>➕ Add Income</h3>
        <input
          placeholder="Source e.g. Salary"
          value={incomeSource}
          onChange={e => setIncomeSource(e.target.value)}
        />
        <input
          type="number"
          placeholder="Amount"
          value={incomeAmount}
          onChange={e => setIncomeAmount(e.target.value)}
        />
        <select
          value={incomeCurrency}
          onChange={e => setIncomeCurrency(e.target.value as 'USD' | 'EUR')}
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
        </select>
        <button onClick={handleAddIncome}>Add Income</button>
      </div>

      {/* Add Expense Form */}
      <div style={{ marginBottom: '20px' }}>
        <h3>➖ Add Expense</h3>
        <input
          placeholder="Category e.g. Rent"
          value={expenseCategory}
          onChange={e => setExpenseCategory(e.target.value)}
        />
        <input
          type="number"
          placeholder="Amount"
          value={expenseAmount}
          onChange={e => setExpenseAmount(e.target.value)}
        />
        <select
          value={expenseCurrency}
          onChange={e => setExpenseCurrency(e.target.value as 'USD' | 'EUR')}
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
        </select>
        <button onClick={handleAddExpense}>Add Expense</button>
      </div>

      {/* Income List */}
      <h3>Income Entries</h3>
      {state.incomes.map(entry => (
        <div key={entry.id}>
          ✅ {entry.source}: {entry.amount} {entry.currency}
          ({convertToSelected(entry.amount, entry.currency).toFixed(2)} {selectedCurrency})
        </div>
      ))}

      {/* Expense List */}
      <h3>Expense Entries</h3>
      {state.expenses.map(entry => (
        <div key={entry.id}>
          🔴 {entry.category}: {entry.amount} {entry.currency}
          ({convertToSelected(entry.amount, entry.currency).toFixed(2)} {selectedCurrency})
        </div>
      ))}
    </div>
  );
};

// ─── 7. APP — passing conversion rates as typed props ────

const App = () => (
  <BudgetTracker
    conversionRates={{ USD: 1, EUR: 0.92 }}
  />
);

export default App;
