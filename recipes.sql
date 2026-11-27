-- Thai Recipe Book: run this in DBeaver on your TiDB Cloud database

CREATE TABLE `recipes` (
  `id` int(11) PRIMARY KEY AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `cook_time` int(11) NOT NULL,          -- minutes
  `level` varchar(20) NOT NULL,          -- Easy / Medium / Hard
  `description` text NOT NULL,
  `ingredients` text NOT NULL,           -- one ingredient per line
  `steps` text NOT NULL,                 -- one step per line
  `image` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tip: replace the image links with real food photos you find online
-- (right-click a photo > Copy image address).

INSERT INTO `recipes` (`name`, `cook_time`, `level`, `description`, `ingredients`, `steps`, `image`) VALUES
('Pad Thai', 25, 'Medium',
 'Stir-fried rice noodles with egg, tofu, shrimp and a sweet-sour tamarind sauce.',
 '200 g rice noodles\n6 shrimp\n1 egg\n50 g firm tofu\n3 tbsp tamarind paste\n2 tbsp fish sauce\n2 tbsp palm sugar\nBean sprouts, peanuts, lime',
 'Soak the noodles in warm water for 20 minutes.\nMix tamarind, fish sauce and sugar to make the sauce.\nFry tofu and shrimp in oil, then push to the side.\nScramble the egg in the pan.\nAdd noodles and sauce, stir-fry until soft.\nAdd bean sprouts, top with peanuts and lime.',
 'https://placehold.co/600x400/F28C28/FFFFFF.png?text=Pad+Thai'),

('Tom Yum Goong', 20, 'Easy',
 'Hot and sour shrimp soup with lemongrass, galangal and lime leaves.',
 '8 shrimp\n3 cups water\n2 stalks lemongrass\n5 slices galangal\n4 kaffir lime leaves\n100 g mushrooms\n3 tbsp fish sauce\n3 tbsp lime juice\nChilies to taste',
 'Boil the water with lemongrass, galangal and lime leaves.\nAdd mushrooms and cook for 3 minutes.\nAdd shrimp and cook until pink.\nTurn off the heat, add fish sauce, lime juice and chilies.\nServe hot.',
 'https://placehold.co/600x400/D62828/FFFFFF.png?text=Tom+Yum'),

('Green Curry', 35, 'Medium',
 'Creamy coconut curry with chicken, Thai eggplant and sweet basil.',
 '300 g chicken\n2 tbsp green curry paste\n400 ml coconut milk\n4 Thai eggplants\n1 tbsp fish sauce\n1 tsp palm sugar\nThai sweet basil',
 'Fry the curry paste with a little coconut milk until fragrant.\nAdd chicken and cook until white.\nPour in the rest of the coconut milk and bring to a boil.\nAdd eggplant and cook for 10 minutes.\nSeason with fish sauce and sugar.\nAdd basil and serve with rice.',
 'https://placehold.co/600x400/2D6A4F/FFFFFF.png?text=Green+Curry'),

('Som Tam', 15, 'Easy',
 'Spicy green papaya salad pounded with lime, fish sauce and peanuts.',
 '2 cups shredded green papaya\n2 cloves garlic\n2 chilies\n5 cherry tomatoes\n2 long beans\n2 tbsp fish sauce\n2 tbsp lime juice\n1 tbsp palm sugar\nRoasted peanuts',
 'Pound garlic and chilies in a mortar.\nAdd long beans and tomatoes, pound lightly.\nAdd fish sauce, lime juice and sugar.\nAdd papaya and mix while pounding gently.\nTop with peanuts.',
 'https://placehold.co/600x400/7CB342/FFFFFF.png?text=Som+Tam'),

('Pad Kra Pao', 15, 'Easy',
 'Stir-fried minced pork with holy basil, served on rice with a fried egg.',
 '200 g minced pork\n3 cloves garlic\n3 chilies\n1 tbsp oyster sauce\n1 tbsp soy sauce\n1 tsp sugar\n1 cup holy basil\n1 egg\nRice',
 'Pound garlic and chilies.\nFry them in oil until fragrant.\nAdd pork and stir-fry until cooked.\nAdd oyster sauce, soy sauce and sugar.\nAdd basil and stir quickly.\nServe on rice with a fried egg.',
 'https://placehold.co/600x400/8D5524/FFFFFF.png?text=Pad+Kra+Pao'),

('Massaman Curry', 90, 'Hard',
 'Rich, mild curry with beef, potatoes and peanuts.',
 '400 g beef\n3 tbsp massaman curry paste\n400 ml coconut milk\n2 potatoes\n1 onion\n2 tbsp tamarind paste\n2 tbsp palm sugar\n2 tbsp fish sauce\nRoasted peanuts',
 'Simmer beef in half the coconut milk for 1 hour.\nFry curry paste in a separate pan until fragrant.\nAdd the paste to the beef.\nAdd potatoes, onion and the rest of the coconut milk.\nSeason with tamarind, sugar and fish sauce.\nCook until potatoes are soft, add peanuts.',
 'https://placehold.co/600x400/B5651D/FFFFFF.png?text=Massaman'),

('Mango Sticky Rice', 40, 'Medium',
 'Sweet sticky rice with coconut cream and fresh ripe mango.',
 '1 cup sticky rice\n1 cup coconut milk\n3 tbsp sugar\n1/2 tsp salt\n1 ripe mango\nToasted sesame or mung beans',
 'Soak sticky rice for 4 hours, then steam for 25 minutes.\nWarm coconut milk with sugar and salt.\nMix most of the coconut milk into the hot rice, rest 15 minutes.\nSlice the mango.\nServe rice with mango, pour the remaining coconut milk on top.',
 'https://placehold.co/600x400/E9B000/FFFFFF.png?text=Mango+Sticky+Rice'),

('Khao Pad', 15, 'Easy',
 'Thai fried rice with egg, onion and your choice of meat.',
 '2 cups cooked rice\n100 g chicken or pork\n1 egg\n1/2 onion\n2 cloves garlic\n1 tbsp soy sauce\n1 tbsp fish sauce\nCucumber, lime, spring onion',
 'Fry garlic until fragrant.\nAdd meat and cook through.\nAdd onion, then scramble the egg in the pan.\nAdd rice and break up any lumps.\nSeason with soy sauce and fish sauce.\nServe with cucumber and lime.',
 'https://placehold.co/600x400/C8A165/FFFFFF.png?text=Khao+Pad');
