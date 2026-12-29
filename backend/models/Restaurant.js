const mongoose = require("mongoose");

const RestaurantSchema = new mongoose.Schema(
  {
   
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },

    imageUrl: { type: String, required: true },
  },
  { timestamps: true },
);

const Restaurant = mongoose.model("Restaurant", RestaurantSchema);
module.exports = Restaurant;
