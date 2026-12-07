
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

import {
  Parent,
  ParentResponse
} from '../Models/parent.model';

@Injectable({
  providedIn: 'root'
})
export class ParentService {
  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/parents.json';
  private readonly storageKey = 'school_management_parents';

  private parents: Parent[] = [];
  private isLoaded = false;

  getParents(): Observable<ParentResponse> {
    if (this.isLoaded) {
      return of({ parents: this.parents });
    }

    const storedData = localStorage.getItem(this.storageKey);

    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);

        if (Array.isArray(parsed)) {
          this.parents = parsed;
          this.isLoaded = true;
          return of({ parents: this.parents });
        }
      } catch {
        localStorage.removeItem(this.storageKey);
      }
    }

    return this.http.get<ParentResponse>(this.dataUrl).pipe(
      tap(response => {
        this.parents = response.parents ?? [];
        this.isLoaded = true;
        this.saveToStorage();
      })
    );
  }

  getParentsFromStore(): Parent[] {
    return [...this.parents];
  }

  getParentById(id: number): Parent | undefined {
    return this.parents.find(parent => parent.id === id);
  }

  addParent(parent: Parent): void {
    this.parents = [parent, ...this.parents];
    this.saveToStorage();
  }

  updateParent(updatedParent: Parent): boolean {
    const index = this.parents.findIndex(
      parent => parent.id === updatedParent.id
    );

    if (index === -1) return false;

    this.parents = this.parents.map(parent =>
      parent.id === updatedParent.id ? updatedParent : parent
    );

    this.saveToStorage();
    return true;
  }

  deleteParent(id: number): boolean {
    const exists = this.parents.some(parent => parent.id === id);

    if (!exists) return false;

    this.parents = this.parents.filter(parent => parent.id !== id);
    this.saveToStorage();

    return true;
  }

  private saveToStorage(): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(this.parents)
    );
  }
}
