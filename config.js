/**
 * ============================================================================
 * CAFE WEBSITE CONFIGURATION (SINGLE SOURCE OF TRUTH)
 * ============================================================================
 * Edit ONLY this file to rebrand the entire multi-page website (Home, Menu &
 * Order, About & Contact), including contact links, menu items, offers,
 * reviews, FAQs, opening hours, and SEO metadata.
 */

window.CAFE_CONFIG = {
  // --- Brand Identity ---
  cafeName: "Your Cafe Name",
  monogram: "YC",
  tagline: "Slow-Roasted Coffee. Artisanal Bites. Warm Evenings.",
  heroBadge: "Specialty Roastery & All-Day Cafe",
  heroIntro:
    "Welcome to Your Cafe Name — where small-batch espresso, flaky oven-fresh bakes, and soulful comfort plates come together. Dine with us or order straight to your doorstep.",

  // --- Contact & Ordering Channels ---
  // Replace with your real phone number and WhatsApp number (country code + digits, no '+' or spaces)
  phoneDisplay: "00000 00000",
  phoneTel: "+910000000000",
  whatsappNumber: "910000000000",
  email: "hello@yourcafename.com",

  // Replace with your real Zomato and Swiggy restaurant URLs
  zomatoUrl: "https://www.zomato.com/",
  swiggyUrl: "https://www.swiggy.com/",

  // --- Location & Map ---
  address: "123 Roastmaster Avenue, Heritage Quarter, Your City 000000",
  landmark: "Near Central Fountain Square",
  // Used for Google Maps "Get Directions" and the embedded map iframe
  mapQuery: "Connaught Place, New Delhi",

  // --- Currency & Payment ---
  currencySymbol: "₹",
  paymentNotice: "Online payment coming soon. Pay on delivery or at the counter.",

  // --- Opening Hours ---
  openingHours: [
    { day: "Monday – Thursday", time: "8:00 AM – 10:30 PM" },
    { day: "Friday – Saturday", time: "8:00 AM – 11:30 PM" },
    { day: "Sunday", time: "8:30 AM – 11:00 PM" }
  ],

  // --- SEO Metadata per Page ---
  seo: {
    home: {
      title: "Your Cafe Name | Specialty Coffee, Artisanal Bakery & Online Ordering",
      description:
        "Discover Your Cafe Name — handcrafted espresso, freshly baked pastries, gourmet plates, and quick WhatsApp, Zomato & Swiggy delivery."
    },
    menu: {
      title: "Menu & Order | Your Cafe Name",
      description:
        "Browse Coffee, Food, Bakery, Drinks, and Value Combos at Your Cafe Name. Order directly via WhatsApp or on Zomato and Swiggy."
    },
    contact: {
      title: "About & Contact | Your Cafe Name",
      description:
        "Read our story, explore guest reviews and FAQs, check opening hours, get Google Maps directions, or book a table at Your Cafe Name."
    }
  },

  // --- Home Page: Stats Row (4 items) ---
  heroStats: [
    { value: "100%", label: "Fresh Ingredients", detail: "Small-batch daily prep" },
    { value: "25 Min", label: "Avg. Delivery Time", detail: "Hot & packed with care" },
    { value: "4.9 ★", label: "Guest Rating", detail: "Loved by local regulars" },
    { value: "7 Days", label: "Open Every Week", detail: "Morning brews to late nights" }
  ],

  // --- Home Page: How Ordering Works (4 steps) ---
  howItWorks: [
    {
      step: "01",
      title: "Browse the Menu",
      description:
        "Explore freshly brewed coffees, warm bakes, signature bowls, chilled coolers, and curated combos."
    },
    {
      step: "02",
      title: "Build Your Cart",
      description:
        "Add your favourites from any page. Your cart saves automatically as you browse around."
    },
    {
      step: "03",
      title: "Send via WhatsApp",
      description:
        "Enter your name, phone, and address or pickup mode — your full itemized order opens cleanly in WhatsApp."
    },
    {
      step: "04",
      title: "Enjoy Fresh & Pay Later",
      description:
        "We prepare your order fresh right away. Simply pay on delivery or at the counter when you pick up."
    }
  ],

  // --- Home Page: Today's Offers (3 offer cards) ---
  offers: [
    {
      badge: "MORNING RITUAL",
      title: "Coffee + Croissant Pairing",
      description:
        "Kickstart your day before 11:30 AM with any handcrafted cappuccino and a warm butter croissant at a special combo price.",
      highlight: "Save ₹70 Daily",
      ctaLabel: "Explore Combos",
      ctaHref: "./menu.html?category=Combos"
    },
    {
      badge: "DIRECT ORDER PERK",
      title: "Zero Packaging Fee on WhatsApp",
      description:
        "Order directly from our website cart via WhatsApp and enjoy complimentary eco-friendly packaging on every order above ₹499.",
      highlight: "Website Exclusive",
      ctaLabel: "Order Now",
      ctaHref: "./menu.html"
    },
    {
      badge: "EVENING TREAT",
      title: "Buy 2 Bakery Treats, Get 15% Off",
      description:
        "Pair our glazed donuts, burnt Basque cheesecake, or fudgy brownies for your evening tea table or office huddle.",
      highlight: "4 PM – 8 PM",
      ctaLabel: "View Bakery",
      ctaHref: "./menu.html?category=Bakery"
    }
  ],

  // --- Home Page: Why Guests Love Us (4 feature cards) ---
  whyGuestsLoveUs: [
    {
      icon: "coffee",
      title: "100% Arabica Micro-Lots",
      description:
        "Ethically sourced single-estate beans roasted in small batches every week for velvet crema and zero bitterness."
    },
    {
      icon: "oven",
      title: "Baked Fresh Every Morning",
      description:
        "Our pastry kitchen fires up before sunrise — crisp laminated croissants, brioche donuts, and sourdough loaves."
    },
    {
      icon: "spark",
      title: "Made-to-Order Kitchen",
      description:
        "No pre-cooked shortcuts. Every sandwich, pasta, and artisanal platter hits the pan only after you order."
    },
    {
      icon: "heart",
      title: "Warm Ambience & Quick Service",
      description:
        "Cozy booth seating, power outlets, calming music, and fast takeaway packaging built for busy schedules."
    }
  ],

  // --- Home Page: Party & Catering CTA ---
  catering: {
    badge: "EVENTS, PARTIES & OFFICE BOXES",
    title: "Hosting a Celebration or Team Brunch?",
    description:
      "From curated coffee flasks and pastry boxes for 15 guests to full live brew-bar catering for 150+, we craft custom menus tailored to your gathering.",
    whatsappPrefill:
      "Hi! I'd like to enquire about party / catering packages at Your Cafe Name."
  },

  // --- About & Contact Page: Story & Numbers ---
  about: {
    badge: "OUR CRAFT & PHILOSOPHY",
    headline: "Born from a Love for Slow Mornings and Honest Flavours",
    paragraphs: [
      "Your Cafe Name began with a simple idea: a neighbourhood space where serious specialty coffee meets comforting, freshly made food without any pretension.",
      "Every cup starts with carefully calibrated water, freshly ground beans, and baristas who obsess over extraction temperature and milk texture. Behind the pass, our kitchen pairs local seasonal produce with classic European baking techniques.",
      "Whether you are dropping in for a quiet solo espresso, catching up over truffle fries and iced pour-overs, or ordering a late-night dessert box home, every detail is crafted to feel warm and memorable."
    ],
    highlights: [
      "Single-origin espresso & cold brew bar",
      "In-house artisanal bakery & pastry counter",
      "Free high-speed Wi-Fi & work-friendly seating",
      "Eco-conscious packaging on all takeaway orders"
    ]
  },

  storyStats: [
    { value: "18,000+", label: "Cups Brewed Yearly" },
    { value: "30+", label: "Signature Menu Items" },
    { value: "100%", label: "In-House Sauces & Syrups" },
    { value: "4.9 / 5", label: "Average Customer Score" }
  ],

  // --- Menu Categories (shown as tabs on menu.html) ---
  menuCategories: ["Coffee", "Food", "Bakery", "Drinks", "Combos"],

  // --- Menu Items (~6 items per category; mark one per category with popular: true for Home Popular Picks) ---
  menu: [
    // COFFEE (6 items)
    {
      id: "cof-1",
      category: "Coffee",
      name: "Signature Gold Dust Latte",
      description:
        "Double-shot single-origin espresso steamed with silky micro-foam, Madagascar vanilla bean, and edible amber-gold shimmer.",
      price: 260,
      tag: "Signature",
      popular: true,
      veg: true
    },
    {
      id: "cof-2",
      category: "Coffee",
      name: "Classic Artisanal Cappuccino",
      description:
        "Rich espresso balanced with equal parts steamed milk and velvety dense foam, finished with cocoa dust.",
      price: 210,
      tag: "Bestseller",
      popular: false,
      veg: true
    },
    {
      id: "cof-3",
      category: "Coffee",
      name: "Hazelnut Velvet Cortado",
      description:
        "Equal parts bold ristretto and roasted Piedmont hazelnut infused warm milk for a smooth nutty finish.",
      price: 230,
      tag: "",
      popular: false,
      veg: true
    },
    {
      id: "cof-4",
      category: "Coffee",
      name: "18-Hour Bourbon Cold Brew",
      description:
        "Slow-steeped coarse Arabica over crystal ice with subtle dark chocolate and toasted caramel notes.",
      price: 240,
      tag: "Chilled",
      popular: false,
      veg: true
    },
    {
      id: "cof-5",
      category: "Coffee",
      name: "Salted Caramel Iced Macchiato",
      description:
        "Layered cold milk, house-made sea-salt caramel drizzle, and a bold double espresso poured over ice.",
      price: 270,
      tag: "",
      popular: false,
      veg: true
    },
    {
      id: "cof-6",
      category: "Coffee",
      name: "Belgian Dark Mocha",
      description:
        "70% dark couverture chocolate melted into hot espresso and crowned with lightly torched cream.",
      price: 280,
      tag: "Rich",
      popular: false,
      veg: true
    },

    // FOOD (6 items)
    {
      id: "food-1",
      category: "Food",
      name: "Truffle Mushroom Sourdough Melt",
      description:
        "Wild cremini mushrooms sautéed with thyme and garlic, aged cheddar, and truffle oil pressed on toasted country sourdough.",
      price: 360,
      tag: "Chef's Pick",
      popular: true,
      veg: true
    },
    {
      id: "food-2",
      category: "Food",
      name: "Herb-Grilled Chicken Brioche Club",
      description:
        "Char-grilled rosemary chicken breast, smoky chipotle aioli, crisp lettuce, and gherkins on buttered brioche.",
      price: 390,
      tag: "Protein Rich",
      popular: false,
      veg: false
    },
    {
      id: "food-3",
      category: "Food",
      name: "Creamy Pesto Burrata Pasta",
      description:
        "Al dente penne tossed in basil-pine nut pesto, blistered cherry tomatoes, parmesan snow, and creamy fresh burrata.",
      price: 440,
      tag: "Bestseller",
      popular: false,
      veg: true
    },
    {
      id: "food-4",
      category: "Food",
      name: "Avocado & Poached Egg Toast",
      description:
        "Smashed Hass avocado with lime, chili flakes, microgreens, and soft-poached eggs on multigrain artisan toast.",
      price: 340,
      tag: "All-Day Brunch",
      popular: false,
      veg: false
    },
    {
      id: "food-5",
      category: "Food",
      name: "Crispy Peri-Peri Loaded Fries",
      description:
        "Hand-cut skin-on fries dusted with smoky peri-peri spice, warm cheese fondue, jalapeños, and garlic herb dip.",
      price: 260,
      tag: "Shareable",
      popular: false,
      veg: true
    },
    {
      id: "food-6",
      category: "Food",
      name: "Smoked Paprika Paneer Panini",
      description:
        "Charred cottage cheese marinated in smoked paprika and yogurt, caramelized onions, and mint-garlic pesto.",
      price: 350,
      tag: "Spicy",
      popular: false,
      veg: true
    },

    // BAKERY (6 items)
    {
      id: "bak-1",
      category: "Bakery",
      name: "Dark Chocolate Espresso Donut",
      description:
        "Pillow-soft brioche ring dipped in glossy 64% espresso-dark chocolate glaze with roasted almond nibs.",
      price: 160,
      tag: "House Fav",
      popular: true,
      veg: true
    },
    {
      id: "bak-2",
      category: "Bakery",
      name: "French Cultured Butter Croissant",
      description:
        "27-layer hand-laminated flaky pastry baked golden each morning with European cultured butter.",
      price: 180,
      tag: "Baked Fresh",
      popular: false,
      veg: true
    },
    {
      id: "bak-3",
      category: "Bakery",
      name: "San Sebastian Burnt Cheesecake",
      description:
        "Caramelized crust with an ultra-creamy molten vanilla cream-cheese center, served with warm berry compote.",
      price: 310,
      tag: "Must Try",
      popular: false,
      veg: true
    },
    {
      id: "bak-4",
      category: "Bakery",
      name: "Cinnamon Brown-Butter Brioche Roll",
      description:
        "Swirled Ceylon cinnamon dough baked till golden and glazed with light vanilla mascarpone icing.",
      price: 190,
      tag: "",
      popular: false,
      veg: true
    },
    {
      id: "bak-5",
      category: "Bakery",
      name: "Salted Caramel Walnut Brownie",
      description:
        "Fudgy dark chocolate brownie studded with toasted Kashmiri walnuts and a ribbon of burnt caramel.",
      price: 210,
      tag: "Warm",
      popular: false,
      veg: true
    },
    {
      id: "bak-6",
      category: "Bakery",
      name: "Honey-Glazed Vanilla Donut",
      description:
        "Light yeast-risen golden donut coated in wildflower honey vanilla glaze and toasted sesame crunch.",
      price: 140,
      tag: "",
      popular: false,
      veg: true
    },

    // DRINKS (6 items)
    {
      id: "drk-1",
      category: "Drinks",
      name: "Spiced Peach & Rosemary Cooler",
      description:
        "White peach puree shaken with fresh lemon, muddled garden rosemary, and sparkling botanical fizz.",
      price: 220,
      tag: "Refreshing",
      popular: true,
      veg: true
    },
    {
      id: "drk-2",
      category: "Drinks",
      name: "Ceremonial Uji Matcha Latte",
      description:
        "Stone-ground Japanese green tea whisked to order over cold oat or dairy milk with a touch of raw honey.",
      price: 290,
      tag: "Antioxidant",
      popular: false,
      veg: true
    },
    {
      id: "drk-3",
      category: "Drinks",
      name: "Belgian Hot Chocolate",
      description:
        "Velvety melted dark and milk chocolate ganache steamed with milk and topped with toasted marshmallow.",
      price: 250,
      tag: "Cozy",
      popular: false,
      veg: true
    },
    {
      id: "drk-4",
      category: "Drinks",
      name: "Yuzu & Mint Espresso Tonic",
      description:
        "Crisp artisanal tonic water layered with citrusy yuzu cordial, mint sprig, and a bright single-origin shot.",
      price: 260,
      tag: "Craft",
      popular: false,
      veg: true
    },
    {
      id: "drk-5",
      category: "Drinks",
      name: "Biscoff Cookie Crunch Shake",
      description:
        "Thick Madagascar vanilla gelato blended with caramelized Lotus Biscoff spread and crushed biscuit crumble.",
      price: 290,
      tag: "Indulgent",
      popular: false,
      veg: true
    },
    {
      id: "drk-6",
      category: "Drinks",
      name: "Hibiscus Berry Iced Tea",
      description:
        "Slow-brewed crimson hibiscus petals infused with wild strawberry, lime zest, and crushed ice.",
      price: 200,
      tag: "Caffeine-Free",
      popular: false,
      veg: true
    },

    // COMBOS (6 items)
    {
      id: "cmb-1",
      category: "Combos",
      name: "The Morning Ritual Combo",
      description:
        "Any Classic Cappuccino or Latte paired with a freshly baked Butter Croissant or Glazed Donut.",
      price: 330,
      tag: "Best Value",
      popular: true,
      veg: true
    },
    {
      id: "cmb-2",
      category: "Combos",
      name: "Workday Power Lunch",
      description:
        "Truffle Mushroom Sourdough Melt or Smoked Paneer Panini served with Crispy Fries and Iced Tea.",
      price: 540,
      tag: "Save ₹120",
      popular: false,
      veg: true
    },
    {
      id: "cmb-3",
      category: "Combos",
      name: "Duo Coffee & Dessert Date Box",
      description:
        "2 Signature Coffees of your choice paired with 1 Burnt Cheesecake slice and 1 Espresso Donut.",
      price: 890,
      tag: "For Two",
      popular: false,
      veg: true
    },
    {
      id: "cmb-4",
      category: "Combos",
      name: "Brunch For Two Feast",
      description:
        "Avocado Toast, Creamy Pesto Burrata Pasta, Loaded Peri-Peri Fries, and 2 Artisanal Coolers.",
      price: 1290,
      tag: "Popular",
      popular: false,
      veg: false
    },
    {
      id: "cmb-5",
      category: "Combos",
      name: "Box of 4 Artisanal Donuts",
      description:
        "Two Dark Chocolate Espresso Donuts and two Honey-Glazed Vanilla Donuts packed in a gift box.",
      price: 540,
      tag: "Gift Box",
      popular: false,
      veg: true
    },
    {
      id: "cmb-6",
      category: "Combos",
      name: "Late Night Sweet Craving Box",
      description:
        "Salted Caramel Walnut Brownie, Cinnamon Brioche Roll, and a rich Belgian Hot Chocolate.",
      price: 580,
      tag: "Save ₹70",
      popular: false,
      veg: true
    }
  ],

  // --- Guest Reviews (6 reviews; shown on Home & About/Contact) ---
  reviews: [
    {
      name: "Aarav Mehta",
      rating: 5,
      role: "Coffee Enthusiast",
      date: "2 weeks ago",
      text: "Hands down the smoothest cold brew and hazelnut cortado in town. The dark gold ambience feels like a luxury lounge, and the truffle melt is unreal."
    },
    {
      name: "Priya Nair",
      rating: 5,
      role: "Weekend Brunch Regular",
      date: "1 month ago",
      text: "We ordered the Brunch For Two Feast via WhatsApp and it arrived piping hot in 20 minutes. Even the croissants stayed flaky and crisp!"
    },
    {
      name: "Rohan Kapoor",
      rating: 5,
      role: "Remote Designer",
      date: "3 weeks ago",
      text: "My favourite work-from-cafe spot. Warm lighting, great playlist, fast Wi-Fi, and baristas who genuinely care about every pour."
    },
    {
      name: "Sneha Iyer",
      rating: 5,
      role: "Dessert Lover",
      date: "1 week ago",
      text: "The San Sebastian Burnt Cheesecake and Dark Chocolate Espresso Donut are dangerously good. Easily worth every rupee."
    },
    {
      name: "Vikramaditya Sen",
      rating: 4,
      role: "Corporate Catering Client",
      date: "1 month ago",
      text: "Ordered pastry and coffee boxes for a 30-person studio workshop. Seamless coordination on WhatsApp and super fresh presentation."
    },
    {
      name: "Meera Deshmukh",
      rating: 5,
      role: "Food Blogger",
      date: "5 days ago",
      text: "From the yuzu espresso tonic to the pesto burrata pasta, every single item tastes thoughtful and balanced. An instant favourite."
    }
  ],

  // --- FAQs (Expandable Accordion on About & Contact Page) ---
  faqs: [
    {
      question: "How does ordering directly from the website work?",
      answer:
        "Simply add items from our Menu or Popular Picks into your cart, open the cart drawer, enter your name, phone number, and delivery address (or choose Pickup / Dine-in), and click Place Order. Your complete itemized order opens automatically in WhatsApp to send directly to our counter."
    },
    {
      question: "Do you accept online payments right now?",
      answer:
        "Online payment is coming soon! For now, you can place your order online in seconds and pay conveniently via Cash or UPI on delivery or at the cafe counter."
    },
    {
      question: "Can I also order through Zomato or Swiggy?",
      answer:
        "Yes! You can use the Zomato and Swiggy buttons on our Home and Menu pages anytime, or order directly on our website via WhatsApp for direct counter support."
    },
    {
      question: "Do you offer vegan or dairy-free milk options?",
      answer:
        "Absolutely. All our hot and iced coffees as well as ceremonial matcha can be prepared with oat milk or almond milk on request. Just mention it in your WhatsApp order notes."
    },
    {
      question: "How do I book a table for a group or celebration?",
      answer:
        "Use the Table Booking & Enquiry form on our About & Contact page. Select your party size, date, and preferred time, and it will send a pre-filled reservation request straight to our team on WhatsApp."
    },
    {
      question: "Do you take bulk orders for birthdays, offices, and events?",
      answer:
        "Yes! We curate custom donut boxes, sandwich platters, and coffee flasks for meetings, house parties, and pop-ups. Reach out via the Catering CTA on the Home page or WhatsApp us directly."
    }
  ],

  // --- Footer ---
  footer: {
    description:
      "Handcrafted specialty coffee, artisan bakery treats, and all-day kitchen favourites. Crafted fresh daily for dine-in, takeaway, and doorstep delivery.",
    note: "Crafted with freshly roasted beans & warm hospitality."
  }
};
