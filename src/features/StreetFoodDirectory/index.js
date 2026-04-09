import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import "./styles.css";

const REGION_OPTIONS = ["All", "North", "West", "East", "South", "Central", "Northeast", "Pan-India"];

const FALLBACK_FOODS = [
  {
    id: 1,
    name: "Vada Pav",
    city: "Mumbai",
    region: "West",
    description: "Mumbai's iconic spicy potato burger served with chutneys and fried chillies.",
    image:
      "https://images.unsplash.com/photo-1603893662172-99ed0cea2f5f?auto=format&fit=crop&w=900&q=80",
    ingredients: ["Potato patty", "Pav", "Garlic chutney", "Green chilli", "Besan batter"],
    bestPlaces: ["Aaram Vada Pav, CST", "Anand Stall, Vile Parle", "Local railway stalls"],
    funFacts: ["Often called the Indian burger.", "A monsoon favourite across Mumbai."],
    featured: true,
    seasonal: false,
  },
  {
    id: 2,
    name: "Pani Puri",
    city: "Varanasi",
    region: "North",
    description: "Crispy puris filled with tangy, spicy water, potatoes and chickpeas.",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
    ingredients: ["Puri", "Spiced water", "Boiled potato", "Chickpeas", "Tamarind chutney"],
    bestPlaces: ["Street vendors in old city lanes", "Famous chaat corners", "Night markets"],
    funFacts: ["Known by different names across India.", "Best eaten in one bite."],
    featured: true,
    seasonal: true,
  },
  {
    id: 3,
    name: "Kathi Roll",
    city: "Kolkata",
    region: "East",
    description: "Paratha wrapped around spiced fillings for a quick, flavorful meal on the go.",
    image:
      "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=80",
    ingredients: ["Paratha", "Egg or paneer", "Onions", "Spices", "Chutney"],
    bestPlaces: ["New Market area", "Park Street food stalls", "College Street shops"],
    funFacts: ["Born from a quick-service idea in Kolkata.", "Now popular across India."],
    featured: false,
    seasonal: false,
  },
  {
    id: 4,
    name: "Chole Bhature",
    city: "Delhi",
    region: "North",
    description: "Fluffy bhature served with rich, spicy chickpea curry and onions.",
    image:
      "https://images.unsplash.com/photo-1626509653294-1c1b4a2f8cfd?auto=format&fit=crop&w=900&q=80",
    ingredients: ["Chole", "Bhature", "Pickle", "Onions", "Green chutney"],
    bestPlaces: ["Sita Ram Diwan Chand", "Old Delhi food lanes", "Punjabi dhabas"],
    funFacts: ["A hearty breakfast or lunch classic.", "Loved for its rich, comforting taste."],
    featured: false,
    seasonal: false,
  },
  {
    id: 5,
    name: "Momos",
    city: "Darjeeling",
    region: "Northeast",
    description: "Soft dumplings filled with vegetables or meat, served with fiery chutney.",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80",
    ingredients: ["Dough wrapper", "Veg or meat filling", "Garlic chutney", "Steam or fry"],
    bestPlaces: ["Hill-side tea stalls", "College canteens", "Local momo corners"],
    funFacts: ["Originally from Tibet and Nepal, now loved everywhere.", "Steamed and fried versions are both popular."],
    featured: false,
    seasonal: true,
  },
  {
    id: 6,
    name: "Dabeli",
    city: "Kutch",
    region: "West",
    description: "Sweet, spicy, crunchy potato filling tucked inside a buttered bun.",
    image:
      "https://images.unsplash.com/photo-1624726175512-6b8d4b0f5d92?auto=format&fit=crop&w=900&q=80",
    ingredients: ["Pav", "Mashed potato", "Dabeli masala", "Peanuts", "Pomegranate"],
    bestPlaces: ["Kutch street stalls", "Ahmedabad snack counters", "Railway station vendors"],
    funFacts: ["Balanced with sweet, spicy and crunchy textures.", "A signature Gujarati snack."],
    featured: false,
    seasonal: false,
  },
];

function normalizeFood(item, index) {
  return {
    id: item.id ?? item._id ?? index,
    name: item.name ?? item.title ?? item.dishName ?? "Unknown Dish",
    city: item.city ?? item.originCity ?? item.place ?? "Unknown City",
    region: item.region ?? item.zone ?? "Pan-India",
    description:
      item.description ??
      item.oneLiner ??
      item.subtitle ??
      "A beloved street food with a strong local following.",
    image:
      item.image ??
      item.photo ??
      item.imageUrl ??
      item.thumbnail ??
      "https://images.unsplash.com/photo-1529563021893-cc83c992d75d?auto=format&fit=crop&w=900&q=80",
    ingredients: Array.isArray(item.ingredients)
      ? item.ingredients
      : typeof item.ingredients === "string"
      ? item.ingredients.split(",").map((s) => s.trim()).filter(Boolean)
      : [],
    bestPlaces: Array.isArray(item.bestPlaces)
      ? item.bestPlaces
      : typeof item.bestPlaces === "string"
      ? item.bestPlaces.split(",").map((s) => s.trim()).filter(Boolean)
      : [],
    funFacts: Array.isArray(item.funFacts)
      ? item.funFacts
      : typeof item.funFacts === "string"
      ? item.funFacts.split(",").map((s) => s.trim()).filter(Boolean)
      : [],
    featured: Boolean(item.featured ?? item.popular ?? item.seasonal),
    seasonal: Boolean(item.seasonal),
  };
}

export default function StreetFoodDirectory() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");
  const [city, setCity] = useState("All");
  const [selectedFood, setSelectedFood] = useState(null);

  useEffect(() => {
    let alive = true;

    async function loadFoods() {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/recipes");
        const recipes = Array.isArray(response.data)
          ? response.data
          : response.data?.data || response.data?.items || [];

        const normalized = recipes.length > 0 ? recipes.map(normalizeFood) : FALLBACK_FOODS;

        if (alive) {
          setFoods(normalized);
          setSelectedFood(normalized[0] || null);
        }
      } catch (err) {
        if (alive) {
          setFoods(FALLBACK_FOODS);
          setSelectedFood(FALLBACK_FOODS[0] || null);
          setError("Could not load API data, so sample street foods are shown instead.");
        }
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadFoods();
    return () => {
      alive = false;
    };
  }, []);

  const cityOptions = useMemo(() => {
    const uniqueCities = [...new Set(foods.map((f) => f.city).filter(Boolean))];
    return ["All", ...uniqueCities];
  }, [foods]);

  const featuredFoods = useMemo(
    () => foods.filter((food) => food.featured || food.seasonal).slice(0, 3),
    [foods]
  );

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();

    return foods.filter((food) => {
      const matchesSearch =
        !q ||
        [food.name, food.city, food.region, food.description, ...(food.ingredients || [])]
          .join(" ")
          .toLowerCase()
          .includes(q);

      const matchesRegion = region === "All" || food.region === region;
      const matchesCity = city === "All" || food.city === city;

      return matchesSearch && matchesRegion && matchesCity;
    });
  }, [foods, search, region, city]);

  const openFood = (food) => setSelectedFood(food);
  const closeFood = () => setSelectedFood(null);

  return (
    <div className="page">
      <div className="page-header">
        <Link to="/" className="page-back">← Back to Home</Link>
        <h1 className="page-title">Street Food Directory</h1>
        <p className="page-sub">Discover iconic Indian street foods from every city and region.</p>
      </div>

      <div className="todo-banner">
        <strong>Featured street foods</strong>
        Explore the most loved and seasonal snacks from across India. Click any card to view ingredients, best places, and fun facts.
      </div>

      <section className="featured-banner">
        <div className="featured-copy">
          <span className="featured-kicker">Popular picks</span>
          <h2>Street food that defines the evening rush</h2>
          <p>From Mumbai’s vada pav to Delhi’s chole bhature, these dishes are the first stops for anyone chasing flavor.</p>
        </div>

        <div className="featured-strip">
          {featuredFoods.map((food) => (
            <button
              key={food.id}
              className={`featured-chip ${selectedFood?.id === food.id ? "active" : ""}`}
              onClick={() => openFood(food)}
              type="button"
            >
              <span>{food.name}</span>
              <small>{food.city}</small>
            </button>
          ))}
        </div>
      </section>

      <div className="controls">
        <div className="search-wrap">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search street food..."
            className="search-input"
          />
        </div>

        <div className="filter-bar">
          {REGION_OPTIONS.map((item) => (
            <button
              key={item}
              type="button"
              className={`filter-btn ${region === item ? "active" : ""}`}
              onClick={() => setRegion(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="city-tags">
          {cityOptions.map((item) => (
            <button
              key={item}
              type="button"
              className={`city-tag ${city === item ? "active" : ""}`}
              onClick={() => setCity(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {error ? <div className="status-message warning">{error}</div> : null}
      {loading ? <div className="status-message">Loading street food directory...</div> : null}

      <div className="grid">
        {filteredFoods.map((food) => (
          <button
            key={food.id}
            type="button"
            className="card"
            onClick={() => openFood(food)}
          >
            <div
              className="card-img"
              style={{
                backgroundImage: `linear-gradient(180deg, rgba(14,6,0,0.08), rgba(14,6,0,0.7)), url(${food.image})`,
              }}
            >
              <span className="image-placeholder">Food Photograph</span>
              {food.seasonal ? <span className="top-badge seasonal">Seasonal</span> : null}
              {food.featured ? <span className="top-badge featured">Featured</span> : null}
            </div>

            <div className="card-body">
              <div className="card-topline">
                <span className="card-title">{food.name}</span>
                <span className="card-city">{food.city}</span>
              </div>
              <div className="card-sub">{food.description}</div>

              <div className="chip-row">
                <span className="tag">{food.region}</span>
                <span className="tag soft">{food.city}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {!loading && filteredFoods.length === 0 ? (
        <div className="empty-state">No street foods match your search and filters.</div>
      ) : null}

      {selectedFood ? (
        <div className="modal-backdrop" onClick={closeFood}>
          <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" type="button" onClick={closeFood}>×</button>

            <div
              className="detail-hero"
              style={{
                backgroundImage: `linear-gradient(180deg, rgba(14,6,0,0.1), rgba(14,6,0,0.85)), url(${selectedFood.image})`,
              }}
            >
              <div className="detail-hero-content">
                <span className="detail-kicker">{selectedFood.region}</span>
                <h3>{selectedFood.name}</h3>
                <p>{selectedFood.description}</p>
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-block">
                <h4>Ingredients</h4>
                <ul>
                  {(selectedFood.ingredients || []).length > 0
                    ? selectedFood.ingredients.map((item) => <li key={item}>{item}</li>)
                    : <li>Ingredients not listed.</li>}
                </ul>
              </div>

              <div className="detail-block">
                <h4>Best places to find it</h4>
                <ul>
                  {(selectedFood.bestPlaces || []).length > 0
                    ? selectedFood.bestPlaces.map((item) => <li key={item}>{item}</li>)
                    : <li>Local street stalls and food lanes.</li>}
                </ul>
              </div>

              <div className="detail-block full">
                <h4>Fun facts</h4>
                <ul>
                  {(selectedFood.funFacts || []).length > 0
                    ? selectedFood.funFacts.map((item) => <li key={item}>{item}</li>)
                    : <li>This dish is a local favourite with a strong street food legacy.</li>}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}