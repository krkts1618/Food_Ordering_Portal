const Food = require("../models/Food");
const getAllFoods = async (req, res) => {
  const foods = await Food.find();
  return res.status(200).json(foods);
};

const getFoodById = async (req, res) => {
  const { id } = req.params;
  const food = await Food.findById(id);
  return res.status(200).json(food);
};
const createFood = async (req, res) => {
  const {
    restaurantId,
    name,
    price,
    category,
    description,
    available,
    imageUrl,
  } = req.body;
  const food = new Food({
    restaurantId,
    name,
    price,
    category,
    description,
    available,
    imageUrl,
  });
  await food.save();
  return res.status(201).json(food);
};

const updateFood = async (req, res) => {
  const { id } = req.params;
  const {
    restaurantId,
    name,
    price,
    category,
    description,
    available,
    imageUrl,
  } = req.body;
  const food = await Food.findByIdAndUpdate(
    id,
    { restaurantId, name, price, category, description, available, imageUrl },
    { new: true },
  );
  return res.status(200).json(food);
};
const deleteFood = async (req, res) => {
  const { id } = req.params;
  await Food.findByIdAndDelete(id);
  return res.status(200).json({ message: "Food deleted successfully" });
};

module.exports = {
  getAllFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
};
