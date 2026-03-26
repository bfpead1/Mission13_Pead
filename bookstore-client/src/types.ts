export type Book = {
  bookID: number;
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  category: string;
  pageCount: number;
  price: number;
};

export type BooksResponse = {
  totalCount: number;
  books: Book[];
};

export type CartItem = Book & {
  quantity: number;
};

export type ShoppingState = {
  pageNumber: number;
  pageSize: number;
  sortOrder: 'asc' | 'desc';
  category: string;
};

export type View = 'books' | 'cart';
