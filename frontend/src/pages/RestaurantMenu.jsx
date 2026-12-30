import { useParams } from "react-router-dom";
import { getRestaurantById, getFoods } from "../services/api.js";
import { useEffect, useState } from "react";
import FoodCard from "../component/customer/FoodCard.jsx";
import CategoryFilter from "../component/customer/CategoryFilter.jsx";
import SearchBar from "../component/customer/SearchBar.jsx";

const RestaurantMenu = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [menuLoading, setMenuLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchRestaurant() {
      try {
        setLoading(true);
        setError("");
        const res = await getRestaurantById(id);
        if (!ignore) {
          setRestaurant(res);
        }
      } catch (e) {
        if (!ignore) {
          setError(e.message || "Something went wrong.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchRestaurant();
    return () => {
      ignore = true;
    };
  }, [id]);

  useEffect(() => {
    let ignore = false;

    const timer = setTimeout(async () => {
      try {
        setMenuLoading(true);
        setError("");
        const foodItems = await getFoods({
          restaurantId: id,
          category,
          search,
        });
        if (!ignore) {
          setMenuItems(foodItems);
        }
      } catch (e) {
        if (!ignore) {
          setError(e.message || "Failed to load menu items.");
        }
      } finally {
        if (!ignore) {
          setMenuLoading(false);
        }
      }
    }, 200);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [id, category, search]);

  return (
    <div className="page-container py-8 flex flex-col gap-10">
      {loading && (
        <div className="food-grid">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
            <div key={item} className="food-card h-[280px] flex flex-col">
              <div className="skeleton h-40 w-full" />
              <div className="p-4 flex flex-col gap-3 mt-2">
                <div className="skeleton h-5 w-3/4" />
                <div className="skeleton h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="empty-state text-red-400 border-red-500/30">
          {error}
        </div>
      )}

      {!loading && !error && restaurant && (
        <>
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-midnight-card flex flex-col md:flex-row">
            <img
              src={restaurant.imageUrl}
              alt={restaurant.name}
              className="h-56 w-full object-cover md:w-1/3 md:h-auto"
            />
            <div className="flex flex-col justify-center p-6 md:p-8 gap-4 flex-grow">
              <h1 className="section-title text-3xl md:text-4xl">
                {restaurant.name}
              </h1>
              <div className="flex flex-wrap gap-2">
                <span className="badge-brand">{restaurant.category}</span>
                <span className="badge-brand">⭐ {restaurant.rating}</span>
              </div>
              <p className="section-subtitle max-w-2xl">
                {restaurant.description}
              </p>
            </div>
          </section>

          <section className="flex flex-col gap-5">
            <h2 className="section-title">Menu</h2>
            <div className="w-full max-w-md">
              <SearchBar
                value={search}
                onChange={(e) => setSearch(e.target ? e.target.value : e)}
              />
            </div>
            <CategoryFilter
              activeCategory={category}
              onCategoryClick={setCategory}
            />
          </section>

          <section>
            {menuLoading ? (
              <div className="food-grid">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="food-card h-[280px] flex flex-col">
                    <div className="skeleton h-40 w-full" />
                    <div className="p-4 flex flex-col gap-3 mt-2">
                      <div className="skeleton h-5 w-3/4" />
                      <div className="skeleton h-4 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : menuItems.length > 0 ? (
              <div className="food-grid">
                {menuItems.map((item) => (
                  <FoodCard key={item._id} food={item} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="text-4xl" aria-hidden="true">
                  🍽️
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">
                  No menu items found
                </h3>
                <p className="mt-2 text-sm text-neutral-400">
                  Try adjusting your search or category filters.
                </p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default RestaurantMenu;
