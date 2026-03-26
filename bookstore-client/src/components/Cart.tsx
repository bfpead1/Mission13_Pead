import type { CartItem } from '../types';

type CartProps = {
  cart: CartItem[];
  onContinueShopping: () => void;
  onUpdateQuantity: (bookID: number, quantity: number) => void;
};

function Cart({ cart, onContinueShopping, onUpdateQuantity }: CartProps) {
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const total = subtotal;

  return (
    <div className="container py-4">
      <div className="row align-items-md-center gy-3 mb-4">
        <div className="col-md-8">
          <h1 className="mb-1">Your Cart</h1>
          <p className="text-muted mb-0">Review your selections and adjust quantities as needed.</p>
        </div>
        <div className="col-md-4 text-md-end">
          <button className="btn btn-outline-primary" onClick={onContinueShopping}>
            Continue Shopping
          </button>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="row">
          <div className="col-lg-8 mx-auto">
            <div className="card shadow-sm border-0">
              <div className="card-body py-4 text-center">
                <h2 className="h4 mb-3">Your cart is empty</h2>
                <p className="text-muted mb-3">
                  Add a few books, and they will stay in your cart while this session is open.
                </p>
                <button className="btn btn-primary" onClick={onContinueShopping}>
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="table-responsive">
              <table className="table table-striped table-bordered align-middle">
                <thead className="table-dark">
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.bookID}>
                      <td>{item.title}</td>
                      <td>{item.category}</td>
                      <td>${item.price.toFixed(2)}</td>
                      <td style={{ maxWidth: '130px' }}>
                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          value={item.quantity}
                          onChange={(event) =>
                            onUpdateQuantity(item.bookID, Number(event.target.value))
                          }
                        />
                      </td>
                      <td>${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card shadow-sm border-0 cart-total-card">
              <div className="card-body">
                <h2 className="h5 mb-3">Order Summary</h2>
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="d-flex justify-content-between fw-bold">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
