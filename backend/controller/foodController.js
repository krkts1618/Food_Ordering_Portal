const Food = require("../models/Food");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getAllFoods = async (req, res, next) => {
  try {
    const { restaurantId, category, search } = req.query;
    const filter = {};

    if (restaurantId) {
      filter.restaurantId = restaurantId;
    }

    if (category && category !== "All") {
      filter.category = {
        $regex: `^${escapeRegex(category.trim())}$`,
        $options: "i",
      };
    }

    if (search && search.trim()) {
      const pattern = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: pattern, $options: "i" } },
        { description: { $regex: pattern, $options: "i" } },
      ];
    }

    const foods = await Food.find(filter);
    return res.status(200).json(foods);
  } catch (err) {
    next(err);
  }
};

const getFoodById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const food = await Food.findById(id);
    if (!food) {
      return res.status(404).json({ message: "Food item not found" });
    }
    return res.status(200).json(food);
  } catch (err) {
    next(err);
  }
};

const createFood = async (req, res, next) => {
  try {
    const {
      restaurantId,
      name,
      price,
      category,
      description,
      available = true,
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
  } catch (err) {
    next(err);
  }
};

const updateFood = async (req, res, next) => {
  try {
    const { id } = req.params;
    const allowedFields = [
      "restaurantId",
      "name",
      "price",
      "category",
      "description",
      "available",
      "imageUrl",
    ];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const food = await Food.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!food) {
      return res.status(404).json({ message: "Food item not found" });
    }
    return res.status(200).json(food);
  } catch (err) {
    next(err);
  }
};

const deleteFood = async (req, res, next) => {
  try {
    const { id } = req.params;
    const food = await Food.findByIdAndDelete(id);
    if (!food) {
      return res.status(404).json({ message: "Food item not found" });
    }
    return res.status(200).json({ message: "Food deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
};
