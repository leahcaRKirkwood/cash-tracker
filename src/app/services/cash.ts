
import { Injectable, signal, computed } from '@angular/core';

export interface CashTransaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
}

@Injectable({
  providedIn: 'root'
})
export class CashService {

  private readonly storageKey = 'cash-tracker-transactions';

  private transactionsSignal = signal<CashTransaction[]>(
    this.loadTransactions()
  );

  transactions = this.transactionsSignal.asReadonly();

  balance = computed(() => {
    return this.transactionsSignal().reduce((total, transaction) => {
      return total + (
        transaction.type === 'income'
          ? transaction.amount
          : -transaction.amount
      );
    }, 0);
  });

  addTransaction(
    description: string,
    amount: number,
    type: 'income' | 'expense'
  ) {
    if (!description.trim() || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    if (type === 'expense' && amount > this.balance()) {
      throw new Error('Not enough cash available.');
    }

    const transaction: CashTransaction = {
      id: crypto.randomUUID(),
      description: description.trim(),
      amount,
      type,
      date: new Date().toISOString()
    };

    this.transactionsSignal.update(current => [
      transaction,
      ...current
    ]);

    this.saveTransactions();
  }

  updateTransaction(
    id: string,
    description: string,
    amount: number,
    type: 'income' | 'expense'
  ) {
    if (!description.trim() || !Number.isFinite(amount) || amount <= 0) {
      throw new Error('Enter a description and valid amount.');
    }

    const current = this.transactionsSignal();
    if (!current.some(transaction => transaction.id === id)) {
      throw new Error('Transaction not found.');
    }

    const balanceWithoutTransaction = current.reduce((total, transaction) => {
      if (transaction.id === id) {
        return total;
      }

      return total + (
        transaction.type === 'income'
          ? transaction.amount
          : -transaction.amount
      );
    }, 0);

    const updatedBalance = balanceWithoutTransaction + (
      type === 'income' ? amount : -amount
    );
    if (updatedBalance < 0) {
      throw new Error('Not enough cash available.');
    }

    this.transactionsSignal.set(current.map(transaction => (
      transaction.id === id
        ? { ...transaction, description: description.trim(), amount, type }
        : transaction
    )));

    this.saveTransactions();
  }

  deleteTransaction(id: string) {
    const current = this.transactionsSignal();
    if (!current.some(transaction => transaction.id === id)) {
      throw new Error('Transaction not found.');
    }

    this.transactionsSignal.set(
      current.filter(transaction => transaction.id !== id)
    );

    this.saveTransactions();
  }

  clearTransactions() {
    this.transactionsSignal.set([]);
    this.saveTransactions();
  }

  private loadTransactions(): CashTransaction[] {
    try {
      const saved = localStorage.getItem(this.storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  private saveTransactions() {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(this.transactionsSignal())
    );
  }
}