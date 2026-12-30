const Restaurant = require("../models/Restaurant");

const getAllRestaurants = async (req, res) => {
  const restaurants = await Restaurant.find();
  return res.status(200).json(restaurants);
};
const getRestaurantById = async (req, res) => {
  const { id } = req.params;
  const restaurant = await Restaurant.findById(id);
  return res.status(200).json(restaurant);
};

const createRestaurant = async (req, res) => {
  const { name, rating, category, description, imageUrl } = req.body;
  const restaurant = new Restaurant({
    name,
    rating,
    category,
    description,
    imageUrl,
  });
  await restaurant.save();
  return res.status(201).json(restaurant);
};

const createRestaurants = async (req, res) => {
  const restaurantsData = req.body;
  const restaurants = await Restaurant.insertMany(restaurantsData);
  return res.status(201).json(restaurants);
};

const updateRestaurant = async (req, res) => {
  const { id } = req.params;
  const { name, rating, category, description, imageUrl } = req.body;
  const restaurant = await Restaurant.findByIdAndUpdate(
    id,
    { name, rating, category, description, imageUrl },
    { new: true },
  );
  return res.status(200).json(restaurant);
};

const deleteRestaurant = async (req, res) => {
  const { id } = req.params;
  await Restaurant.findByIdAndDelete(id);
  return res.status(200).json({ message: "Restaurant deleted successfully" });
};

module.exports = {
  getAllRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  createRestaurants,
};
