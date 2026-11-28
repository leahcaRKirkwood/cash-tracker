
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { CashService, type CashTransaction } from './services/cash';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  cash = inject(CashService);

  description = '';
  amount: number | null = null;
  error = '';
  editingTransactionId: string | null = null;
  editDescription = '';
  editAmount: number | null = null;
  editType: 'income' | 'expense' = 'income';
  editError = '';
  transactionError = '';

  addTransaction(type: 'income' | 'expense') {
    this.error = '';

    if (!this.description.trim() || !this.amount || this.amount <= 0) {
      this.error = 'Enter a description and valid amount.';
      return;
    }

    try {
      this.cash.addTransaction(
        this.description,
        this.amount,
        type
      );

      this.description = '';
      this.amount = null;
    } catch (error) {
      this.error = error instanceof Error
        ? error.message
        : 'Something went wrong.';
    }
  }

  startEditing(transaction: CashTransaction) {
    this.transactionError = '';
    this.editingTransactionId = transaction.id;
    this.editDescription = transaction.description;
    this.editAmount = transaction.amount;
    this.editType = transaction.type;
    this.editError = '';
  }

  saveEdit(id: string) {
    this.editError = '';

    if (
      !this.editDescription.trim()
      || this.editAmount === null
      || !Number.isFinite(this.editAmount)
      || this.editAmount <= 0
    ) {
      this.editError = 'Enter a description and valid amount.';
      return;
    }

    try {
      this.cash.updateTransaction(
        id,
        this.editDescription,
        this.editAmount,
        this.editType
      );
      this.cancelEdit();
    } catch (error) {
      this.editError = error instanceof Error
        ? error.message
        : 'Something went wrong.';
    }
  }

  cancelEdit() {
    this.editingTransactionId = null;
    this.editDescription = '';
    this.editAmount = null;
    this.editError = '';
  }

  deleteTransaction(transaction: CashTransaction) {
    if (!window.confirm(`Delete "${transaction.description}"?`)) {
      return;
    }

    this.transactionError = '';

    try {
      this.cash.deleteTransaction(transaction.id);
    } catch (error) {
      this.transactionError = error instanceof Error
        ? error.message
        : 'Something went wrong.';
    }
  }

  clearTransactions() {
    if (!window.confirm('Clear all transactions? This cannot be undone.')) {
      return;
    }

    this.transactionError = '';
    this.cancelEdit();

    try {
      this.cash.clearTransactions();
    } catch (error) {
      this.transactionError = error instanceof Error
        ? error.message
        : 'Something went wrong.';
    }
  }
}
