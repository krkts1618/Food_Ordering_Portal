const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, options);
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new Error(
      data?.message || `Request failed with status ${response.status}`,
    );
  }

  return data;
};

const getRestaurant = () => request("/restaurants");

const getRestaurantById = (id) => request(`/restaurants/${id}`);

const getFoods = (params = {}) => {
  const searchParams = new URLSearchParams();

  if (params.restaurantId) {
    searchParams.set("restaurantId", params.restaurantId);
  }
  if (params.category && params.category !== "All") {
    searchParams.set("category", params.category);
  }
  if (params.search && params.search.trim()) {
    searchParams.set("search", params.search.trim());
  }

  const query = searchParams.toString();
  return request(query ? `/foods?${query}` : "/foods");
};

const getFoodsById = (id) => request(`/foods/${id}`);

const createItem = (food) =>
  request("/foods", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(food),
  });

const updateItem = (id, food) =>
  request(`/foods/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(food),
  });

const deleteItem = (id) =>
  request(`/foods/${id}`, {
    method: "DELETE",
  });

const getOrder = () => request("/orders");

const createOrder = (order) =>
  request("/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });

const updateOrderStatus = (orderId, status) =>
  request(`/orders/${orderId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

const cancelOrder = (orderId) =>
  request(`/orders/${orderId}/cancel`, {
    method: "PATCH",
  });

const updateOrder = (id, order) =>
  request(`/orders/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });

export {
  getRestaurant,
  getRestaurantById,
  getFoods,
  getFoodsById,
  getOrder,
  createItem,
  createOrder,
  deleteItem,
  updateItem,
  updateOrder,
  updateOrderStatus,
  cancelOrder,
};
