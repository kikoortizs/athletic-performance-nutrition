const uefa = 'Collins et al. · UEFA expert group statement · Br J Sports Med, 2021'
export const slides = [
  ['Portada', 'Tu rendimiento no es casualidad, es nutrición', 'PERFORMANCE NUTRITIONIST', uefa],
  ['Los 3 números', 'Los 3 números que mandan', 'GUÍA DE RENDIMIENTO', 'Collins et al. 2021 · Morton et al. 2018 · ACSM 2007'],
  ['Hidratos', 'Hidratos según la carga', 'EL COMBUSTIBLE', 'Collins et al. 2021 · Impey et al. 2018'],
  ['Desayuno', 'Desayuno', 'PRIMERA COMIDA', uefa],
  ['Ideas de desayuno', 'Ideas de desayuno', 'DEL PLATO AL CAMPO', 'Opciones de Desayuno'],
  ['Comida', 'Proteína en cada comida', 'COMIDA', 'Areta et al. 2013 · Mamerow et al. 2014'],
  ['Ideas de comida', 'Ideas de comida', 'POST-PARTIDO', ''],
  ['Cena', 'Recuperación nocturna', 'CENA', 'Res et al. 2012 · Trommelen y van Loon 2016 · Collins et al. 2021'],
  ['Ideas de cena', 'Ideas de cena', 'EARN YOUR CARBS', ''],
  ['Día de partido / Competición', 'Día de partido / Competición', 'DE MD-1 A LA RECUPERACIÓN', uefa + ' · Guía de avituallamientos'],
  ['Hidratación', 'Hidratación con números', 'REPÓN LO QUE PIERDES', 'ACSM · Sawka et al. 2007 · Collins et al. 2021'],
  ['Suplementos', 'Suplementos: lo que funciona', 'SEMÁFORO DE EVIDENCIA', 'ISSN · Kreider et al. 2017 · Guest et al. 2021 · Collins et al. 2021'],
  ['Come suficiente', 'Come suficiente', 'DISPONIBILIDAD ENERGÉTICA', 'Consenso del COI sobre REDs · Mountjoy et al. 2023'],
  ['Sueño', 'Descanso y sueño', 'RECUPERACIÓN', 'Mah et al. 2011 · von Rosen et al. 2017'],
  ['Chuleta final', 'Los 5 números que importan', 'CHULETA FINAL', 'Collins et al. 2021 · Morton et al. 2018 · ACSM 2007 · Mah et al. 2011'],
  ['Comidas ricas en hidratos', 'Comidas ricas en hidratos', 'OBJETIVOS Y EJEMPLOS', 'Collins et al. 2021 · Opciones de Desayuno'],
]

export const carbMeals = [
  {
    name: 'Desayuno',
    dishes: [
      ['Porridge de avena y fruta', 'Partido', 'porridge'],
      ['Tortitas de avena con yogur y fresas', 'Carga', 'pancakes'],
      ['Tostada de aguacate y huevo', 'Suave', 'avocado'],
      ['Tortilla de patata con pan y tomate', 'Carga', 'tortilla-pan-tomate'],
    ],
  },
  {
    name: 'Snack de media tarde',
    dishes: [
      ['Dátiles con jamón y sal', 'Partido', 'datiles-jamon'],
      ['Bolitas de arroz con miel', 'Partido', 'bolitas-arroz-miel'],
      ['Sándwich de Nutella o mermelada', 'Carga', 'sandwich-mermelada'],
      ['Dátiles rellenos de crema de cacahuete', 'Carga', 'datiles-cacahuete'],
    ],
  },
  {
    name: 'Comida',
    dishes: [
      ['Sushi', 'Partido', 'sushi'],
      ['Noodles de pollo teriyaki', 'Carga', 'noodles-pollo-teriyaki'],
      ['Tacos de pollo', 'Carga', 'tacos'],
      ['Burrito', 'Carga', 'burrito'],
    ],
  },
  {
    name: 'Cena',
    dishes: [
      ['Pizza', 'Partido', 'pizza'],
      ['Gyozas', 'Partido', 'gyozas'],
      ['Empanadilla en airfryer', 'Partido', 'empanadilla'],
      ['Pan de plátano · dulce post-partido', 'Partido', 'pan-platano'],
    ],
  },
] as const

export const loads = [
  {name: 'Día suave', low: 3, high: 5, note: 'Para sesiones ligeras o trabajo de recuperación.'},
  {name: 'Día de carga', low: 5, high: 7, note: 'Para entrenamientos exigentes y jornadas de mayor volumen.'},
  {name: 'Día de partido', low: 6, high: 8, note: 'Aplica también el día anterior y el posterior al partido.'},
]

export const moments = ['MD-1', '3–4 h antes', '2–3 h antes', 'Durante', 'Descanso', '0–4 h después', 'Antes de dormir']
export const snacks = [
  ['Durante y descanso', [
    ['Geles', 'geles'],
    ['Dátiles con jamón y sal', 'datiles-jamon'],
    ['Dátiles con salmón ahumado', 'datiles-salmon'],
    ['Bolitas de arroz con miel', 'bolitas-arroz-miel'],
    ['Sándwiches de Nutella, mermelada o membrillo', 'sandwich-mermelada'],
    ['Potitos y purés de fruta', 'potitos-fruta'],
    ['Gominolas', 'gominolas'],
    ['Hidrogel', 'hidrogel'],
    ['Sushi', 'sushi'],
  ]],
  ['Caseros para carga', [
    ['Pastel de arroz', 'pastel-arroz'],
    ['Brownie', 'brownie'],
    ['Trufas', 'trufas'],
    ['Barritas crujientes', 'barritas-crujientes'],
    ['Dátiles rellenos de crema de cacahuete', 'datiles-cacahuete'],
    ['Banana rolls', 'banana-rolls'],
  ]],
] as const

// Las cifras corresponden a raciones orientativas, porque los PDF no fijan gramajes completos.
export type Dish = [name: string, day: string, carbs: number, protein: number, portion: string, photo?: string]
export const sweetBreakfast: Dish[] = [
  ['Porridge de avena y fruta', 'Partido', 90, 20, '80 g de avena, plátano, 50 g de arándanos, leche y miel', 'porridge'],
  ['Tortitas de avena con yogur y fresas', 'Carga', 75, 25, '75 g de avena, 1 huevo, 125 g de yogur, fresas y miel', 'pancakes'],
  ['Bagel de crema de cacahuete', 'Partido', 85, 18, '1 bagel, plátano, 20 g de crema de cacahuete, chía y miel', 'bagel-cacahuete'],
  ['Bol de yogur, granola y kiwi', 'Carga', 65, 20, '200 g de yogur, 75 g de granola, kiwi, frambuesas y semillas', 'yogur-kiwi'],
  ['Banana bread casero', 'Carga', 55, 10, '1 porción de 130 g de bizcocho de avena, nueces y chocolate', 'pan-platano'],
  ['Tortitas de arroz con ricotta y fresas', 'Suave', 40, 12, '4 tortitas, 90 g de ricotta, fresas y miel', 'tortitas-arroz-ricotta'],
  ['Dorayakis de anko y fresas', 'Carga', 75, 12, '2 dorayakis de anko y 80 g de fresas', 'dorayaki'],
  ['Melonpan con yogur y frambuesas', 'Carga', 80, 15, '1 melonpan, 150 g de yogur, frambuesas y miel', 'melonpan'],
  ['Gofres de avena con mango y arándanos', 'Partido', 90, 23, '2 gofres de avena, 125 g de yogur, mango, arándanos y miel', 'waffles'],
]
export const saltyBreakfast: Dish[] = [
  ['Tostada de aguacate y huevo', 'Suave', 45, 22, '100 g de pan integral, ½ aguacate y 2 huevos', 'avocado'],
  ['Tostadas de revuelto y salmón', 'Suave', 45, 32, '100 g de pan integral, 2 huevos y 60 g de salmón ahumado', 'tostada-revuelto-salmon'],
  ['Tostada de tomate y jamón', 'Carga', 65, 27, '130 g de pan rústico, tomate, AOVE y 50 g de jamón', 'tostada-tomate-jamon'],
  ['Tortilla de patata con pan y tomate', 'Carga', 70, 21, '180 g de tortilla, 90 g de pan y tomate rallado', 'tortilla-pan-tomate'],
  ['Tostada de cottage + batido', 'Carga', 72, 30, '100 g de pan, 150 g de cottage y batido de frutos rojos con leche y chía', 'tostada-cottage-batido'],
  ['Tostada de pavo y queso fresco', 'Suave', 46, 35, '100 g de pan, 70 g de pavo, 60 g de queso fresco y AOVE', 'tostada-pavo-queso'],
  ['Tamagoyaki con pan integral y tomates cherry', 'Suave', 45, 22, '100 g de pan integral, tortilla de 2 huevos con sésamo y tomates', 'tamagoyaki'],
]
export const meals: Dish[] = [
  ['Sushi', 'Post-partido', 90, 26, '12 piezas de maki y nigiri', 'sushi'],
  ['Tacos de pollo o ternera', 'Carga', 65, 36, '4 tortillas, 100 g de pollo o ternera y pico de gallo', 'tacos'],
  ['Hamburguesa con patatas en airfryer', 'Post-partido', 95, 40, '1 pan, 130 g de carne magra y 300 g de patata', 'burger'],
  ['Noodles de pollo teriyaki', 'Post-partido', 95, 36, '100 g de fideos de arroz secos, 100 g de pollo, verduras y teriyaki', 'noodles-pollo-teriyaki'],
  ['Tortilla de patata cocida', 'Carga', 50, 25, '300 g de patata y 3 huevos', 'tortilla-patata'],
  ['Kebab', 'Carga', 65, 35, '1 pita grande, 100 g de pollo, ensalada y salsa de yogur', 'kebab'],
  ['Mac and cheese ligero', 'Post-partido', 90, 31, '100 g de pasta seca, 120 g de calabaza y 70 g de queso ligero', 'mac-cheese'],
  ['Lasaña ligera', 'Post-partido', 77, 36, '85 g de pasta seca, 100 g de relleno magro y bechamel desnatada', 'lasana'],
  ['Patatas cheese fries', 'Post-partido', 68, 30, '380 g de patatas, 50 g de queso ligero, 40 g de jamón y AOVE', 'cheese-fries'],
  ['Pizza', 'Post-partido', 93, 40, '150 g de masa, tomate, mozzarella, verduras y pollo', 'pizza'],
  ['Gyozas', 'Carga', 65, 30, '10 piezas con papel de arroz, carne magra y cebolleta', 'gyozas'],
  ['Burrito', 'Post-partido', 92, 38, '1 tortilla grande, 180 g de arroz cocido, pollo y verduras', 'burrito'],
  ['Empanada o empanadilla en airfryer', 'Carga', 65, 32, '1 porción con 120 g de masa, sofrito y 90 g de atún', 'empanadilla'],
]
export const desserts: Dish[] = [
  ['Gofres', 'Post-partido', 75, 30, '2 gofres de harina de arroz, plátano, leche y aislado', 'waffles'],
  ['Donuts', 'Post-partido', 60, 25, '2 donuts caseros de avena, huevo y aislado', 'donuts'],
  ['Tortitas con frutos del bosque', 'Post-partido', 65, 30, 'Una ración con plátano, huevo, leche, frutos del bosque y aislado', 'pancakes'],
  ['Pan de plátano', 'Post-partido', 60, 11, '1 porción de 140 g con avena y leche desnatada', 'pan-platano'],
  ['Arroz con leche', 'Post-partido', 75, 12, 'Una ración con 70 g de arroz seco, 200 ml de leche desnatada y azúcar', 'arroz-leche'],
  ['Pan de leche', 'Post-partido', 50, 22, '2 panecillos de leche en polvo desnatada, huevo y chocolate', 'pan-leche'],
  ['Helado de plátano', 'Post-partido', 50, 2, '2 plátanos congelados triturados', 'helado-platano'],
  ['Tortitas de plátano y avena', 'Post-partido', 82, 15, '70 g de avena, 1 plátano y 150 ml de leche desnatada', 'pancakes'],
  ['Crepes', 'Post-partido', 75, 16, '3 crepes de harina de arroz, huevo, leche y azúcar', 'crepes'],
  ['Tortitas japonesas', 'Post-partido', 72, 21, '3 tortitas de avena, plátano, leche y huevo', 'tortitas-japonesas'],
  ['Galletas de plátano, avena y coco', 'Post-partido', 52, 8, '4 galletas caseras de unos 25 g cada una', 'galletas-platano'],
  ['Tostadas francesas', 'Post-partido', 80, 26, '120 g de pan, huevo, leche, yogur y frutos rojos', 'tostadas-francesas'],
]
