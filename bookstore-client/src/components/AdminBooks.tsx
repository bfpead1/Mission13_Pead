import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import type { Book, BooksResponse } from '../types';

const API_URL = 'https://bookstore-api-bfpead-a9a2aac9gjdfbcat.canadacentral-01.azurewebsites.net';

type BookFormData = {
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  classification: string;
  category: string;
  pageCount: number;
  price: number;
};

const emptyForm: BookFormData = {
  title: '',
  author: '',
  publisher: '',
  isbn: '',
  classification: '',
  category: '',
  pageCount: 0,
  price: 0,
};

function AdminBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;
  const [formData, setFormData] = useState<BookFormData>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  // Fetch paginated books from the API
  const loadBooks = async () => {
    const response = await fetch(
      `${API_URL}/api/books?pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
    const data: BooksResponse = await response.json();
    setBooks(data.books);
    setTotalCount(data.totalCount);
  };

  // Reload books when the page number changes
  useEffect(() => {
    loadBooks();
  }, [pageNumber]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'pageCount' || name === 'price' ? Number(value) : value,
    }));
  };

  // Submit form to add or update a book
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (editingId !== null) {
      await fetch(`${API_URL}/api/books/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookID: editingId, ...formData }),
      });
    } else {
      await fetch(`${API_URL}/api/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    }
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
    loadBooks();
  };

  // Populate form with selected book's data for editing
  const handleEdit = (book: Book) => {
    setFormData({
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      isbn: book.isbn,
      classification: book.classification,
      category: book.category,
      pageCount: book.pageCount,
      price: book.price,
    });
    setEditingId(book.bookID);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Confirm and delete a book by ID
  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    await fetch(`${API_URL}/api/books/${id}`, { method: 'DELETE' });
    loadBooks();
  };

  const handleAddNew = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const handleCancel = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const fields: { name: keyof BookFormData; label: string; type: string }[] = [
    { name: 'title', label: 'Title', type: 'text' },
    { name: 'author', label: 'Author', type: 'text' },
    { name: 'publisher', label: 'Publisher', type: 'text' },
    { name: 'isbn', label: 'ISBN', type: 'text' },
    { name: 'classification', label: 'Classification', type: 'text' },
    { name: 'category', label: 'Category', type: 'text' },
    { name: 'pageCount', label: 'Page Count', type: 'number' },
    { name: 'price', label: 'Price', type: 'number' },
  ];

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Admin — Manage Books</h1>
        <button className="btn btn-primary" onClick={handleAddNew}>
          Add Book
        </button>
      </div>

      {showForm && (
        <div className="card mb-4 shadow-sm">
          <div className="card-body">
            <h2 className="h5 mb-3">{editingId !== null ? 'Edit Book' : 'Add New Book'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                {fields.map(({ name, label, type }) => (
                  <div className="col-md-6 col-lg-3" key={name}>
                    <label htmlFor={name} className="form-label">
                      {label}
                    </label>
                    <input
                      id={name}
                      name={name}
                      type={type}
                      className="form-control"
                      value={formData[name]}
                      onChange={handleChange}
                      required
                      step={name === 'price' ? '0.01' : undefined}
                      min={name === 'pageCount' || name === 'price' ? '0' : undefined}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <button type="submit" className="btn btn-success me-2">
                  {editingId !== null ? 'Update Book' : 'Add Book'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
              <th>Pages</th>
              <th>Price</th>
              <th>Actions</th>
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
                    className="btn btn-sm btn-warning me-2"
                    onClick={() => handleEdit(book)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(book.bookID)}
                  >
                    Delete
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
          onClick={() => setPageNumber((n) => n - 1)}
        >
          Previous
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
          onClick={() => setPageNumber((n) => n + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default AdminBooks;
