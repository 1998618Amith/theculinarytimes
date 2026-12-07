// Google Apps Script Web App URL for sending private comments via email
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwrYbHMlzb_jr92X4CyqLWjTH6bF77ZMShbF8zn-Swk37c6U8TDOMGKbJgxE6Y9_y3K/exec';
const SHARED_COMMENTS_KEY = 'culinary_times_shared_comments_v4';
const CARDS_PER_PAGE = 12;
const CATEGORY_MAX_CARDS = 8; // 4 cards per row x 2 rows
const FALLBACK_RECIPE_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80';

let currentDirectoryPage = 1;
let currentActiveCategory = 'all';
let currentActiveRecipeId = 'herb-chicken-bowl';

function updateNewspaperDate() {
    const dateElement = document.getElementById('current-date');
    const yearElement = document.getElementById('footer-year');
    const now = new Date();

    if (dateElement) {
        const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateElement.textContent = now.toLocaleDateString('en-US', dateOptions).toUpperCase();
    }

    if (yearElement) {
        yearElement.textContent = now.getFullYear();
    }
}

updateNewspaperDate();
setInterval(updateNewspaperDate, 60000);

function buildFivePartContent(overview, ingredients, steps, storage, tips) {
    const ingList = ingredients.map(item => `<li>${item}</li>`).join('');
    const stepList = steps.map((st, i) => `<p><strong>Step ${i + 1}:</strong> ${st}</p>`).join('');
    return `
        <h3>1. Dish Overview</h3>
        <p>${overview}</p>
        <h3>2. Key Ingredients</h3>
        <ul>${ingList}</ul>
        <h3>3. Prep & Cooking Steps</h3>
        ${stepList}
        <h3>4. Serving & Storage</h3>
        <p>${storage}</p>
        <h3>5. Kitchen Tips & Fixes</h3>
        <p>${tips}</p>
    `;
}

// Detailed, AdSense-friendly original recipe database (32 Recipes: 8 per category)
const recipeDatabase = {
    'herb-chicken-bowl': {
        category: 'MAIN DISHES • RECIPE',
        title: 'Classic Herb-Roasted Chicken & Grains for Weeknight Dinners',
        scientific: 'Savory • Balanced • High-Protein Meal',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80',
        caption: 'Herb-seasoned chicken breast served over warm quinoa and brown rice with crisp seasonal greens.',
        prep: '15 Mins',
        cook: '25 Mins',
        servings: '3–4 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'This classic herb-roasted chicken and grain bowl is designed for busy weeknights when you want a wholesome, restaurant-quality dinner without complicated techniques.',
            [
                '500g boneless, skinless chicken breasts, patted dry',
                '1.5 cups cooked brown rice, quinoa, or farro',
                '2 tbsp extra-virgin olive oil, 1 tsp dried oregano, 1 tsp dried thyme, 1/2 tsp garlic powder, salt, and pepper',
                '2 cups baby spinach or mixed greens, 1 cup cherry tomatoes, 1/2 cucumber, and 1 tbsp lemon juice'
            ],
            [
                'Preheat oven to 200°C (400°F) and season chicken with olive oil, herbs, garlic powder, salt, and pepper.',
                'Sear chicken in an oven-safe skillet over medium-high heat for 3 minutes per side.',
                'Bake for 12–15 minutes until cooked through, then rest for 5 minutes before slicing.',
                'Serve sliced chicken over warm grains with greens, tomatoes, cucumber, and lemon juice.'
            ],
            'Serve warm and refrigerate leftovers in airtight containers for up to 3 days.',
            'Resting the chicken for 5 minutes keeps the slices juicy and tender.'
        )
    },
    'avocado-egg-toast': {
        category: 'BREAKFAST • RECIPE',
        title: 'Crispy Sourdough Toast with Spiced Egg & Greens',
        scientific: 'Quick Morning • Savory & Crisp',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1200&q=80',
        caption: 'Thick-cut toasted sourdough layered with creamy avocado, soft-cooked eggs, and garden herbs.',
        prep: '5 Mins',
        cook: '10 Mins',
        servings: '2 Servings',
        level: 'Beginner',
        content: buildFivePartContent(
            'A hearty, café-style breakfast you can assemble in just 15 minutes with crisp toast, tender eggs, and fresh greens.',
            [
                '2 thick slices rustic sourdough or whole-grain bread',
                '2 large farm-fresh eggs',
                '1 ripe avocado or 1 cup baby arugula',
                '1 tbsp butter or olive oil, salt, black pepper, and chili flakes'
            ],
            [
                'Toast sourdough slices until crisp and golden.',
                'Melt butter in a non-stick skillet over medium-low heat and cook eggs to your liking.',
                'Top toast with greens or mashed avocado, add the eggs, and season with salt, pepper, and chili flakes.'
            ],
            'Serve immediately while the toast is crisp and warm.',
            'Use medium-low heat so egg whites set evenly without turning rubbery.'
        )
    },
    'golden-pancakes': {
        category: 'BREAKFAST • RECIPE',
        title: 'Classic Golden Pancakes',
        scientific: 'Sweet Breakfast • Fluffy Stovetop Classic',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1200&q=80',
        caption: 'Warm stack of golden-brown pancakes ready for pure maple syrup and fresh berries.',
        prep: '10 Mins',
        cook: '12 Mins',
        servings: '3 Servings (8 Pancakes)',
        level: 'Easy',
        content: buildFivePartContent(
            'Light, tender, and golden-brown on the outside, these classic stovetop pancakes make an easy weekend breakfast.',
            [
                '1.5 cups (190g) all-purpose flour',
                '2 tsp baking powder, 1/4 tsp salt, and 2 tbsp sugar',
                '1 large egg, 1.25 cups (300ml) milk, 2 tbsp melted butter, and 1 tsp vanilla extract'
            ],
            [
                'Whisk flour, baking powder, salt, and sugar in a bowl.',
                'Whisk milk, egg, melted butter, and vanilla, then fold gently into the dry ingredients.',
                'Cook 1/4 cup portions on a lightly greased griddle over medium heat until bubbles form, flip, and cook until golden.'
            ],
            'Serve warm with syrup or fruit; store leftovers in the fridge for up to 3 days.',
            'Avoid over-mixing the batter so the pancakes stay soft and fluffy.'
        )
    },
    'cinnamon-oat-bowl': {
        category: 'BREAKFAST • RECIPE',
        title: 'Warm Cinnamon Oat & Berry Bowl',
        scientific: 'Stovetop • Wholesome & Comforting',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1200&q=80',
        caption: 'Creamy stovetop rolled oats simmered with Ceylon cinnamon and topped with fresh berries.',
        prep: '5 Mins',
        cook: '8 Mins',
        servings: '2 Bowls',
        level: 'Beginner',
        content: buildFivePartContent(
            'A comforting, fiber-rich breakfast bowl that simmers rolled oats with cinnamon and tops them with fresh berries.',
            [
                '1 cup old-fashioned rolled oats',
                '2 cups water or milk',
                '1/2 tsp ground cinnamon, pinch of salt, 1 tbsp honey or syrup, and 1/2 cup fresh berries'
            ],
            [
                'Simmer liquid and a pinch of salt in a saucepan over medium heat.',
                'Stir in rolled oats and cinnamon, lower heat, and cook 5–7 minutes until creamy.',
                'Spoon into bowls and top with honey and berries.'
            ],
            'Serve hot; refrigerate leftovers up to 3 days and loosen with milk when reheating.',
            'A pinch of salt brings out the natural sweetness of the oats and cinnamon.'
        )
    },
    'herb-skillet-omelette': {
        category: 'BREAKFAST • RECIPE',
        title: 'Herb & Vegetable Skillet Omelette',
        scientific: 'Savory Breakfast • Protein-Rich',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
        caption: 'Folded golden omelette filled with sautéed bell peppers, sweet onions, and fresh garden herbs.',
        prep: '6 Mins',
        cook: '8 Mins',
        servings: '1–2 Servings',
        level: 'Beginner',
        content: buildFivePartContent(
            'A tender, flavorful folded omelette filled with finely diced vegetables and fresh herbs.',
            [
                '3 large eggs whisked with 1 tbsp water or milk',
                '1/4 cup finely diced bell pepper and 2 tbsp chopped onion',
                '1 tbsp chopped fresh herbs, 1 tbsp oil or butter, salt, and pepper'
            ],
            [
                'Sauté bell pepper and onion in oil or butter over medium heat for 3 minutes.',
                'Pour seasoned beaten eggs over the vegetables.',
                'Gently lift edges as the egg sets, then fold in half and serve.'
            ],
            'Serve hot right away.',
            'Dice vegetables finely so they cook quickly and fold cleanly.'
        )
    },
    'garlic-herb-pasta': {
        category: 'MAIN DISHES • RECIPE',
        title: 'Garlic Butter Herb Pasta',
        scientific: 'Quick Stovetop • Italian-Inspired Comfort',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=1200&q=80',
        caption: 'Al dente spaghetti tossed in a silky emulsion of golden garlic, butter, olive oil, and fresh parsley.',
        prep: '10 Mins',
        cook: '15 Mins',
        servings: '3 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'Tender pasta coated in a glossy, aromatic garlic, butter, and olive oil sauce finished with fresh parsley.',
            [
                '300g spaghetti or linguine',
                '4 cloves garlic minced, 2 tbsp butter, and 2 tbsp olive oil',
                '1/3 cup chopped fresh parsley, salt, and black pepper'
            ],
            [
                'Boil pasta in salted water until al dente and reserve 1/2 cup cooking water.',
                'Warm olive oil and butter over low heat and cook garlic 1–2 minutes until fragrant.',
                'Toss drained pasta, a splash of pasta water, parsley, and pepper together.'
            ],
            'Serve warm; store leftovers in the fridge for up to 3 days.',
            'Keep heat low when cooking garlic so it stays sweet rather than bitter.'
        )
    },
    'roasted-veggie-bowl': {
        category: 'MAIN DISHES • RECIPE',
        title: 'Roasted Vegetable & Grain Bowl',
        scientific: 'Oven-Roasted • Wholesome Plant-Forward Meal',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80',
        caption: 'Caramelized oven-roasted seasonal vegetables arranged over fluffy grains with bright lemon dressing.',
        prep: '12 Mins',
        cook: '25 Mins',
        servings: '3 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'Oven-roasted seasonal vegetables served over grains with a bright lemon dressing.',
            [
                '3 cups mixed chopped vegetables (sweet potato, broccoli, peppers, onion)',
                '2 cups cooked brown rice or quinoa',
                '2 tbsp olive oil, 1/2 tsp paprika, salt, pepper, and 1 tbsp lemon juice'
            ],
            [
                'Toss vegetables with olive oil, paprika, salt, and pepper.',
                'Roast at 210°C (410°F) for 22–25 minutes until tender and lightly browned.',
                'Serve over warm grains drizzled with lemon juice and olive oil.'
            ],
            'Serve warm or at room temperature; refrigerate leftovers up to 3 days.',
            'Spread vegetables in a single layer so they roast instead of steaming.'
        )
    },
    'spiced-lentil-skillet': {
        category: 'MAIN DISHES • RECIPE',
        title: 'Spiced Lentil & Tomato Skillet',
        scientific: 'One-Pan • Hearty & Budget-Friendly',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80',
        caption: 'Rich, slow-simmered brown lentils in a fragrant tomato, garlic, and cumin sauce.',
        prep: '10 Mins',
        cook: '25 Mins',
        servings: '4 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'A hearty one-pan skillet where lentils simmer in tomatoes, garlic, and warm spices.',
            [
                '1 cup rinsed brown or green lentils',
                '1 can (400g) diced tomatoes, 1 chopped onion, and 3 minced garlic cloves',
                '1 tsp cumin, 1/2 tsp turmeric, 2 cups broth or water, 1.5 tbsp oil, and salt'
            ],
            [
                'Sauté onion, garlic, and spices in oil over medium heat.',
                'Add lentils, tomatoes, broth, and salt, then bring to a boil.',
                'Simmer gently for 20–25 minutes until lentils are tender.'
            ],
            'Serve hot; store in the fridge for up to 4 days.',
            'Add a splash of warm water if the sauce thickens before lentils soften.'
        )
    },
    'cinnamon-fruit-tart': {
        category: 'DESSERTS • RECIPE',
        title: 'Cinnamon Apple & Berry Tart',
        scientific: 'Baked • Crisp Pastry & Spiced Fruit',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=1200&q=80',
        caption: 'Golden-baked pastry tart filled with cinnamon-spiced sliced apples and mixed berries.',
        prep: '20 Mins',
        cook: '35 Mins',
        servings: '6 Slices',
        level: 'Moderate',
        content: buildFivePartContent(
            'A crisp baked tart filled with cinnamon-spiced sliced apples and berries.',
            [
                '1 sheet chilled shortcrust or puff pastry',
                '2 thinly sliced apples and 1 cup mixed berries',
                '2 tbsp brown sugar, 1 tsp cinnamon, 1 tbsp cornstarch, and 1 tsp lemon juice'
            ],
            [
                'Place pastry on a lined tray and fold up a 1-inch edge.',
                'Toss sliced apples and berries with sugar, cinnamon, cornstarch, and lemon juice.',
                'Bake at 190°C (375°F) for 30–35 minutes until golden.'
            ],
            'Cool slightly before slicing; keep covered at room temperature up to 2 days.',
            'Cornstarch thickens fruit juices so the crust stays crisp.'
        )
    },
    'cocoa-loaf-cake': {
        category: 'DESSERTS • RECIPE',
        title: 'Rich Cocoa Loaf Cake',
        scientific: 'Baked • Moist Tea-Time Classic',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=80',
        caption: 'Tender dark cocoa loaf cake sliced for afternoon coffee or tea.',
        prep: '15 Mins',
        cook: '35 Mins',
        servings: '8 Slices',
        level: 'Moderate',
        content: buildFivePartContent(
            'A moist, tender cocoa loaf cake suited for afternoon tea or dessert.',
            [
                '1.25 cups flour, 1/3 cup cocoa powder, 1 tsp baking powder, 1/4 tsp baking soda, and 1/4 tsp salt',
                '3/4 cup sugar, 2 eggs, 1/3 cup oil or melted butter, and 3/4 cup milk'
            ],
            [
                'Whisk dry ingredients together in a bowl.',
                'Mix sugar, eggs, oil, and milk, then fold in dry ingredients until smooth.',
                'Bake in a lined loaf pan at 175°C (350°F) for 35–40 minutes.'
            ],
            'Cool before slicing and store wrapped at room temperature up to 3 days.',
            'Test the center with a toothpick before removing from the oven.'
        )
    },
    'honey-fruit-parfait': {
        category: 'DESSERTS • RECIPE',
        title: 'Honey Fruit & Crunch Parfait',
        scientific: 'Chilled • No-Bake Layered Sweet',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=80',
        caption: 'Chilled glass parfait layered with thick yogurt, diced ripe fruit, crunchy granola, and honey.',
        prep: '10 Mins',
        cook: '0 Mins',
        servings: '2 Glasses',
        level: 'Beginner',
        content: buildFivePartContent(
            'A quick, no-bake layered dessert combining creamy yogurt or cream, sweet fruit, crunch, and honey.',
            [
                '1.5 cups thick Greek yogurt or cream',
                '1 cup diced fruit, 1/2 cup crunchy granola or biscuits, and 2 tbsp honey'
            ],
            [
                'Spoon yogurt into serving glasses.',
                'Layer diced fruit and crunchy granola.',
                'Repeat layers and drizzle honey on top.'
            ],
            'Serve chilled right away.',
            'Add granola just before serving so it stays crisp.'
        )
    },
    'vanilla-berry-cup': {
        category: 'DESSERTS • RECIPE',
        title: 'Vanilla Cream & Berry Cup',
        scientific: 'Chilled • 8-Minute Dessert',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=1200&q=80',
        caption: 'Silky chilled vanilla cream topped with fresh summer berries and light biscuit crumble.',
        prep: '8 Mins',
        cook: '0 Mins',
        servings: '2 Cups',
        level: 'Beginner',
        content: buildFivePartContent(
            'A simple chilled vanilla cream cup topped with fresh berries and biscuit crumble.',
            [
                '1 cup chilled cream or thick vanilla yogurt',
                '1 tbsp powdered sugar, 1 tsp vanilla extract, 1 cup fresh berries, and 2 tbsp crushed cookies'
            ],
            [
                'Whisk cream with powdered sugar and vanilla until soft peaks form.',
                'Spoon into cups and top with fresh berries and cookie crumbs.'
            ],
            'Serve chilled immediately.',
            'Pat berries dry before topping so the cream stays light.'
        )
    },
    'citrus-mint-cooler': {
        category: 'DRINKS • RECIPE',
        title: 'Citrus Lime & Mint Cooler',
        scientific: 'Chilled • Crisp Afternoon Refresher',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1200&q=80',
        caption: 'Tall glass of sparkling lime and fresh garden mint cooler over crushed ice.',
        prep: '5 Mins',
        cook: '0 Mins',
        servings: '2 Glasses',
        level: 'Beginner',
        content: buildFivePartContent(
            'A refreshing chilled drink made with lime or lemon juice, mint leaves, and cold water or soda.',
            [
                '3 tbsp fresh lime or lemon juice and 10–12 mint leaves',
                '1.5 tbsp sweetener, 2 cups cold water or sparkling water, and ice'
            ],
            [
                'Gently press mint leaves with sweetener and citrus juice.',
                'Pour over ice and top with cold water or sparkling water.'
            ],
            'Serve immediately over ice.',
            'Press mint gently so it stays aromatic without bitterness.'
        )
    },
    'ginger-citrus-tea': {
        category: 'DRINKS • RECIPE',
        title: 'Warm Ginger & Citrus Infusion',
        scientific: 'Hot Infusion • Soothing Herbal Drink',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1200&q=80',
        caption: 'Steaming mug of fresh ginger root infusion brightened with lemon juice and raw honey.',
        prep: '5 Mins',
        cook: '8 Mins',
        servings: '2 Mugs',
        level: 'Beginner',
        content: buildFivePartContent(
            'A soothing warm drink brewed with fresh ginger slices, lemon juice, and honey.',
            [
                '2-inch piece fresh ginger sliced and 2.5 cups water',
                '1.5 tbsp lemon juice and 1–2 tbsp honey'
            ],
            [
                'Simmer sliced ginger in water for 8 minutes.',
                'Strain into mugs and stir in lemon juice and honey.'
            ],
            'Serve warm.',
            'Stir in honey off high heat to preserve flavor.'
        )
    },
    'chilled-iced-coffee': {
        category: 'DRINKS • RECIPE',
        title: 'Smooth Chilled Iced Coffee',
        scientific: 'Cold Drink • Smooth & Balanced',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1200&q=80',
        caption: 'Chilled brewed coffee poured over crystal ice cubes with a swirl of cold milk.',
        prep: '5 Mins',
        cook: '0 Mins',
        servings: '2 Glasses',
        level: 'Beginner',
        content: buildFivePartContent(
            'Smooth chilled coffee poured over ice with cold milk.',
            [
                '1.5 cups strong brewed coffee, chilled',
                '1/2 cup cold milk, ice cubes, and sweetener to taste'
            ],
            [
                'Fill glasses with ice cubes.',
                'Pour in chilled coffee, add sweetener if desired, and top with cold milk.'
            ],
            'Serve immediately over ice.',
            'Chill coffee beforehand so the ice does not melt too quickly.'
        )
    },
    'crispy-potato-hash': {
        category: 'BREAKFAST • RECIPE',
        title: 'Crispy Garlic & Herb Potato Hash',
        scientific: 'Stovetop Breakfast • Golden & Savory',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?auto=format&fit=crop&w=1200&q=80',
        caption: 'Golden pan-crisped diced potatoes tossed with garlic, rosemary, and fresh herbs.',
        prep: '10 Mins',
        cook: '18 Mins',
        servings: '3 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'Golden pan-fried diced potatoes seasoned with garlic, herbs, salt, and black pepper.',
            [
                '500g firm potatoes cut into 1/2-inch cubes',
                '2 tbsp oil or butter, 2 minced garlic cloves, 1 tsp chopped herbs, salt, and pepper'
            ],
            [
                'Rinse cubed potatoes and pat dry.',
                'Cook in a skillet over medium-high heat until golden and crisp.',
                'Stir in garlic, herbs, salt, and pepper for the last 2 minutes.'
            ],
            'Serve hot; refrigerate leftovers up to 3 days and re-crisp in a pan.',
            'Dry potatoes thoroughly before frying so they crisp evenly.'
        )
    },
    'cinnamon-french-toast': {
        category: 'BREAKFAST • RECIPE',
        title: 'Cinnamon Vanilla French Toast',
        scientific: 'Pan-Seared • Warm Morning Classic',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=1200&q=80',
        caption: 'Golden pan-seared slices of bread dusted with cinnamon and served warm.',
        prep: '7 Mins',
        cook: '10 Mins',
        servings: '2 Servings',
        level: 'Beginner',
        content: buildFivePartContent(
            'Thick slices of bread dipped in spiced egg and milk, then pan-seared until golden.',
            [
                '4 thick bread slices',
                '2 eggs, 1/3 cup milk, 1/2 tsp cinnamon, 1/2 tsp vanilla, and 1 tbsp butter'
            ],
            [
                'Whisk eggs, milk, cinnamon, and vanilla in a shallow bowl.',
                'Dip bread slices briefly on each side.',
                'Cook in a buttered skillet over medium heat for 2–3 minutes per side until golden.'
            ],
            'Serve warm right away.',
            'Dip bread briefly so the center cooks through without getting soggy.'
        )
    },
    'banana-oat-waffles': {
        category: 'BREAKFAST • RECIPE',
        title: 'Banana & Oat Breakfast Waffles',
        scientific: 'Crisp & Tender • Morning Treat',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=1200&q=80',
        caption: 'Warm waffles made with ripe banana and oats for a hearty morning meal.',
        prep: '10 Mins',
        cook: '14 Mins',
        servings: '3 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'Hearty breakfast waffles made with ripe mashed banana, rolled oats, and warm spice.',
            [
                '1 ripe mashed banana and 1 cup rolled oats or flour',
                '1 egg, 3/4 cup milk, 1 tsp baking powder, 1/2 tsp cinnamon, and 1 tbsp oil'
            ],
            [
                'Combine mashed banana, egg, milk, and oil.',
                'Stir in oats or flour, baking powder, and cinnamon.',
                'Bake in a preheated waffle iron until golden and crisp.'
            ],
            'Serve warm with fruit or honey; refrigerate leftovers up to 3 days.',
            'Use ripe bananas with brown spots for natural sweetness.'
        )
    },
    'soft-scrambled-eggs': {
        category: 'BREAKFAST • RECIPE',
        title: 'Soft Scrambled Eggs & Chives',
        scientific: 'Gentle Stovetop • Creamy & Tender',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=1200&q=80',
        caption: 'Creamy soft-scrambled eggs finished with fresh chopped chives.',
        prep: '5 Mins',
        cook: '7 Mins',
        servings: '2 Servings',
        level: 'Beginner',
        content: buildFivePartContent(
            'Tender, creamy scrambled eggs cooked slowly over gentle heat and finished with fresh chives.',
            [
                '4 large eggs, whisked',
                '1.5 tbsp butter, 2 tbsp chopped fresh chives, salt, and black pepper'
            ],
            [
                'Melt butter in a non-stick pan over low heat.',
                'Pour in whisked eggs and stir slowly with a silicone spatula.',
                'Remove from heat just before fully set so residual heat finishes cooking, then stir in chives, salt, and pepper.'
            ],
            'Serve hot immediately.',
            'Low, steady heat prevents dry, overcooked egg curds.'
        )
    },
    'lemon-herb-chicken-skillet': {
        category: 'MAIN DISHES • RECIPE',
        title: 'Creamy Lemon & Herb Chicken Skillet',
        scientific: 'One-Skillet • Bright & Comforting',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1200&q=80',
        caption: 'Seared chicken fillets in a light lemon, garlic, and herb cream pan sauce.',
        prep: '12 Mins',
        cook: '22 Mins',
        servings: '3–4 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'Pan-seared chicken finished in a light lemon, garlic, and herb sauce.',
            [
                '500g boneless chicken breasts or thighs',
                '1.5 tbsp olive oil, 1 tbsp butter, 3 minced garlic cloves, and 1 tsp dried herbs',
                '1/2 cup broth, 1/3 cup light cream, 2 tbsp lemon juice, salt, pepper, and parsley'
            ],
            [
                'Season and sear chicken in olive oil for 4–5 minutes per side, then set aside.',
                'Melt butter, sauté garlic briefly, and add broth and lemon juice.',
                'Stir in cream, simmer gently 3 minutes, return chicken to warm through, and top with parsley.'
            ],
            'Serve warm with rice or greens; refrigerate leftovers up to 3 days.',
            'Simmer the cream sauce gently so it stays smooth.'
        )
    },
    'garlic-rosemary-chicken': {
        category: 'MAIN DISHES • RECIPE',
        title: 'Oven-Baked Garlic & Rosemary Chicken',
        scientific: 'Oven-Baked • Aromatic Dinner',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=1200&q=80',
        caption: 'Golden oven-baked chicken seasoned with garlic, rosemary, and olive oil.',
        prep: '10 Mins',
        cook: '30 Mins',
        servings: '3–4 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'Simple oven-baked chicken infused with garlic and rosemary for a flavorful family meal.',
            [
                '600g chicken pieces (thighs or drumsticks)',
                '2 tbsp olive oil, 3 smashed garlic cloves, 1 tbsp chopped rosemary, salt, and pepper'
            ],
            [
                'Toss chicken with olive oil, garlic, rosemary, salt, and pepper.',
                'Arrange on a baking tray and bake at 200°C (400°F) for 28–32 minutes until golden and cooked through.'
            ],
            'Serve warm and refrigerate leftovers up to 3 days.',
            'Pat chicken dry before oiling so the skin crisps nicely in the oven.'
        )
    },
    'garden-vegetable-fried-rice': {
        category: 'MAIN DISHES • RECIPE',
        title: 'Savory Garden Vegetable Fried Rice',
        scientific: 'Quick Wok • Weeknight Favorite',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=1200&q=80',
        caption: 'Stir-fried rice with colorful diced carrots, green peas, sweet peppers, egg, and aromatic spring onions.',
        prep: '10 Mins',
        cook: '12 Mins',
        servings: '3 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'This quick stovetop garden vegetable fried rice transforms leftover cooked rice and crisp diced vegetables into a balanced, savory weeknight meal in just over 20 minutes.',
            [
                '3 cups cooked, fully cooled jasmine or long-grain rice (preferably day-old)',
                '1.5 cups finely diced carrots, green peas, and red bell peppers',
                '2 large eggs, lightly beaten with a pinch of salt',
                '1.5 tbsp neutral cooking oil, 2 minced garlic cloves, 1.5 tbsp low-sodium soy sauce, 1/4 tsp white or black pepper, and 3 chopped spring onions'
            ],
            [
                'Heat 1 tbsp oil in a large wok or wide skillet over medium-high heat. Add minced garlic and diced carrots, stir-frying for 2 minutes until slightly tender, then add peas and bell peppers for 1 more minute.',
                'Push the vegetables to one side of the pan, pour the remaining 1/2 tbsp oil into the empty space, and scramble the beaten eggs until just set into soft pieces.',
                'Add the cooled rice, breaking up any clumps with a spatula, and toss together with the eggs and vegetables over high heat for 2–3 minutes.',
                'Drizzle soy sauce around the edges of the pan, season with pepper, fold in sliced spring onions, and toss for 1 final minute before serving.'
            ],
            'Serve hot immediately. Store leftovers in an airtight container in the refrigerator for up to 3 days and reheat in a skillet with 1 teaspoon of water.',
            'Always use cold, dry cooked rice rather than freshly steamed warm rice so the grains separate cleanly and toast without turning mushy.'
        )
    },
    'herb-chickpea-bowl': {
        category: 'MAIN DISHES • RECIPE',
        title: 'Herb Chickpea & Greens Dinner Bowl',
        scientific: 'Fresh & Filling • Quick Assembly',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80',
        caption: 'Seasoned chickpeas served over crisp greens and cucumber with lemon dressing.',
        prep: '10 Mins',
        cook: '5 Mins',
        servings: '2–3 Servings',
        level: 'Beginner',
        content: buildFivePartContent(
            'A fresh, filling dinner bowl combining warmed seasoned chickpeas, crisp greens, and lemon dressing.',
            [
                '1.5 cups cooked chickpeas, drained and rinsed',
                '3 cups mixed greens, 1/2 diced cucumber, and 1/2 cup cherry tomatoes',
                '2 tbsp olive oil, 1 tbsp lemon juice, 1/2 tsp cumin, salt, and pepper'
            ],
            [
                'Warm chickpeas with cumin, salt, and a drizzle of olive oil for 3–5 minutes.',
                'Whisk remaining olive oil and lemon juice into a light dressing.',
                'Arrange greens, cucumber, tomatoes, and warm chickpeas in bowls and drizzle dressing.'
            ],
            'Serve immediately; store dressed portions in the fridge up to 2 days.',
            'Drain chickpeas well so the bowl stays crisp and flavorful.'
        )
    },
    'baked-apple-oat-crumble': {
        category: 'DESSERTS • RECIPE',
        title: 'Spiced Baked Apple & Oat Crumble',
        scientific: 'Oven-Baked • Warm Fruit & Oat Topping',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=1200&q=80',
        caption: 'Warm cinnamon-baked apple slices topped with a crunchy rolled oat and brown sugar crumble.',
        prep: '15 Mins',
        cook: '30 Mins',
        servings: '4 Servings',
        level: 'Easy',
        content: buildFivePartContent(
            'Warm spiced apples baked beneath a crisp rolled oat and brown sugar crumble.',
            [
                '4 peeled, diced apples, 1 tbsp lemon juice, 2 tbsp sugar, and 3/4 tsp cinnamon',
                '3/4 cup rolled oats, 1/3 cup flour, 1/4 cup brown sugar, and 3 tbsp cold butter'
            ],
            [
                'Toss diced apples with lemon juice, sugar, and cinnamon and place in a baking dish.',
                'Rub cold butter into oats, flour, and brown sugar until crumbly.',
                'Scatter topping over apples and bake at 190°C (375°F) for 28–32 minutes until golden.'
            ],
            'Cool for 10 minutes before serving warm; store leftovers up to 3 days.',
            'Choose firm apples so they hold their shape during baking.'
        )
    },
    'classic-cocoa-fudge': {
        category: 'DESSERTS • RECIPE',
        title: 'Classic Cocoa Fudge Squares',
        scientific: 'Baked Treat • Rich & Chewy',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80',
        caption: 'Rich baked cocoa squares cut into neat dessert bars.',
        prep: '12 Mins',
        cook: '25 Mins',
        servings: '9 Squares',
        level: 'Easy',
        content: buildFivePartContent(
            'Rich, tender cocoa squares baked in a shallow pan and sliced into neat dessert bars.',
            [
                '3/4 cup flour, 1/3 cup cocoa powder, and 1/4 tsp salt',
                '1/2 cup melted butter, 3/4 cup sugar, 2 eggs, and 1 tsp vanilla extract'
            ],
            [
                'Whisk melted butter, sugar, eggs, and vanilla in a bowl.',
                'Fold in flour, cocoa powder, and salt until just combined.',
                'Spread into a lined square pan and bake at 175°C (350°F) for 22–25 minutes.'
            ],
            'Cool completely before slicing into squares; store covered up to 4 days.',
            'Do not over-bake so the squares stay moist and fudgy inside.'
        )
    },
    'lemon-berry-tartlets': {
        category: 'DESSERTS • RECIPE',
        title: 'Bright Lemon & Berry Tartlets',
        scientific: 'Crisp & Tangy • Fresh Fruit Finish',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?auto=format&fit=crop&w=1200&q=80',
        caption: 'Crisp tartlet shells filled with smooth lemon cream and fresh berries.',
        prep: '15 Mins',
        cook: '15 Mins',
        servings: '4 Tartlets',
        level: 'Moderate',
        content: buildFivePartContent(
            'Crisp mini tartlet shells filled with tangy lemon cream and fresh berries.',
            [
                '4 baked mini tartlet shells',
                '1/2 cup lemon curd or whipped lemon cream and 1 cup fresh berries'
            ],
            [
                'Spoon lemon cream or curd evenly into the cooled tartlet shells.',
                'Top with fresh berries just before serving.'
            ],
            'Serve chilled or at room temperature within 1 day.',
            'Add berries right before serving so the pastry stays crisp.'
        )
    },
    'banana-cinnamon-loaf': {
        category: 'DESSERTS • RECIPE',
        title: 'Warm Banana & Cinnamon Loaf',
        scientific: 'Oven-Baked • Moist & Aromatic',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=1200&q=80',
        caption: 'Sliced ripe banana and cinnamon loaf cake for afternoon tea.',
        prep: '15 Mins',
        cook: '40 Mins',
        servings: '8 Slices',
        level: 'Easy',
        content: buildFivePartContent(
            'A moist, fragrant banana loaf spiced with cinnamon for tea time or a light dessert.',
            [
                '3 ripe mashed bananas, 1/3 cup melted butter or oil, and 1/2 cup sugar',
                '1 egg, 1 tsp vanilla, 1.5 cups flour, 1 tsp baking soda, 1 tsp cinnamon, and pinch of salt'
            ],
            [
                'Mix mashed bananas, melted butter, sugar, egg, and vanilla.',
                'Stir in flour, baking soda, cinnamon, and salt until combined.',
                'Bake in a lined loaf pan at 175°C (350°F) for 38–42 minutes.'
            ],
            'Cool before slicing and keep wrapped at room temperature up to 3 days.',
            'Ripe bananas with plenty of spots give the best flavor and moisture.'
        )
    },
    'pineapple-ginger-spritzer': {
        category: 'DRINKS • RECIPE',
        title: 'Fresh Pineapple & Ginger Spritzer',
        scientific: 'Chilled • Tropical & Zesty',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1200&q=80',
        caption: 'Chilled pineapple and fresh ginger cooler topped with sparkling water over ice.',
        prep: '6 Mins',
        cook: '0 Mins',
        servings: '2 Glasses',
        level: 'Beginner',
        content: buildFivePartContent(
            'Chilled pineapple juice paired with fresh ginger and sparkling water.',
            [
                '1.5 cups chilled pineapple juice',
                '1 tsp freshly grated ginger, 1 tbsp lime juice, 1 cup sparkling water, and ice'
            ],
            [
                'Stir pineapple juice, grated ginger, and lime juice together.',
                'Pour over ice and top with chilled sparkling water.'
            ],
            'Serve immediately over ice.',
            'Pour sparkling water just before serving to keep it fizzy.'
        )
    },
    'spiced-chai-latte': {
        category: 'DRINKS • RECIPE',
        title: 'Spiced Cinnamon Chai Latte',
        scientific: 'Hot Drink • Aromatic & Creamy',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=1200&q=80',
        caption: 'Steaming spiced chai latte brewed with black tea, whole spices, and warm milk.',
        prep: '5 Mins',
        cook: '8 Mins',
        servings: '2 Mugs',
        level: 'Beginner',
        content: buildFivePartContent(
            'Aromatic spiced tea blended with cinnamon, warm spices, and milk.',
            [
                '1 cup water and 1 cup milk',
                '2 black tea bags or 2 tsp loose tea, 1/2 tsp cinnamon, pinch of cardamom, and sweetener'
            ],
            [
                'Simmer water with cinnamon and cardamom for 3 minutes, then steep tea 3 minutes.',
                'Add milk, warm gently, strain into mugs, and sweeten to taste.'
            ],
            'Serve hot immediately.',
            'Warm milk gently without boiling vigorously.'
        )
    },
    'berry-mint-iced-tea': {
        category: 'DRINKS • RECIPE',
        title: 'Chilled Berry & Mint Iced Tea',
        scientific: 'Cold Drink • Fruity & Refreshing',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&w=1200&q=80',
        caption: 'Chilled iced tea infused with crushed berries and fresh mint leaves over ice.',
        prep: '8 Mins',
        cook: '0 Mins',
        servings: '2–3 Glasses',
        level: 'Beginner',
        content: buildFivePartContent(
            'Chilled tea infused with lightly crushed berries and fresh mint leaves.',
            [
                '2.5 cups chilled brewed tea',
                '1/2 cup lightly crushed berries, 8–10 mint leaves, sweetener, and ice'
            ],
            [
                'Combine crushed berries, sweetener, mint leaves, and chilled tea.',
                'Chill for 15 minutes and pour over ice.'
            ],
            'Serve cold over ice; refrigerate leftovers up to 2 days.',
            'Chill brewed tea completely before adding ice.'
        )
    },
    'cucumber-lemon-fizz': {
        category: 'DRINKS • RECIPE',
        title: 'Cool Cucumber & Lemon Fizz',
        scientific: 'Chilled • Crisp & Light',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1200&q=80',
        caption: 'Crisp cucumber slices and lemon juice with cold sparkling water over ice.',
        prep: '5 Mins',
        cook: '0 Mins',
        servings: '2 Glasses',
        level: 'Beginner',
        content: buildFivePartContent(
            'A crisp, light refresher made with sliced cucumber, fresh lemon juice, and cold sparkling water.',
            [
                '1/2 thinly sliced cucumber and 2 tbsp fresh lemon juice',
                '2 cups cold sparkling water, pinch of salt or light sweetener, and ice'
            ],
            [
                'Place cucumber slices and lemon juice in glasses with ice.',
                'Top with cold sparkling water and stir gently.'
            ],
            'Serve immediately over ice.',
            'Use chilled cucumber and cold water for maximum refreshment.'
        )
    },
    'honey-lemon-tea': {
        category: 'DRINKS • RECIPE',
        title: 'Honey & Lemon Evening Tea',
        scientific: 'Hot Drink • Gentle & Soothing',
        meta: 'By The Culinary Times Editorial Kitchen | Tested Home Recipe',
        image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1200&q=80',
        caption: 'Warm mug of tea brightened with fresh lemon juice and honey.',
        prep: '4 Mins',
        cook: '6 Mins',
        servings: '2 Mugs',
        level: 'Beginner',
        content: buildFivePartContent(
            'A gentle warm drink combining steeped tea, fresh lemon juice, and honey.',
            [
                '2.5 cups hot water and 2 tea bags (herbal or black)',
                '1.5 tbsp fresh lemon juice and 1–2 tbsp honey'
            ],
            [
                'Steep tea in hot water for 5–6 minutes and remove tea bags.',
                'Stir in fresh lemon juice and honey and serve warm.'
            ],
            'Serve warm right away.',
            'Add lemon and honey after steeping so the flavor stays bright.'
        )
    }
};

// Comprehensive Policy & Info Pages required for Google AdSense review
const infoPages = {
    about: `
        <h2>About The Culinary Times</h2>
        <p><strong>The Culinary Times</strong> (<code>theculinarytimes.online</code>) is an independent digital food publication dedicated to practical home cooking, step-by-step kitchen guides, and reliable everyday recipes presented in a classic editorial format.</p>
        <h3>Our Editorial Approach</h3>
        <p>Every recipe featured on our site is structured around our 5-Part Kitchen Framework—covering dish overview, accessible pantry ingredients, clear step-by-step cooking methods, safe storage practices, and practical troubleshooting tips. Our goal is to help home cooks of every skill level prepare balanced meals with confidence.</p>
        <h3>Contact Our Kitchen Desk</h3>
        <p>We welcome reader questions, recipe feedback, and corrections. Use the <strong>Leave Comment</strong> button in the navigation bar or visit our Contact page to reach our editorial team directly.</p>
    `,
    privacy: `
        <h2>Privacy Policy</h2>
        <p><em>Last Updated: December 2026</em></p>
        <p>At <strong>The Culinary Times</strong> (<code>theculinarytimes.online</code>), the privacy of our visitors is a top priority. This Privacy Policy document outlines the types of information collected and recorded by The Culinary Times and how we use it.</p>
        <h3>Information You Voluntarily Provide</h3>
        <p>When you submit a private comment or recipe feedback through our comment form, we collect the name, email address, and message you enter solely for the purpose of reviewing your feedback and responding to your inquiry. We do not sell or rent your personal contact information to third parties.</p>
        <h3>Log Files, Cookies, and Advertising Partners</h3>
        <p>Like most standard websites, The Culinary Times follows standard procedures using log files and browser storage to remember basic site preferences. Third-party vendors, including <strong>Google</strong>, may use cookies (such as the DoubleClick cookie and Google AdSense advertising cookies) to serve advertisements based on a user's prior visits to <code>theculinarytimes.online</code> or other websites on the internet.</p>
        <p>Users may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>. You can also choose to disable cookies through your individual browser options.</p>
        <h3>Consent</h3>
        <p>By using our website, you hereby consent to our Privacy Policy and agree to its terms.</p>
    `,
    terms: `
        <h2>Terms of Use</h2>
        <p><em>Last Updated: December 2026</em></p>
        <p>Welcome to <strong>The Culinary Times</strong> (<code>theculinarytimes.online</code>). By accessing and browsing this website, you agree to comply with and be bound by the following terms and conditions of use.</p>
        <h3>1. Intellectual Property & Content Usage</h3>
        <p>All original recipe instructions, editorial articles, layout structure, and kitchen notes published on The Culinary Times are intended for personal, non-commercial home cooking and educational use. Republishing full articles or scraping site content without prior written permission is prohibited.</p>
        <h3>2. Culinary & Nutritional Disclaimer</h3>
        <p>Recipes, preparation times, and cooking temperatures are provided as general culinary guidance. Always follow safe food-handling practices, verify internal cooking temperatures for meats and poultry, and check individual ingredients for personal food allergies or dietary restrictions.</p>
        <h3>3. Reader Submissions</h3>
        <p>Messages submitted via our comment form must be respectful, lawful, and free of spam or malicious links.</p>
    `,
    contact: `
        <h2>Contact Us</h2>
        <p>Have a question about one of our recipes, need a substitution tip, or want to report a technical issue on <strong>The Culinary Times</strong> (<code>theculinarytimes.online</code>)? We would love to hear from you.</p>
        <h3>How to Reach Us</h3>
        <ul>
            <li><strong>Direct Editorial Email:</strong> rishadamith27@gmail.com</li>
            <li><strong>Instant Reader Feedback Form:</strong> Click the <strong>Leave Comment</strong> button in the top menu to send a direct message to our editorial inbox.</li>
        </ul>
        <p>We review all incoming messages and strive to respond to reader inquiries within 24–48 business hours.</p>
    `
};

const categoryLabels = {
    all: { heading: 'Recipe Directory', subtext: 'CLICK ANY DISH FOR FULL RECIPE' },
    breakfast: { heading: 'Breakfast Recipes', subtext: 'MORNING MEALS & QUICK STARTS' },
    mains: { heading: 'Main Dish Recipes', subtext: 'HEARTY PLATES & EVERYDAY DINNERS' },
    desserts: { heading: 'Dessert Recipes', subtext: 'BAKED SWEETS & TEA-TIME TREATS' },
    drinks: { heading: 'Drinks & Infusions', subtext: 'CHILLED COOLERS & WARM DRINKS' }
};

function updateDirectoryDisplay() {
    const gridEl = document.getElementById('recipe-directory-grid');
    const directoryCards = Array.from(document.querySelectorAll('#recipe-directory-grid .plant-card'));
    const paginationEl = document.getElementById('directory-pagination');
    const subtextEl = document.getElementById('directory-subtext');
    const pageStatusEl = document.getElementById('directory-page-status');
    const prevBtn = document.getElementById('prev-directory-page-btn');
    const nextBtn = document.getElementById('next-directory-page-btn');
    const page1Btn = document.getElementById('page-1-btn');
    const page2Btn = document.getElementById('page-2-btn');
    const page3Btn = document.getElementById('page-3-btn');

    if (currentActiveCategory !== 'all') {
        if (gridEl) gridEl.classList.add('category-four-grid');

        const matchingCards = directoryCards.filter(
            card => card.getAttribute('data-category') === currentActiveCategory
        );

        directoryCards.forEach(card => {
            const matchIndex = matchingCards.indexOf(card);
            card.style.display = (matchIndex !== -1 && matchIndex < CATEGORY_MAX_CARDS) ? '' : 'none';
        });

        if (paginationEl) paginationEl.style.display = 'none';
        if (subtextEl && categoryLabels[currentActiveCategory]) {
            subtextEl.textContent = categoryLabels[currentActiveCategory].subtext;
        }
        return;
    }

    if (gridEl) gridEl.classList.remove('category-four-grid');

    const totalPages = Math.max(1, Math.ceil(directoryCards.length / CARDS_PER_PAGE));
    if (currentDirectoryPage > totalPages) currentDirectoryPage = totalPages;
    if (currentDirectoryPage < 1) currentDirectoryPage = 1;

    const startIndex = (currentDirectoryPage - 1) * CARDS_PER_PAGE;
    const endIndex = startIndex + CARDS_PER_PAGE;

    directoryCards.forEach((card, index) => {
        card.style.display = (index >= startIndex && index < endIndex) ? '' : 'none';
    });

    if (paginationEl) paginationEl.style.display = totalPages > 1 ? 'flex' : 'none';
    if (subtextEl) {
        subtextEl.textContent = 'PAGE ' + currentDirectoryPage + ' OF ' + totalPages + ' • CLICK ANY DISH FOR FULL RECIPE';
    }
    if (pageStatusEl) {
        pageStatusEl.textContent = 'Page ' + currentDirectoryPage + ' of ' + totalPages;
    }
    if (prevBtn) {
        prevBtn.disabled = currentDirectoryPage === 1;
        prevBtn.onclick = function () { changeDirectoryPage(currentDirectoryPage - 1); };
    }
    if (nextBtn) {
        nextBtn.disabled = currentDirectoryPage === totalPages;
        nextBtn.onclick = function () { changeDirectoryPage(currentDirectoryPage + 1); };
    }
    if (page1Btn) page1Btn.classList.toggle('active-page', currentDirectoryPage === 1);
    if (page2Btn) page2Btn.classList.toggle('active-page', currentDirectoryPage === 2);
    if (page3Btn) page3Btn.classList.toggle('active-page', currentDirectoryPage === 3);
}

function changeDirectoryPage(pageNumber) {
    currentActiveCategory = 'all';
    currentDirectoryPage = pageNumber;
    updateDirectoryDisplay();
    const grid = document.getElementById('recipe-directory-grid');
    if (grid) {
        grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function hideAllViews() {
    ['home-view', 'article-page-view', 'info-page-view'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });
}

function openFullPage(recipeId) {
    const data = recipeDatabase[recipeId];
    if (!data) return;

    currentActiveRecipeId = recipeId;
    document.getElementById('detail-category').textContent = data.category;
    document.getElementById('detail-title').textContent = data.title;
    document.getElementById('detail-scientific').textContent = data.scientific;
    document.getElementById('detail-meta').textContent = data.meta;

    const detailImg = document.getElementById('detail-image');
    detailImg.onerror = function () {
        if (this.src !== FALLBACK_RECIPE_IMAGE) {
            this.src = FALLBACK_RECIPE_IMAGE;
        }
    };
    detailImg.src = data.image;
    detailImg.alt = data.title;

    document.getElementById('detail-caption').textContent = data.caption;
    document.getElementById('spec-prep').textContent = data.prep;
    document.getElementById('spec-cook').textContent = data.cook;
    document.getElementById('spec-servings').textContent = data.servings;
    document.getElementById('spec-level').textContent = data.level;
    document.getElementById('detail-body').innerHTML = data.content;

    hideAllViews();
    document.getElementById('article-page-view').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openInfoPage(pageKey) {
    const htmlContent = infoPages[pageKey];
    if (!htmlContent) return;
    document.getElementById('info-page-content').innerHTML = htmlContent;
    hideAllViews();
    document.getElementById('info-page-view').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showHomePage() {
    hideAllViews();
    const home = document.getElementById('home-view');
    if (home) home.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function filterCategory(category, btn) {
    showHomePage();
    document.querySelectorAll('#category-nav button').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    currentActiveCategory = category;
    if (category === 'all') {
        currentDirectoryPage = 1;
    }

    const editorialGrid = document.getElementById('front-editorial-grid');
    const headingEl = document.getElementById('directory-heading');

    if (editorialGrid) {
        editorialGrid.style.display = category === 'all' ? '' : 'none';
    }
    if (headingEl && categoryLabels[category]) {
        headingEl.textContent = categoryLabels[category].heading;
    }

    updateDirectoryDisplay();
}

function saveCommentForViewingPage(entry) {
    try {
        const raw = localStorage.getItem(SHARED_COMMENTS_KEY);
        const list = raw ? JSON.parse(raw) : [];
        list.unshift(entry);
        localStorage.setItem(SHARED_COMMENTS_KEY, JSON.stringify(list));
    } catch (e) {
        // Ignore storage errors
    }
}

function openCommentPopup(preselectRecipeId) {
    const overlay = document.getElementById('comment-popup-overlay');
    const selectEl = document.getElementById('popup-comment-recipe');
    if (!overlay) return;

    if (selectEl && preselectRecipeId && recipeDatabase[preselectRecipeId]) {
        selectEl.value = preselectRecipeId;
    }

    overlay.style.display = 'flex';
}

function closeCommentPopup() {
    const overlay = document.getElementById('comment-popup-overlay');
    if (overlay) overlay.style.display = 'none';
}

function sendCommentPrivatelyToOwner(entry, statusEl, inputsToClear, submitBtn) {
    saveCommentForViewingPage(entry);

    const hasCloudUrl = APPS_SCRIPT_URL && APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL';
    if (!hasCloudUrl) {
        inputsToClear.forEach(function (inp) { inp.value = ''; });
        if (submitBtn) submitBtn.disabled = false;
        if (statusEl) {
            statusEl.textContent = 'Thank you! Your comment has been submitted.';
            setTimeout(function () {
                statusEl.textContent = '';
                closeCommentPopup();
            }, 1100);
        }
        return;
    }

    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) statusEl.textContent = 'Sending...';

    fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
            recipe: entry.recipeTitle,
            name: entry.name,
            email: entry.email,
            page: document.title + ' — ' + entry.recipeTitle,
            comment: entry.comment,
            date: entry.date
        })
    })
    .then(function () {
        inputsToClear.forEach(function (inp) { inp.value = ''; });
        if (submitBtn) submitBtn.disabled = false;
        if (statusEl) {
            statusEl.textContent = 'Thank you! Your comment has been sent.';
            setTimeout(function () {
                statusEl.textContent = '';
                closeCommentPopup();
            }, 1100);
        }
    })
    .catch(function () {
        if (submitBtn) submitBtn.disabled = false;
        if (statusEl) {
            statusEl.textContent = 'Could not send comment. Please try again.';
        }
    });
}

function initCommentPopup() {
    const selectEl = document.getElementById('popup-comment-recipe');
    if (selectEl) {
        selectEl.innerHTML = Object.keys(recipeDatabase).map(function (key) {
            return '<option value="' + key + '">' + recipeDatabase[key].title + '</option>';
        }).join('');
    }

    const overlay = document.getElementById('comment-popup-overlay');
    const closeBtn = document.getElementById('close-comment-popup-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeCommentPopup);
    if (overlay) {
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) closeCommentPopup();
        });
    }

    const form = document.getElementById('popup-comment-form');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            const recipeSelect = document.getElementById('popup-comment-recipe');
            const nameInput = document.getElementById('popup-comment-name');
            const emailInput = document.getElementById('popup-comment-email');
            const textInput = document.getElementById('popup-comment-text');
            const statusEl = document.getElementById('popup-comment-status');

            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const comment = textInput.value.trim();
            const recipeId = recipeSelect ? recipeSelect.value : 'herb-chicken-bowl';
            const recipeTitle = recipeDatabase[recipeId] ? recipeDatabase[recipeId].title : recipeId;

            if (!name || !email || !comment) return;

            const entry = {
                id: 'cmt_' + Date.now(),
                recipeId: recipeId,
                recipeTitle: recipeTitle,
                name: name,
                email: email,
                comment: comment,
                date: new Date().toLocaleString()
            };

            sendCommentPrivatelyToOwner(entry, statusEl, [nameInput, emailInput, textInput], submitBtn);
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeCommentPopup();
    });
}

function initImageLightbox() {
    const overlay = document.getElementById('photo-lightbox-overlay');
    const closeBtn = document.getElementById('lightbox-close-btn');
    const enlargedImg = document.getElementById('lightbox-enlarged-img');
    const captionText = document.getElementById('lightbox-caption');
    if (!overlay || !closeBtn || !enlargedImg || !captionText) return;

    function closeLightbox() {
        overlay.style.display = 'none';
        enlargedImg.src = '';
    }

    closeBtn.addEventListener('click', closeLightbox);
    overlay.addEventListener('click', function (e) {
        if (e.target === overlay) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && overlay.style.display === 'flex') closeLightbox();
    });

    document.addEventListener('click', function (e) {
        const clickedImg = e.target.closest('.container img');
        if (!clickedImg || !clickedImg.src) return;
        enlargedImg.src = clickedImg.src.replace(/w=\d+/, 'w=1400');
        enlargedImg.alt = clickedImg.alt || 'Enlarged photo';
        captionText.textContent = clickedImg.alt || '';
        overlay.style.display = 'flex';
    });
}

function initImageFallbacks() {
    document.querySelectorAll('.container img').forEach(function (img) {
        img.addEventListener('error', function () {
            if (this.src !== FALLBACK_RECIPE_IMAGE) {
                this.src = FALLBACK_RECIPE_IMAGE;
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', function () {
    updateDirectoryDisplay();
    initCommentPopup();
    initImageLightbox();
    initImageFallbacks();
});
