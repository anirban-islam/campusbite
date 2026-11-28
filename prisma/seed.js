const { Pool } = require("pg");
require("dotenv").config();

async function seed() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5000,
  });

  try {
    console.log("Seeding initial database data...");

    // 1. Categories
    const categories = [
      { name: "Burgers & Grills", slug: "burgers", tag: "Popular", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop" },
      { name: "Artisan Pizza", slug: "pizza", tag: "Hot", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop" },
      { name: "Rice Bowls & Wok", slug: "wok", tag: "Campus Pick", image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=600&auto=format&fit=crop" },
      { name: "Pastas & Lasagna", slug: "pasta", image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?q=80&w=600&auto=format&fit=crop" },
      { name: "Healthy & Salads", slug: "healthy", image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop" },
      { name: "Bakery & Cafe", slug: "cafe", image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=600&auto=format&fit=crop" },
      { name: "Late Night Bites", slug: "late-night", tag: "Until 5 AM", image: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?q=80&w=600&auto=format&fit=crop" },
    ];

    const catMap = {};
    for (const cat of categories) {
      const res = await pool.query(
        `INSERT INTO "Category" ("name", "slug", "tag", "image")
         VALUES ($1, $2, $3, $4)
         ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "image" = EXCLUDED."image"
         RETURNING "id", "slug"`,
        [cat.name, cat.slug, cat.tag || null, cat.image]
      );
      catMap[cat.slug] = res.rows[0].id;
    }
    console.log("Categories seeded:", Object.keys(catMap).length);

    // 2. Restaurants
    const restaurants = [
      {
        name: "Central Dining Hall",
        slug: "central-dining-hall",
        address: "Student Activity Center • 1st Floor, Building A",
        description: "Daily fresh student meals, artisan brick-oven pizza, hot lunch combos, and weekend grill specials.",
        category: "Dining Halls",
        rating: 4.9,
        reviewCount: 342,
        deliveryTime: "15-20 min",
        minOrder: 80,
        deliveryFee: "Free Dorm Delivery",
        cover: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop",
        featuredBadge: "Campus Flagship",
      },
      {
        name: "Night Wok & Bowls",
        slug: "night-wok-bowls",
        address: "Engineering Quad • Ground Counter #4",
        description: "Sizzling fried rice, spicy Szechuan chicken chow mein, loaded dumplings, and late-night spicy wings.",
        category: "Asian & Wok",
        rating: 4.8,
        reviewCount: 289,
        deliveryTime: "12-18 min",
        minOrder: 100,
        deliveryFee: "Free over ৳150",
        cover: "https://images.unsplash.com/photo-1552611052-33e04de081de?q=80&w=800&auto=format&fit=crop",
        featuredBadge: "Open till 5 AM",
      },
      {
        name: "Campus Cafe & Bakery",
        slug: "campus-cafe-bakery",
        address: "Central Library Plaza • Ground Level South",
        description: "Artisan cold brew, espresso roast, sourdough sandwiches, freshly baked croissants, and sweet pastries.",
        category: "Bakery & Cafe",
        rating: 4.9,
        reviewCount: 412,
        deliveryTime: "8-12 min",
        minOrder: 60,
        deliveryFee: "Free Pickup",
        cover: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=800&auto=format&fit=crop",
        featuredBadge: "Study Favorite",
      },
      {
        name: "The Smash Burger Lab",
        slug: "smash-burger-lab",
        address: "West Residence Hub • Kiosk #2 Beside Court",
        description: "Crispy edged smashed beef patties, melted cheddar, caramelized onions, signature secret sauce, and waffle fries.",
        category: "Burgers & Grills",
        rating: 4.7,
        reviewCount: 198,
        deliveryTime: "14-20 min",
        minOrder: 120,
        deliveryFee: "Free Dorm Delivery",
        cover: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=800&auto=format&fit=crop",
        featuredBadge: "Top Rated",
      },
    ];

    const restMap = {};
    for (const r of restaurants) {
      const res = await pool.query(
        `INSERT INTO "Restaurant" ("name", "slug", "address", "description", "category", "rating", "reviewCount", "deliveryTime", "minOrder", "deliveryFee", "cover", "featuredBadge", "isOpen")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, true)
         ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "rating" = EXCLUDED."rating"
         RETURNING "id", "slug"`,
        [r.name, r.slug, r.address, r.description, r.category, r.rating, r.reviewCount, r.deliveryTime, r.minOrder, r.deliveryFee, r.cover, r.featuredBadge]
      );
      restMap[r.slug] = res.rows[0].id;
    }
    console.log("Restaurants seeded:", Object.keys(restMap).length);

    // 3. Meals
    const meals = [
      {
        name: "Crispy Pepperoni Artisan Flatbread",
        price: 180,
        originalPrice: 220,
        rating: 4.9,
        prepTime: "12-15 min",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop",
        badge: "Bestseller",
        isTopMeal: true,
        catSlug: "pizza",
        restSlug: "central-dining-hall",
      },
      {
        name: "Double Smash Beef Burger with Curly Fries",
        price: 210,
        originalPrice: 250,
        rating: 4.8,
        prepTime: "10-14 min",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop",
        badge: "Popular",
        isTopMeal: true,
        catSlug: "burgers",
        restSlug: "smash-burger-lab",
      },
      {
        name: "Spicy Szechuan Wok Fried Rice",
        price: 150,
        rating: 4.7,
        prepTime: "8-12 min",
        image: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=600&auto=format&fit=crop",
        badge: "Chef Choice",
        isSpicy: true,
        isTopMeal: true,
        catSlug: "wok",
        restSlug: "night-wok-bowls",
      },
      {
        name: "Creamy Truffle Mushroom Fettuccine",
        price: 195,
        originalPrice: 230,
        rating: 4.9,
        prepTime: "14-18 min",
        image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?q=80&w=600&auto=format&fit=crop",
        badge: "Chef Special",
        isTopMeal: true,
        catSlug: "pasta",
        restSlug: "central-dining-hall",
      },
      {
        name: "Caramel Cold Brew & Croissant Combo",
        price: 120,
        rating: 4.9,
        prepTime: "5-8 min",
        image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=600&auto=format&fit=crop",
        badge: "Study Fuel",
        isTopMeal: true,
        catSlug: "cafe",
        restSlug: "campus-cafe-bakery",
      },
    ];

    for (const m of meals) {
      const catId = catMap[m.catSlug];
      const restId = restMap[m.restSlug];
      if (catId && restId) {
        await pool.query(
          `INSERT INTO "Meal" ("name", "price", "originalPrice", "rating", "prepTime", "image", "badge", "isSpicy", "isTopMeal", "categoryId", "restaurantId")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [m.name, m.price, m.originalPrice || null, m.rating, m.prepTime, m.image, m.badge || null, m.isSpicy || false, m.isTopMeal, catId, restId]
        );
      }
    }
    console.log("Meals seeded successfully.");

    // 4. Discounts
    await pool.query(
      `INSERT INTO "Discount" ("code", "title", "description", "type", "value", "minOrder", "isActive")
       VALUES 
       ('STUDENT5', '5% Campus ID Discount', 'Automatic 5% discount for all active students and faculty', 'PERCENTAGE', 5, 50, true),
       ('MIDNIGHT50', 'Late Night Study Boost', '৳50 off on orders over ৳200 placed after 11 PM', 'FIXED_AMOUNT', 50, 200, true),
       ('FIRSTBITE', 'Welcome to CampusBite', '10% off on your first order across all campus kiosks', 'PERCENTAGE', 10, 80, true)
       ON CONFLICT ("code") DO NOTHING`
    );
    console.log("Discounts seeded.");

    pool.end();
  } catch (err) {
    console.error("Seed error:", err);
    pool.end();
  }
}

seed();
