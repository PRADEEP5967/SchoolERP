
export type BookStatus = 'Active' | 'Inactive';

export type BookIssueStatus = 'Issued' | 'Returned';

export interface LibraryBook {
  id: number;
  isbn: string;
  title: string;
  author: string;
  category: string;
  publisher: string;
  totalCopies: number;
  availableCopies: number;
  shelfNumber: string;
  status: BookStatus;
}

export interface BookIssue {
  id: number;
  bookId: number;
  studentId: number;
  issueDate: string;
  dueDate: string;
  returnDate: string | null;
  status: BookIssueStatus;
}

export interface LibraryResponse {
  books: LibraryBook[];
  issues: BookIssue[];
}
