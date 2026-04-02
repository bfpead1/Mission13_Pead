import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import BookList from './components/BookList';
import Cart from './components/Cart';
import AdminBooks from './components/AdminBooks';
import type { Book, CartItem, ShoppingState } from './types';

const CART_STORAGE_KEY = 'bookstore-cart';
const SHOPPING_STATE_STORAGE_KEY = 'bookstore-shopping-state';
const VIEW_STORAGE_KEY = 'bookstore-view';

const defaultShoppingState: ShoppingState = {
  pageNumber: 1,
  pageSize: 5,
  sortOrder: 'asc',
  category: 'All',
};

function Store() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    const savedCart = sessionStorage.getItem(CART_STORAGE_KEY);
    return savedCart ? (JSON.parse(savedCart) as CartItem[]) : [];
  });
  const [shoppingState, setShoppingState] = useState<ShoppingState>(() => {
    const savedState = sessionStorage.getItem(SHOPPING_STATE_STORAGE_KEY);
    return savedState ? (JSON.parse(savedState) as ShoppingState) : defaultShoppingState;
  });
  const [view, setView] = useState<'books' | 'cart'>(() => {
    const savedView = sessionStorage.getItem(VIEW_STORAGE_KEY);
    return savedView === 'cart' ? 'cart' : 'books';
  });

  useEffect(() => {
    sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    sessionStorage.setItem(SHOPPING_STATE_STORAGE_KEY, JSON.stringify(shoppingState));
  }, [shoppingState]);

  useEffect(() => {
    sessionStorage.setItem(VIEW_STORAGE_KEY, view);
  }, [view]);

  const addToCart = (book: Book, currentShoppingState: ShoppingState) => {
    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item.bookID === book.bookID);

      if (existingItem) {
        return currentCart.map((item) =>
          item.bookID === book.bookID ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [...currentCart, { ...book, quantity: 1 }];
    });

    setShoppingState(currentShoppingState);
    setView('cart');
  };

  const updateQuantity = (bookID: number, quantity: number) => {
    if (quantity <= 0) {
      setCart((currentCart) => currentCart.filter((item) => item.bookID !== bookID));
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) => (item.bookID === bookID ? { ...item, quantity } : item))
    );
  };

  const continueShopping = () => {
    setView('books');
  };

  const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  if (view === 'cart') {
    return (
      <Cart
        cart={cart}
        onContinueShopping={continueShopping}
        onUpdateQuantity={updateQuantity}
      />
    );
  }

  return (
    <BookList
      cartItemCount={cartItemCount}
      cartSubtotal={cartSubtotal}
      initialShoppingState={shoppingState}
      onAddToCart={addToCart}
      onViewCart={() => setView('cart')}
      onShoppingStateChange={setShoppingState}
    />
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Store />} />
      <Route path="/adminbooks" element={<AdminBooks />} />
    </Routes>
  );
}

export default App;
