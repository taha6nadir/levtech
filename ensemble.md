4. Shared technical agreement
4.1 Redux state structure
We will use Redux Toolkit for global application state.

The Redux store will contain these slices:
Slice	Responsibility	Owner
authSlice	Current user, login, logout, authentication status	Developer 2
productsSlice	Products, product CRUD, search and filters	Developer 1
categoriesSlice	Categories and category CRUD	Developer 3
cartSlice	Cart items, quantities and total price	Developer 3
ordersSlice	Orders, checkout and order status	Developer 3
usersSlice	Customer accounts and user management	Developer 2

Agreed Redux structure:
src/
└── app/
    └── store.js

src/
└── features/
    ├── auth/
    │   └── authSlice.js
    ├── products/
    │   └── productsSlice.js
    ├── categories/
    │   └── categoriesSlice.js
    ├── cart/
    │   └── cartSlice.js
    ├── orders/
    │   └── ordersSlice.js
    └── users/
        └── usersSlice.js


All slices will be registered in store.js. Components should access global state using useSelector and update it using useDispatch.
4.2 Data structures
All developers must use the same property names and data types.
User
{
  id: "user_001",
  firstName: "John",
  lastName: "Smith",
  username: "johnsmith",
  email: "john@example.com",
  password: "12345678",
  role: "customer",
  phone: "0600000000",
  isActive: true,
  createdAt: "2026-12-06"
}


Allowed roles: customer, admin.
Product
{
  id: "product_001",
  name: "Logitech G502 HERO",
  brand: "Logitech",
  description: "Gaming mouse",
  price: 499,
  image: "image-url",
  categoryId: "category_001",
  stock: 20,
  specifications: {
    connection: "Wired",
    dpi: "25600"
  },
  isActive: true,
  createdAt: "2026-12-06"
}


Category
{
  id: "category_001",
  name: "Gaming Mice",
  description: "Gaming mice and accessories",
  image: "image-url",
  createdAt: "2026-12-06"
}


Cart
{
  id: "cart_001",
  userId: "user_001",
  items: [
    {
      productId: "product_001",
      quantity: 2
    }
  ]
}


Order
{
  id: "order_001",
  userId: "user_001",
  items: [
    {
      productId: "product_001",
      productName: "Logitech G502 HERO",
      image: "image-url",
      unitPrice: 499,
      quantity: 2
    }
  ],
  totalAmount: 998,
  status: "Pending",
  shippingAddress: {
    fullName: "John Smith",
    phone: "0600000000",
    city: "Tetouan",
    address: "Example Street"
  },
  createdAt: "2026-12-06"
}


Important shared rules:
- All IDs must be unique strings.
- Prices and quantities must be numbers.
- categoryId in a product must reference an existing category.
- userId in an order must reference its customer.
- Order items store a snapshot of the product name and price at purchase time.
- Passwords are only simulated for this frontend-only school project; never display them in the admin interface.
4.3 Route names
We will use React Router with the following agreed routes.
Route	Page	Access
/	Home	Public
/products	Product catalog	Public
/products/:id	Product details	Public
/cart	Shopping cart	Public
/checkout	Checkout	Customer
/my-orders	My orders	Customer
/my-orders/:id	Order details	Customer
/about	About	Public
/login	Login	Public
/register	Register	Public
/forgot-password	Forgot password	Public
/profile	Customer profile	Customer
/admin	Admin dashboard	Admin
/admin/products	Manage products	Admin
/admin/categories	Manage categories	Admin
/admin/orders	Manage orders	Admin
/admin/users	Manage users	Admin
*	Not found	Public

All routes must be defined centrally, rather than independently creating different route names in each feature.
4.4 Shared component props
When one developer creates a reusable component, the other developers must follow its agreed interface.

For example:

ProductCard
<ProductCard
  product={product}
  onAddToCart={handleAddToCart}
/>


Button
<Button
  label="Add Product"
  onClick={handleAdd}
  variant="primary"
/>


Navbar
<Navbar
  user={currentUser}
  cartCount={cartCount}
/>


ConfirmModal
<ConfirmModal
  title="Delete Product"
  message="Are you sure?"
  onConfirm={handleDelete}
  onCancel={handleCancel}
/>


The developer creating a shared component must communicate its props to the other two before they use it.
4.5 How features communicate
This is particularly important because the three developers' features depend on each other.
Main application dependencies
Developer 2 – Authentication

Current user, ID and role


Developer 1 – Products

Product information, prices and stock


Developer 3 – Cart and Orders

Uses product IDs, prices and authenticated user ID


Here are the actual interactions:
Interaction	How it works
Login → Navbar	Navbar reads the current user from authSlice.
Products → Cart	Cart receives a product ID and quantity.
Cart → Products	Cart reads product prices and stock from productsSlice.
Checkout → Authentication	Checkout reads the current user's ID and information.
Checkout → Orders	Checkout creates an order in ordersSlice.
Orders → Admin	Admin can view orders and update their status.
Products → Categories	Products use categoryId to identify their category.
Admin → Users	Admin reads and manages accounts through usersSlice.

4.6 Final agreements before coding
These are the decisions all three developers should confirm: