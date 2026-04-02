import { useEffect, useState, type ChangeEvent } from 'react';
import type { Book, BooksResponse, ShoppingState } from '../types';

type BookListProps = {
  cartItemCount: number;
  cartSubtotal: number;
  initialShoppingState: ShoppingState;
  onAddToCart: (book: Book, shoppingState: ShoppingState) => void;
  onShoppingStateChange: (shoppingState: ShoppingState) => void;
  onViewCart: () => void;
};

function BookList({
  cartItemCount,
  cartSubtotal,
  initialShoppingState,
  onAddToCart,
  onShoppingStateChange,
  onViewCart,
}: BookListProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [pageNumber, setPageNumber] = useState(initialShoppingState.pageNumber);
  const [pageSize, setPageSize] = useState(initialShoppingState.pageSize);
  const [totalCount, setTotalCount] = useState(0);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(initialShoppingState.sortOrder);
  const [category, setCategory] = useState(initialShoppingState.category);
  const [hasLoadedBooks, setHasLoadedBooks] = useState(false);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  useEffect(() => {
    const loadBooks = async () => {
      const response = await fetch(
        `https://bookstore-api-bfpead-a9a2aac9gjdfbcat.canadacentral-01.azurewebsites.net/api/books?pageNumber=${pageNumber}&pageSize=${pageSize}&sortOrder=${sortOrder}&category=${encodeURIComponent(category)}`
      );

      const data: BooksResponse = await response.json();
      setBooks(data.books);
      setTotalCount(data.totalCount);
      setHasLoadedBooks(true);
    };

    loadBooks();
  }, [pageNumber, pageSize, sortOrder, category]);

  useEffect(() => {
    const loadCategories = async () => {
      const response = await fetch('https://bookstore-api-bfpead-a9a2aac9gjdfbcat.canadacentral-01.azurewebsites.net/api/books/categories');
      const data: string[] = await response.json();
      setCategories(['All', ...data]);
    };

    loadCategories();
  }, []);

  useEffect(() => {
    if (!hasLoadedBooks) {
      return;
    }

    const adjustedPageNumber = Math.min(pageNumber, totalPages);

    if (adjustedPageNumber !== pageNumber) {
      setPageNumber(adjustedPageNumber);
      return;
    }

    onShoppingStateChange({ pageNumber, pageSize, sortOrder, category });
  }, [pageNumber, pageSize, sortOrder, category, totalPages, onShoppingStateChange]);

  const handlePageSizeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setPageSize(Number(event.target.value));
    setPageNumber(1);
  };

  const handleSortChange = () => {
    setSortOrder((current) => (current === 'asc' ? 'desc' : 'asc'));
    setPageNumber(1);
  };

  const handleCategoryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setCategory(event.target.value);
    setPageNumber(1);
  };

  return (
    <div className="container py-4">
      <div className="row g-4 align-items-lg-center mb-4">
        <div className="col-lg-8">
          <h1 className="mb-1">Online Bookstore</h1>
          <p className="text-muted mb-0">Browse by category, then add books to your cart.</p>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm border-0 cart-summary-card">
            <div className="card-body py-3">
              <div className="d-flex justify-content-between gap-4 mb-2">
                <span className="text-muted">Items in cart</span>
                <span className="fw-bold">{cartItemCount}</span>
              </div>
              <div className="d-flex justify-content-between gap-4 mb-3">
                <span className="text-muted">Current total</span>
                <span className="fw-bold">${cartSubtotal.toFixed(2)}</span>
              </div>
              <button className="btn btn-primary w-100" onClick={onViewCart}>
                View Cart
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-3 d-none d-lg-block">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <h2 className="h5 mb-3">Shop by Category</h2>
              <div className="list-group">
                {categories.map((categoryOption) => (
                  <button
                    key={categoryOption}
                    type="button"
                    className={`list-group-item list-group-item-action ${
                      category === categoryOption ? 'active' : ''
                    }`}
                    onClick={() => {
                      setCategory(categoryOption);
                      setPageNumber(1);
                    }}
                  >
                    {categoryOption}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-9">
          <div className="row g-3 align-items-end mb-4">
            <div className="col-md-4 col-lg-3">
              <label htmlFor="pageSize" className="form-label me-2 mb-0">
                Results per page
              </label>
              <select
                id="pageSize"
                className="form-select"
                value={pageSize}
                onChange={handlePageSizeChange}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
              </select>
            </div>

            <div className="col-md-4 col-lg-3 d-lg-none">
              <label htmlFor="category" className="form-label me-2 mb-0">
                Category
              </label>
              <select
                id="category"
                className="form-select"
                value={category}
                onChange={handleCategoryChange}
              >
                {categories.map((categoryOption) => (
                  <option key={categoryOption} value={categoryOption}>
                    {categoryOption}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4 col-lg-3">
              <button className="btn btn-outline-primary w-100" onClick={handleSortChange}>
                Sort by Title: {sortOrder === 'asc' ? 'A-Z' : 'Z-A'}
              </button>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-striped table-bordered align-middle">
              <thead className="table-dark">
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Publisher</th>
                  <th>ISBN</th>
                  <th>Classification</th>
                  <th>Category</th>
                  <th>Number of Pages</th>
                  <th>Price</th>
                  <th>Add to Cart</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.bookID}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.publisher}</td>
                    <td>{book.isbn}</td>
                    <td>{book.classification}</td>
                    <td>{book.category}</td>
                    <td>{book.pageCount}</td>
                    <td>${book.price.toFixed(2)}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() =>
                          onAddToCart(book, { pageNumber, pageSize, sortOrder, category })
                        }
                      >
                        Add to Cart
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-center align-items-center gap-2 flex-wrap mt-4">
            <button
              className="btn btn-outline-secondary"
              disabled={pageNumber === 1}
              onClick={() => setPageNumber((current) => current - 1)}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                className={`btn ${page === pageNumber ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => setPageNumber(page)}
              >
                {page}
              </button>
            ))}

            <button
              className="btn btn-outline-secondary"
              disabled={pageNumber === totalPages}
              onClick={() => setPageNumber((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookList;
