const recipes = [
  {
    "id": 1,
    "image": "assets/images/1.svg",
    "name": "Lemon poha",
    "category": "Breakfast",
    "cuisine": "Indian",
    "prepTime": 5,
    "cookTime": 10,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "Tender rice flakes with golden peanuts and a bright lemon finish.",
    "ingredients": [
      "2 cups thick poha",
      "2 tbsp peanuts",
      "1 tbsp oil",
      "¼ tsp turmeric",
      "½ lemon",
      "Salt"
    ],
    "instructions": [
      "Rinse the flakes briefly and drain for five minutes.",
      "Toast peanuts in oil until fragrant, then stir in turmeric.",
      "Fold in poha and salt. Cover on low heat for four minutes and finish with lemon juice."
    ]
  },
  {
    "id": 2,
    "image": "assets/images/2.svg",
    "name": "Berry pancakes",
    "category": "Breakfast",
    "cuisine": "American",
    "prepTime": 8,
    "cookTime": 12,
    "servings": 2,
    "foodType": "Non-vegetarian",
    "description": "Soft griddle cakes dotted with blueberries.",
    "ingredients": [
      "1 cup flour",
      "1 tsp baking powder",
      "1 egg",
      "¾ cup milk",
      "½ cup blueberries",
      "1 tsp butter"
    ],
    "instructions": [
      "Mix flour and baking powder. Whisk the egg with milk.",
      "Combine gently and fold in berries.",
      "Butter a warm pan and pour small rounds. Flip when bubbly and cook until set throughout."
    ]
  },
  {
    "id": 3,
    "image": "assets/images/3.svg",
    "name": "Masala toast",
    "category": "Breakfast",
    "cuisine": "Indian",
    "prepTime": 5,
    "cookTime": 6,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "A crisp sandwich with a spiced potato centre.",
    "ingredients": [
      "4 bread slices",
      "1 boiled potato",
      "½ tsp cumin",
      "1 tbsp butter",
      "Salt"
    ],
    "instructions": [
      "Mash potato with cumin and salt.",
      "Sandwich the filling between pairs of bread slices.",
      "Butter the outsides and toast both faces until crisp."
    ]
  },
  {
    "id": 4,
    "image": "assets/images/4.svg",
    "name": "Rajma rice",
    "category": "Lunch",
    "cuisine": "Indian",
    "prepTime": 8,
    "cookTime": 16,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "Red kidney beans simmered in tomato gravy over rice.",
    "ingredients": [
      "1 can cooked kidney beans",
      "1 cup tomato purée",
      "1 tsp garam masala",
      "2 cups hot cooked rice",
      "1 tbsp oil",
      "Salt"
    ],
    "instructions": [
      "Warm the spice in oil for a few seconds.",
      "Add tomato and salt and simmer for six minutes.",
      "Add drained beans and half a cup of water. Simmer ten minutes and spoon over rice."
    ]
  },
  {
    "id": 5,
    "image": "assets/images/5.svg",
    "name": "Pesto pasta",
    "category": "Lunch",
    "cuisine": "Italian",
    "prepTime": 5,
    "cookTime": 12,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "Basil and lemon coat each twist of pasta.",
    "ingredients": [
      "180 g fusilli",
      "3 tbsp vegetarian basil pesto",
      "1 tsp lemon juice",
      "Salt"
    ],
    "instructions": [
      "Boil the pasta in salted water until tender.",
      "Keep a splash of the cooking water before draining.",
      "Toss off the heat with pesto, lemon and enough pasta water to coat."
    ]
  },
  {
    "id": 6,
    "image": "assets/images/6.svg",
    "name": "Tuna rolls",
    "category": "Lunch",
    "cuisine": "American",
    "prepTime": 10,
    "cookTime": 0,
    "servings": 2,
    "foodType": "Non-vegetarian",
    "description": "Cool cucumber and tangy tuna tucked into wraps.",
    "ingredients": [
      "1 can cooked tuna",
      "2 tortillas",
      "½ cucumber",
      "2 tbsp yogurt",
      "1 tsp lemon juice"
    ],
    "instructions": [
      "Drain the tuna and flake with a fork.",
      "Stir in yogurt and lemon. Slice cucumber into sticks.",
      "Layer the filling across the tortillas, tuck in the edges and roll."
    ]
  },
  {
    "id": 7,
    "image": "assets/images/7.svg",
    "name": "Paneer skillet",
    "category": "Dinner",
    "cuisine": "Indian",
    "prepTime": 10,
    "cookTime": 15,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "Seared paneer cubes with sweet bell peppers.",
    "ingredients": [
      "200 g paneer",
      "1 bell pepper",
      "1 tbsp oil",
      "½ tsp cumin",
      "2 tbsp tomato paste",
      "Salt"
    ],
    "instructions": [
      "Cube paneer and slice the pepper.",
      "Brown paneer in hot oil and set aside. Cook peppers with cumin until soft.",
      "Stir in paste, salt and a splash of water. Return paneer and simmer for five minutes."
    ]
  },
  {
    "id": 8,
    "image": "assets/images/8.svg",
    "name": "Egg fried rice",
    "category": "Dinner",
    "cuisine": "Chinese",
    "prepTime": 8,
    "cookTime": 8,
    "servings": 2,
    "foodType": "Non-vegetarian",
    "description": "Fluffy egg and spring onion folded into hot rice.",
    "ingredients": [
      "2 eggs",
      "2 cups hot cooked rice",
      "2 spring onions",
      "1 tbsp soy sauce",
      "1 tbsp oil"
    ],
    "instructions": [
      "Chop onions and whisk eggs.",
      "Heat oil in a wide pan and scramble eggs until fully set.",
      "Stir in rice, soy sauce and onions and fry until steaming."
    ]
  },
  {
    "id": 9,
    "image": "assets/images/9.svg",
    "name": "Tomato soup",
    "category": "Dinner",
    "cuisine": "Italian",
    "prepTime": 8,
    "cookTime": 20,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "A rustic bowl of crushed tomatoes and fresh basil.",
    "ingredients": [
      "400 g crushed tomatoes",
      "1 cup vegetable stock",
      "1 minced garlic clove",
      "1 tbsp olive oil",
      "6 basil leaves"
    ],
    "instructions": [
      "Soften garlic in oil over gentle heat.",
      "Add tomatoes and stock. Simmer for eighteen minutes.",
      "Crush any large pieces with a spoon and tear basil over each bowl."
    ]
  },
  {
    "id": 10,
    "image": "assets/images/10.svg",
    "name": "Corn chaat",
    "category": "Snacks",
    "cuisine": "Indian",
    "prepTime": 5,
    "cookTime": 4,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "Sweet corn with lime and a little spice.",
    "ingredients": [
      "2 cups cooked corn",
      "1 tomato",
      "1 lime",
      "½ tsp chaat masala"
    ],
    "instructions": [
      "Warm corn in a covered pan with a spoon of water.",
      "Dice tomato and drain the corn.",
      "Mix together with spice and fresh lime juice."
    ]
  },
  {
    "id": 11,
    "image": "assets/images/11.svg",
    "name": "Bruschetta",
    "category": "Snacks",
    "cuisine": "Italian",
    "prepTime": 8,
    "cookTime": 5,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "Garlic toast topped with juicy tomato and herbs.",
    "ingredients": [
      "4 baguette slices",
      "2 tomatoes",
      "1 garlic clove",
      "1 tbsp olive oil",
      "4 basil leaves"
    ],
    "instructions": [
      "Dice tomatoes and toss with oil and torn basil.",
      "Toast the bread until golden and rub with cut garlic.",
      "Spoon on the tomatoes just before serving."
    ]
  },
  {
    "id": 12,
    "image": "assets/images/12.svg",
    "name": "Cardamom kheer",
    "category": "Desserts",
    "cuisine": "Indian",
    "prepTime": 5,
    "cookTime": 35,
    "servings": 4,
    "foodType": "Vegetarian",
    "description": "Slow-cooked rice pudding scented with cardamom.",
    "ingredients": [
      "¼ cup rice",
      "1 litre milk",
      "3 tbsp sugar",
      "¼ tsp ground cardamom"
    ],
    "instructions": [
      "Rinse the rice and bring milk to a gentle simmer.",
      "Stir in rice and cook gently until tender, scraping the base often.",
      "Add sugar and cardamom and stir until creamy."
    ]
  },
  {
    "id": 13,
    "image": "assets/images/13.svg",
    "name": "Cocoa parfait",
    "category": "Desserts",
    "cuisine": "French-inspired",
    "prepTime": 10,
    "cookTime": 0,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "Layers of cocoa yogurt and crunchy crumbs.",
    "ingredients": [
      "1 cup thick yogurt",
      "1 tbsp cocoa",
      "2 tbsp honey",
      "4 eggless biscuits"
    ],
    "instructions": [
      "Whisk yogurt, cocoa and honey until smooth.",
      "Crush the biscuits coarsely.",
      "Alternate crumbs and yogurt in two glasses and serve."
    ]
  },
  {
    "id": 14,
    "image": "assets/images/14.svg",
    "name": "Mango lassi",
    "category": "Beverages",
    "cuisine": "Indian",
    "prepTime": 5,
    "cookTime": 0,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "A silky chilled mango and yogurt drink.",
    "ingredients": [
      "1 cup mango pulp",
      "1 cup yogurt",
      "¼ cup cold water",
      "1 pinch cardamom"
    ],
    "instructions": [
      "Whisk mango and yogurt until smooth.",
      "Thin with cold water a little at a time.",
      "Pour into glasses and sprinkle with cardamom."
    ]
  },
  {
    "id": 15,
    "image": "assets/images/15.svg",
    "name": "Mint lemonade",
    "category": "Beverages",
    "cuisine": "International",
    "prepTime": 6,
    "cookTime": 0,
    "servings": 2,
    "foodType": "Vegetarian",
    "description": "Fresh mint lifts a simple lemonade.",
    "ingredients": [
      "2 lemons",
      "8 mint leaves",
      "2 tbsp sugar",
      "2 cups cold water"
    ],
    "instructions": [
      "Press mint lightly with sugar in a jug.",
      "Squeeze in the lemons and discard seeds.",
      "Stir in water until sugar dissolves and divide between glasses."
    ]
  }
];
