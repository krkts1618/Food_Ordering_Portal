import { createContext, useState, useContext, useEffect } from "react";

const CartContext = createContext();
const CART_STORAGE_KEY = "food_hub_cart";

const getRestaurantId = (item) =>
  String(
    typeof item?.restaurantId === "object" && item?.restaurantId !== null
      ? item.restaurantId._id
      : (item?.restaurantId ?? ""),
  );

const loadInitialCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [cartItems]);

  const addToCart = (food) => {
    if (cartItems.length > 0) {
      const existingRestaurantId = getRestaurantId(cartItems[0]);
      const newRestaurantId = getRestaurantId(food);

      if (
        existingRestaurantId &&
        newRestaurantId &&
        existingRestaurantId !== newRestaurantId
      ) {
        const shouldReplace = window.confirm(
          "Your cart contains items from another restaurant. Clear your current cart to add items from this restaurant?",
        );
        if (!shouldReplace) return;

        setCartItems([{ ...food, quantity: 1 }]);
        return;
      }
    }

    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item._id === food._id);

      if (existingItem) {
        return prevItems.map((item) =>
          item._id === food._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...prevItems, { ...food, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prevItems) => prevItems.filter((item) => item._id !== id));
  };

  const updateQuantity = (id, action) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item._id === id
          ? { ...item, quantity: Math.max(1, item.quantity + action) }
          : item,
      ),
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
};
