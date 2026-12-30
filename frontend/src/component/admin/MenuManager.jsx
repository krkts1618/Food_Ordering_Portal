import { useEffect, useState } from "react";
import {
  createItem,
  updateItem,
  deleteItem,
  getRestaurant,
} from "../../services/api";

const getRestaurantId = (restaurantId) =>
  typeof restaurantId === "object" && restaurantId !== null
    ? restaurantId._id
    : (restaurantId ?? "");

const MenuManager = ({ menuItems, setMenuItems }) => {
  const initialFormState = {
    name: "",
    price: "",
    category: "",
    description: "",
    imageUrl: "",
    restaurantId: "",
    available: true,
  };

  const [restaurants, setRestaurants] = useState([]);
  const [formData, setFormData] = useState(initialFormState);
  const [editingId, setEditingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadRestaurants = async () => {
      try {
        const data = await getRestaurant();
        if (!ignore) {
          setRestaurants(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load restaurants.");
        }
      }
    };

    loadRestaurants();
    return () => {
      ignore = true;
    };
  }, []);

  const restaurantNameById = new Map(
    restaurants.map((restaurant) => [restaurant._id, restaurant.name]),
  );

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEditClick = (item) => {
    setError("");
    setFormData({
      name: item.name,
      price: item.price,
      category: item.category,
      description: item.description,
      imageUrl: item.imageUrl,
      restaurantId: getRestaurantId(item.restaurantId),
      available: item.available ?? true,
    });
    setEditingId(item._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this menu item?")) return;
    setError("");
    try {
      await deleteItem(id);
      setMenuItems((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.message || "Failed to delete item.");
    }
  };

  const handleToggleAvailable = async (item) => {
    setError("");
    setTogglingId(item._id);
    try {
      const updated = await updateItem(item._id, {
        available: !item.available,
      });
      setMenuItems((prev) =>
        prev.map((m) => (m._id === item._id ? updated : m)),
      );
    } catch (err) {
      setError(err.message || "Failed to update availability.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.restaurantId) {
      setError("Please select a restaurant.");
      return;
    }

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
      };

      if (editingId) {
        const updated = await updateItem(editingId, payload);
        setMenuItems((prev) =>
          prev.map((item) => (item._id === editingId ? updated : item)),
        );
      } else {
        const created = await createItem(payload);
        setMenuItems((prev) => [...prev, created]);
      }

      setFormData(initialFormState);
      setEditingId(null);
    } catch (err) {
      setError(err.message || "Failed to save menu item.");
    }
  };

  return (
    <div className="flex flex-col gap-10">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="panel p-6 border border-white/10 rounded-xl bg-midnight-card">
        <h2 className="text-xl font-bold text-white mb-4">
          {editingId ? "Edit Menu Item" : "Add New Item"}
        </h2>
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <select
            className="input"
            name="restaurantId"
            value={formData.restaurantId}
            onChange={handleInputChange}
            required
          >
            <option value="">Select Restaurant</option>
            {restaurants.map((restaurant) => (
              <option key={restaurant._id} value={restaurant._id}>
                {restaurant.name}
              </option>
            ))}
          </select>
          <input
            className="input"
            name="name"
            placeholder="Food Name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
          <input
            className="input"
            name="price"
            type="number"
            step="0.01"
            min="0"
            placeholder="Price"
            value={formData.price}
            onChange={handleInputChange}
            required
          />
          <input
            className="input"
            name="category"
            placeholder="Category (e.g. Main Course)"
            value={formData.category}
            onChange={handleInputChange}
            required
          />
          <input
            className="input md:col-span-2"
            name="imageUrl"
            placeholder="Image URL"
            value={formData.imageUrl}
            onChange={handleInputChange}
            required
          />
          <textarea
            className="input md:col-span-2"
            name="description"
            placeholder="Description"
            rows="2"
            value={formData.description}
            onChange={handleInputChange}
            required
          />

          <label className="md:col-span-2 flex items-center gap-2 text-sm text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              name="available"
              checked={formData.available}
              onChange={handleInputChange}
              className="accent-orange-500 h-4 w-4"
            />
            Available for ordering
          </label>

          <div className="md:col-span-2 flex gap-3 mt-2">
            <button type="submit" className="btn btn-primary">
              {editingId ? "Update Item" : "Add Item"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setFormData(initialFormState);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="food-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item) => {
          const restId = getRestaurantId(item.restaurantId);
          const restaurantName =
            (typeof item.restaurantId === "object" && item.restaurantId?.name) ||
            restaurantNameById.get(restId) ||
            "Unknown Restaurant";

          return (
            <div
              key={item._id}
              className="food-card flex flex-col p-4 border border-white/10 rounded-xl bg-[#171717]"
            >
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-40 w-full object-cover rounded-lg mb-3"
              />
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="font-bold text-white">{item.name}</h3>
                <span
                  className={`badge shrink-0 ${
                    item.available
                      ? "bg-green-500/15 text-green-400"
                      : "bg-red-500/15 text-red-400"
                  }`}
                >
                  {item.available ? "Available" : "Unavailable"}
                </span>
              </div>
              <p className="text-xs text-neutral-400 mb-2">
                {restaurantName} • {item.category}
              </p>
              <p className="text-brand font-bold mb-4">${item.price}</p>

              <div className="flex flex-col gap-2 mt-auto">
                <button
                  type="button"
                  disabled={togglingId === item._id}
                  className="btn btn-secondary w-full py-2 text-sm"
                  onClick={() => handleToggleAvailable(item)}
                >
                  {togglingId === item._id
                    ? "Updating..."
                    : item.available
                      ? "Mark Unavailable"
                      : "Mark Available"}
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary flex-1 py-2 text-sm"
                    onClick={() => handleEditClick(item)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger flex-1 py-2 text-sm bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white"
                    onClick={() => handleDelete(item._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MenuManager;
