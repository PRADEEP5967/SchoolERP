
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';

import {
  FeeRecord,
  FeePayment,
  FeeResponse
} from '../Models/fee.model';

@Injectable({
  providedIn: 'root'
})
export class FeeService {
  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/fees.json';
  private readonly storageKey = 'school_management_fees';

  private feesSubject = new BehaviorSubject<FeeRecord[]>([]);
  private paymentsSubject = new BehaviorSubject<FeePayment[]>([]);

  private isLoaded = false;

  getFees(): Observable<FeeResponse> {
    if (this.isLoaded) {
      return of({
        fees: this.feesSubject.value,
        payments: this.paymentsSubject.value
      });
    }

    const storedData = localStorage.getItem(this.storageKey);

    if (storedData) {
      try {
        const parsed: FeeResponse = JSON.parse(storedData);

        if (
          !Array.isArray(parsed.fees) ||
          !Array.isArray(parsed.payments)
        ) {
          throw new Error('Invalid fee data.');
        }

        this.feesSubject.next(parsed.fees);
        this.paymentsSubject.next(parsed.payments);
        this.isLoaded = true;

        return of(parsed);
      } catch {
        localStorage.removeItem(this.storageKey);
      }
    }

    return this.http.get<FeeResponse>(this.dataUrl).pipe(
      tap(response => {
        this.feesSubject.next(response.fees ?? []);
        this.paymentsSubject.next(response.payments ?? []);
        this.isLoaded = true;
        this.saveToStorage();
      })
    );
  }

  getFeesFromStore(): Observable<FeeRecord[]> {
    return this.feesSubject.asObservable();
  }

  getPaymentsFromStore(): Observable<FeePayment[]> {
    return this.paymentsSubject.asObservable();
  }

  addFee(fee: FeeRecord): void {
    this.feesSubject.next([
      fee,
      ...this.feesSubject.value
    ]);

    this.saveToStorage();
  }

  updateFee(updatedFee: FeeRecord): boolean {
    const fees = [...this.feesSubject.value];
    const index = fees.findIndex(f => f.id === updatedFee.id);

    if (index === -1) return false;

    fees[index] = updatedFee;
    this.feesSubject.next(fees);
    this.saveToStorage();

    return true;
  }

  addPayment(payment: FeePayment): boolean {
    const fees = [...this.feesSubject.value];
    const index = fees.findIndex(
      f => f.id === payment.feeRecordId
    );

    if (index === -1) return false;

    const fee = fees[index];
    const balance = fee.totalAmount - fee.paidAmount;

    if (payment.amount <= 0 || payment.amount > balance) {
      return false;
    }

    fees[index] = {
      ...fee,
      paidAmount: fee.paidAmount + payment.amount
    };

    this.feesSubject.next(fees);
    this.paymentsSubject.next([
      payment,
      ...this.paymentsSubject.value
    ]);

    this.saveToStorage();
    return true;
  }

  getPaymentsByFeeId(feeRecordId: number): FeePayment[] {
    return this.paymentsSubject.value.filter(
      p => p.feeRecordId === feeRecordId
    );
  }

  deleteFee(id: number): boolean {
    const exists = this.feesSubject.value.some(f => f.id === id);

    if (!exists) return false;

    this.feesSubject.next(
      this.feesSubject.value.filter(f => f.id !== id)
    );

    this.paymentsSubject.next(
      this.paymentsSubject.value.filter(
        p => p.feeRecordId !== id
      )
    );

    this.saveToStorage();
    return true;
  }

  saveToStorage(): void {
    const data: FeeResponse = {
      fees: this.feesSubject.value,
      payments: this.paymentsSubject.value
    };

    localStorage.setItem(
      this.storageKey,
      JSON.stringify(data)
    );
  }
}
