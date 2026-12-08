export interface SeedCategory {
  name: string;
  image: string;
}

export interface SeedSubCategory {
  name: string;
  category: string;
}

export interface SeedBrand {
  name: string;
  image: string;
}

export interface SeedColor {
  name: string;
  hexCode: string;
}

export interface SeedProduct {
  title: string;
  description: string;
  price: number;
  priceAfterDiscount?: number;
  stock: number;
  sold: number;
  category: string;
  subcategories: string[];
  brand: string;
  colors: string[];
  sizes: string[];
  imageCover: string;
  images: string[];
}

export interface SeedCoupon {
  name: string;
  discount: number;
  expire: string;
}

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=900&auto=format&fit=crop&q=80`;

const dj = (path: string) =>
  `https://cdn.dummyjson.com/product-images/${path}`;

// 100% Men's British Heritage / Smart-Casual Store (Fred Perry–inspired style, original copy & royalty-free photos)
export const CATEGORIES: SeedCategory[] = [
  { name: 'Tops & Polos', image: u('1586363104862-3a5e2ab60d99') },
  { name: 'Outerwear & Knitwear', image: u('1593030761757-71fae45fa0e7') },
  { name: 'Bottoms & Footwear', image: u('1525966222134-fcfa99b8ae77') },
  { name: 'Accessories', image: u('1490114538077-0a7f8cb49891') }
];

// Subcategory names are globally unique because subCategorySchema.name has unique: true (max 32 chars)
export const SUBCATEGORIES: SeedSubCategory[] = [
  // Tops & Polos (5)
  { name: 'Twin-Tipped Polos', category: 'Tops & Polos' },
  { name: 'Pique & Classic Polos', category: 'Tops & Polos' },
  { name: 'Crest & Basic T-Shirts', category: 'Tops & Polos' },
  { name: 'Oxford Button-Down Shirts', category: 'Tops & Polos' },
  { name: 'Tartan & Flannel Shirts', category: 'Tops & Polos' },

  // Outerwear & Knitwear (6)
  { name: 'Harrington & Bomber Jackets', category: 'Outerwear & Knitwear' },
  { name: 'Track & Zip Jackets', category: 'Outerwear & Knitwear' },
  { name: 'Leather & Denim Jackets', category: 'Outerwear & Knitwear' },
  { name: 'Tailored Blazers', category: 'Outerwear & Knitwear' },
  { name: 'Sweatshirts & Hoodies', category: 'Outerwear & Knitwear' },
  { name: 'Knitwear & Jumpers', category: 'Outerwear & Knitwear' },

  // Bottoms & Footwear (5)
  { name: 'Slim Chino Trousers', category: 'Bottoms & Footwear' },
  { name: 'Tailored Trousers', category: 'Bottoms & Footwear' },
  { name: 'Selvedge Denim Jeans', category: 'Bottoms & Footwear' },
  { name: 'Court & Tennis Sneakers', category: 'Bottoms & Footwear' },
  { name: 'Terrace & Retro Trainers', category: 'Bottoms & Footwear' },

  // Accessories (6)
  { name: 'Backpacks & Rucksacks', category: 'Accessories' },
  { name: 'Caps & Headwear', category: 'Accessories' },
  { name: 'Beanies & Wool Scarves', category: 'Accessories' },
  { name: 'Leather Belts & Wallets', category: 'Accessories' },
  { name: 'Mod & Classic Sunglasses', category: 'Accessories' },
  { name: 'Heritage Watches', category: 'Accessories' }
];

// Original British heritage menswear house lines
export const BRANDS: SeedBrand[] = [
  { name: 'Laurel Club', image: u('1441986300917-64674bd600d8') },
  { name: 'Soho Heritage', image: u('1602810318383-e386cc2a3ccf') },
  { name: 'Camden Terrace', image: u('1614975059251-992f11792b9f') },
  { name: 'Mayfair Tailored', image: u('1507679799987-c73779587ccf') },
  { name: 'Court 1952', image: u('1525966222134-fcfa99b8ae77') },
  { name: 'Savile Leather', image: u('1624222247344-550fb60583dc') }
];

// Strictly men's apparel, men's EU footwear, and one-size accessories
export const SIZES: string[] = [
  'XS',
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  '39',
  '40',
  '41',
  '42',
  '43',
  '44',
  '45',
  '46',
  'One Size'
];

// Classic British heritage color palette
export const COLORS: SeedColor[] = [
  { name: 'Black', hexCode: '#111111' },
  { name: 'White', hexCode: '#FFFFFF' },
  { name: 'Ecru', hexCode: '#EDE6D6' },
  { name: 'Navy', hexCode: '#1B2A4A' },
  { name: 'Oxblood', hexCode: '#5E1B24' },
  { name: 'Racing Green', hexCode: '#1F4E3D' },
  { name: 'Champagne', hexCode: '#D9C7B2' },
  { name: 'Charcoal', hexCode: '#3B3F46' },
  { name: 'Heather Gray', hexCode: '#8E949A' },
  { name: 'Indigo', hexCode: '#284B7A' },
  { name: 'Tan', hexCode: '#B88655' },
  { name: 'Brown', hexCode: '#5C3D2E' },
  { name: 'Olive', hexCode: '#4F5D33' },
  { name: 'Crimson', hexCode: '#B71C1C' }
];

// Realistic Egyptian e-commerce prices (EGP) — 100% verified men's-only photography
export const PRODUCTS: SeedProduct[] = [
  // ==================== TOPS & POLOS (11) ====================
  {
    title: 'M36 Twin-Tipped Cotton Pique Polo',
    description:
      'Signature breathable cotton pique polo cut in a streamlined modern fit with twin-tipped collar and cuffs, two-button placket, and crisp side vents.',
    price: 1650,
    priceAfterDiscount: 1390,
    stock: 48,
    sold: 164,
    category: 'Tops & Polos',
    subcategories: ['Twin-Tipped Polos'],
    brand: 'Laurel Club',
    colors: ['Racing Green', 'Crimson', 'Heather Gray', 'Navy'],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1586363104862-3a5e2ab60d99'),
    images: [
      u('1586363104862-3a5e2ab60d99'),
      u('1562157873-818bc0726f68')
    ]
  },
  {
    title: 'Heritage Multi-Pack Tipped Polo Edition',
    description:
      'Refined heavyweight cotton pique polo designed with structured ribbed collar, subtle embroidered crest vibe, and durable colorfast dye for daily smart-casual wear.',
    price: 1790,
    priceAfterDiscount: 1490,
    stock: 36,
    sold: 92,
    category: 'Tops & Polos',
    subcategories: ['Twin-Tipped Polos'],
    brand: 'Laurel Club',
    colors: ['Navy', 'Black', 'White', 'Oxblood'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1562157873-818bc0726f68'),
    images: [
      u('1562157873-818bc0726f68'),
      u('1586363104862-3a5e2ab60d99')
    ]
  },
  {
    title: 'Sage Garment-Dyed Pique Polo Shirt',
    description:
      'Soft garment-dyed olive-sage cotton pique shirt with matte tonal buttons, tailored shoulders, and breathable honeycomb weave ideal for warm evenings.',
    price: 1450,
    stock: 42,
    sold: 71,
    category: 'Tops & Polos',
    subcategories: ['Pique & Classic Polos'],
    brand: 'Court 1952',
    colors: ['Olive', 'Racing Green', 'Heather Gray'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1523381210434-271e8be1f52b'),
    images: [
      u('1523381210434-271e8be1f52b'),
      u('1586363104862-3a5e2ab60d99')
    ]
  },
  {
    title: 'Black Crest Emblem Cotton T-Shirt',
    description:
      'Jet-black combed cotton jersey crew-neck t-shirt featuring a minimalist circular chest crest emblem and sharp ribbed neckline.',
    price: 890,
    priceAfterDiscount: 750,
    stock: 58,
    sold: 138,
    category: 'Tops & Polos',
    subcategories: ['Crest & Basic T-Shirts'],
    brand: 'Laurel Club',
    colors: ['Black', 'Charcoal', 'Navy'],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1618354691373-d851c5c3a990'),
    images: [
      u('1618354691373-d851c5c3a990'),
      u('1583743814966-8936f5b7be1a')
    ]
  },
  {
    title: 'Minimalist White Ringer Cotton T-Shirt',
    description:
      'Crisp court-inspired white crew-neck t-shirt in 100% Egyptian combed cotton with clean tailoring that layers smoothly under Harrington or track jackets.',
    price: 780,
    priceAfterDiscount: 660,
    stock: 64,
    sold: 152,
    category: 'Tops & Polos',
    subcategories: ['Crest & Basic T-Shirts'],
    brand: 'Court 1952',
    colors: ['White', 'Ecru', 'Black'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1521572163474-6864f9cf17ab'),
    images: [
      u('1521572163474-6864f9cf17ab'),
      u('1529374255404-311a2a4f1fd9')
    ]
  },
  {
    title: 'Heavyweight Black Typographic Tee',
    description:
      'Structured 240gsm black cotton jersey t-shirt with understated front chest print and reinforced double-stitched cuffs.',
    price: 850,
    stock: 44,
    sold: 81,
    category: 'Tops & Polos',
    subcategories: ['Crest & Basic T-Shirts'],
    brand: 'Camden Terrace',
    colors: ['Black', 'White'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1583743814966-8936f5b7be1a'),
    images: [
      u('1583743814966-8936f5b7be1a'),
      u('1576871337622-98d48d1cf531')
    ]
  },
  {
    title: 'Ecru Archive Graphic Heritage T-Shirt',
    description:
      'Retro ecru cotton t-shirt printed with classic indigo archive artwork, inspired by vintage British subculture club wear.',
    price: 920,
    stock: 35,
    sold: 56,
    category: 'Tops & Polos',
    subcategories: ['Crest & Basic T-Shirts'],
    brand: 'Camden Terrace',
    colors: ['Ecru', 'White', 'Indigo'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    imageCover: u('1576566588028-4147f3842f27'),
    images: [
      u('1576566588028-4147f3842f27'),
      u('1571945153237-4929e783af4a')
    ]
  },
  {
    title: 'Slim Fit Heritage Oxford Shirt',
    description:
      'Classic textured Oxford button-down shirt finished with locker loop, box pleat back, chest pocket, and sharp cuff stitching.',
    price: 1850,
    priceAfterDiscount: 1590,
    stock: 40,
    sold: 110,
    category: 'Tops & Polos',
    subcategories: ['Oxford Button-Down Shirts'],
    brand: 'Soho Heritage',
    colors: ['White', 'Charcoal', 'Oxblood'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1602810318383-e386cc2a3ccf'),
    images: [
      u('1602810318383-e386cc2a3ccf'),
      u('1603252109303-2751441dd157')
    ]
  },
  {
    title: 'Sky Blue Tailored Oxford Button-Down',
    description:
      'Light-blue washed Oxford cotton shirt cut cleanly through the chest and waist for crisp office-to-evening versatility.',
    price: 1750,
    stock: 33,
    sold: 67,
    category: 'Tops & Polos',
    subcategories: ['Oxford Button-Down Shirts'],
    brand: 'Soho Heritage',
    colors: ['Indigo', 'White'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1589310243389-96a5483213a8'),
    images: [
      u('1589310243389-96a5483213a8'),
      u('1598032895397-b9472444bf93')
    ]
  },
  {
    title: 'Mayfair Crisp White Formal Poplin Shirt',
    description:
      'Two-ply crisp white cotton poplin dress shirt with structured semi-spread collar and precision mother-of-pearl style buttons.',
    price: 1990,
    priceAfterDiscount: 1699,
    stock: 28,
    sold: 54,
    category: 'Tops & Polos',
    subcategories: ['Oxford Button-Down Shirts'],
    brand: 'Mayfair Tailored',
    colors: ['White', 'Ecru'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1598033129183-c4f50c736f10'),
    images: [
      u('1598033129183-c4f50c736f10'),
      u('1598032895397-b9472444bf93'),
      u('1603252109303-2751441dd157')
    ]
  },
  {
    title: 'Blue & Black Brushed Tartan Check Shirt',
    description:
      'Iconic British blue and black check flannel button-down crafted from soft brushed cotton twill for effortless mod layering.',
    price: 1690,
    priceAfterDiscount: 1450,
    stock: 32,
    sold: 76,
    category: 'Tops & Polos',
    subcategories: ['Tartan & Flannel Shirts'],
    brand: 'Soho Heritage',
    colors: ['Indigo', 'Black', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: dj('mens-shirts/blue-&-black-check-shirt/1.webp'),
    images: [
      dj('mens-shirts/blue-&-black-check-shirt/1.webp'),
      dj('mens-shirts/blue-&-black-check-shirt/2.webp'),
      dj('mens-shirts/blue-&-black-check-shirt/3.webp')
    ]
  },
  {
    title: 'Classic Red & Navy Tartan Plaid Shirt',
    description:
      'Yarn-dyed woven tartan plaid shirt featuring traditional button-down collar, chest patch pocket, and curved hem.',
    price: 1590,
    stock: 30,
    sold: 59,
    category: 'Tops & Polos',
    subcategories: ['Tartan & Flannel Shirts'],
    brand: 'Soho Heritage',
    colors: ['Crimson', 'Navy', 'Black'],
    sizes: ['M', 'L', 'XL', 'XXL'],
    imageCover: dj('mens-shirts/man-plaid-shirt/1.webp'),
    images: [
      dj('mens-shirts/man-plaid-shirt/1.webp'),
      dj('mens-shirts/man-plaid-shirt/2.webp'),
      dj('mens-shirts/man-plaid-shirt/3.webp')
    ]
  },
  {
    title: 'Indigo Micro-Dot Chambray Mod Shirt',
    description:
      'Lightweight indigo woven chambray shirt accented with subtle geometric micro-dots and slim button-down mod collar.',
    price: 1620,
    stock: 27,
    sold: 48,
    category: 'Tops & Polos',
    subcategories: ['Tartan & Flannel Shirts'],
    brand: 'Laurel Club',
    colors: ['Indigo', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1596755094514-f87e34085b2c'),
    images: [
      u('1596755094514-f87e34085b2c'),
      dj('mens-shirts/men-check-shirt/1.webp')
    ]
  },

  // ==================== OUTERWEAR & KNITWEAR (11) ====================
  {
    title: 'Classic Terracotta Zip Harrington Jacket',
    description:
      'British heritage water-repellent Harrington bomber jacket with ribbed stand collar, full metal zip, angled flap pockets, and clean elastic hem.',
    price: 3890,
    priceAfterDiscount: 3290,
    stock: 20,
    sold: 63,
    category: 'Outerwear & Knitwear',
    subcategories: ['Harrington & Bomber Jackets'],
    brand: 'Laurel Club',
    colors: ['Tan', 'Brown', 'Black', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1591047139829-d91aecb6caea'),
    images: [
      u('1591047139829-d91aecb6caea'),
      u('1488161628813-04466f872be2')
    ]
  },
  {
    title: 'Black Terrace Zip Bomber Track Jacket',
    description:
      'Sport-heritage black tricot zip jacket crafted for clean streetwear layering over hoodies or twin-tipped polo shirts.',
    price: 2950,
    priceAfterDiscount: 2490,
    stock: 24,
    sold: 78,
    category: 'Outerwear & Knitwear',
    subcategories: ['Track & Zip Jackets'],
    brand: 'Camden Terrace',
    colors: ['Black', 'Crimson', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1548126032-079a0fb0099d'),
    images: [
      u('1548126032-079a0fb0099d'),
      u('1591047139829-d91aecb6caea')
    ]
  },
  {
    title: 'Black Full-Grain Leather Moto Jacket',
    description:
      'Iconic black leather biker jacket finished with heavy brushed zippers, snap notched lapels, angled zip pockets, and smooth satin lining.',
    price: 6490,
    priceAfterDiscount: 5690,
    stock: 12,
    sold: 29,
    category: 'Outerwear & Knitwear',
    subcategories: ['Leather & Denim Jackets'],
    brand: 'Savile Leather',
    colors: ['Black'],
    sizes: ['M', 'L', 'XL'],
    imageCover: u('1551028719-00167b16eac5'),
    images: [
      u('1551028719-00167b16eac5'),
      u('1614252369475-531eba835eb1')
    ]
  },
  {
    title: 'Tan Cafe Racer Stand-Collar Leather Jacket',
    description:
      'Sharp vintage tan leather racer jacket with minimal stand-up snap collar, tailored shoulders, and subtle stitched shoulder paneling.',
    price: 6190,
    stock: 10,
    sold: 22,
    category: 'Outerwear & Knitwear',
    subcategories: ['Leather & Denim Jackets'],
    brand: 'Savile Leather',
    colors: ['Tan', 'Brown'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1614252369475-531eba835eb1'),
    images: [
      u('1614252369475-531eba835eb1'),
      u('1551028719-00167b16eac5')
    ]
  },
  {
    title: 'Raw Indigo Corduroy-Collar Denim Jacket',
    description:
      'Heritage 13oz raw indigo denim chore trucker jacket contrasted with a rich tan corduroy collar, metal shank buttons, and twin chest pockets.',
    price: 3250,
    priceAfterDiscount: 2790,
    stock: 19,
    sold: 51,
    category: 'Outerwear & Knitwear',
    subcategories: ['Leather & Denim Jackets'],
    brand: 'Soho Heritage',
    colors: ['Indigo', 'Navy', 'Tan'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1611312449408-fcece27cdbb7'),
    images: [
      u('1611312449408-fcece27cdbb7'),
      u('1516257984-b1b4d707412e')
    ]
  },
  {
    title: 'Washed Light-Blue Vintage Trucker Jacket',
    description:
      'Sun-faded cotton denim jacket broken in for soft everyday comfort with button-tab waist adjusters and classic seam detailing.',
    price: 2790,
    stock: 22,
    sold: 37,
    category: 'Outerwear & Knitwear',
    subcategories: ['Leather & Denim Jackets'],
    brand: 'Camden Terrace',
    colors: ['Indigo', 'Heather Gray'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1516257984-b1b4d707412e'),
    images: [
      u('1516257984-b1b4d707412e'),
      u('1611312449408-fcece27cdbb7')
    ]
  },
  {
    title: 'Mayfair Navy Two-Button Tailored Blazer',
    description:
      'Structured midnight-navy wool-blend suit blazer featuring slim notch lapels, double back vents, and breathable tonal viscose lining.',
    price: 5200,
    priceAfterDiscount: 4490,
    stock: 15,
    sold: 34,
    category: 'Outerwear & Knitwear',
    subcategories: ['Tailored Blazers'],
    brand: 'Mayfair Tailored',
    colors: ['Navy', 'Black', 'Charcoal'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1507679799987-c73779587ccf'),
    images: [
      u('1507679799987-c73779587ccf'),
      u('1519085360753-af0119f7cbe7')
    ]
  },
  {
    title: 'Camel Unstructured Smart-Casual Blazer',
    description:
      'Soft-shouldered camel brushed cotton blazer styled effortlessly with ecru chinos or dark selvedge denim for modern British smart-casual dressing.',
    price: 4650,
    stock: 14,
    sold: 26,
    category: 'Outerwear & Knitwear',
    subcategories: ['Tailored Blazers'],
    brand: 'Mayfair Tailored',
    colors: ['Tan', 'Champagne'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1552374196-1ab2a1c593e8'),
    images: [
      u('1552374196-1ab2a1c593e8'),
      u('1593030761757-71fae45fa0e7')
    ]
  },
  {
    title: 'Black Embroidered Crest Crew Sweatshirt',
    description:
      'Signature loopback cotton sweatshirt in jet black topped with subtle gold-tone chest embroidery and chunky twin-stitched ribbed trims.',
    price: 1990,
    priceAfterDiscount: 1690,
    stock: 38,
    sold: 114,
    category: 'Outerwear & Knitwear',
    subcategories: ['Sweatshirts & Hoodies'],
    brand: 'Laurel Club',
    colors: ['Black', 'Charcoal', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1614975059251-992f11792b9f'),
    images: [
      u('1614975059251-992f11792b9f'),
      u('1620799140408-edc6dcb6d633')
    ]
  },
  {
    title: 'Snow White Heavyweight Loopback Sweatshirt',
    description:
      'Clean white 360gsm loopback cotton crewneck sweatshirt with subtle drop shoulders and structured ribbed cuffs inspired by archive tennis warm-ups.',
    price: 1850,
    stock: 34,
    sold: 68,
    category: 'Outerwear & Knitwear',
    subcategories: ['Sweatshirts & Hoodies'],
    brand: 'Court 1952',
    colors: ['White', 'Ecru', 'Heather Gray'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1620799140408-edc6dcb6d633'),
    images: [
      u('1620799140408-edc6dcb6d633'),
      u('1556905055-8f358a7a47b2')
    ]
  },
  {
    title: 'Stone Beige Minimalist Fleece Hoodie',
    description:
      'Soft brushed cotton-fleece pullover hoodie in refined stone-beige featuring a double-layer hood, tonal cords, and kangaroo pocket.',
    price: 2150,
    priceAfterDiscount: 1850,
    stock: 40,
    sold: 95,
    category: 'Outerwear & Knitwear',
    subcategories: ['Sweatshirts & Hoodies'],
    brand: 'Camden Terrace',
    colors: ['Champagne', 'Heather Gray', 'Brown'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1564557287817-3785e38ec1f5'),
    images: [
      u('1564557287817-3785e38ec1f5'),
      u('1556821840-3a63f95609a7'),
      u('1578768079052-aa76e52ff62e')
    ]
  },
  {
    title: 'Charcoal Shawl-Collar Merino Knit Jumper',
    description:
      'Warm textured charcoal knit jumper with a classic ribbed shawl collar crafted from soft merino-cotton yarn for cold-weather layering.',
    price: 2590,
    priceAfterDiscount: 2190,
    stock: 18,
    sold: 41,
    category: 'Outerwear & Knitwear',
    subcategories: ['Knitwear & Jumpers'],
    brand: 'Soho Heritage',
    colors: ['Charcoal', 'Black', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL'],
    imageCover: u('1506794778202-cad84cf45f1d'),
    images: [
      u('1506794778202-cad84cf45f1d'),
      u('1556905055-8f358a7a47b2')
    ]
  },

  // ==================== BOTTOMS & FOOTWEAR (9) ====================
  {
    title: 'Champagne Khaki Slim Tapered Chinos',
    description:
      'Clean-cut slim tapered chino trousers crafted from stretch-peached cotton twill with French fly closure and buttoned rear welt pockets.',
    price: 1690,
    priceAfterDiscount: 1450,
    stock: 46,
    sold: 102,
    category: 'Bottoms & Footwear',
    subcategories: ['Slim Chino Trousers'],
    brand: 'Soho Heritage',
    colors: ['Champagne', 'Olive', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1473966968600-fa801b869a1a'),
    images: [
      u('1473966968600-fa801b869a1a'),
      u('1552374196-1ab2a1c593e8')
    ]
  },
  {
    title: 'Midnight Navy Tailored Wool-Blend Trousers',
    description:
      'Sharp straight-leg tailored trousers in crease-resistant navy wool-cotton blend designed to pair with polos, Oxford shirts, or blazers.',
    price: 2050,
    stock: 30,
    sold: 53,
    category: 'Bottoms & Footwear',
    subcategories: ['Tailored Trousers'],
    brand: 'Mayfair Tailored',
    colors: ['Navy', 'Charcoal', 'Black'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1624378439575-d8705ad7ae80'),
    images: [
      u('1624378439575-d8705ad7ae80'),
      u('1473966968600-fa801b869a1a')
    ]
  },
  {
    title: 'Raw Indigo & Black Selvedge Slim Jeans',
    description:
      'Five-pocket slim-fit selvedge-inspired denim jeans woven with 2% comfort stretch, copper rivets, and clean dark rinse finish.',
    price: 2190,
    priceAfterDiscount: 1890,
    stock: 52,
    sold: 127,
    category: 'Bottoms & Footwear',
    subcategories: ['Selvedge Denim Jeans'],
    brand: 'Laurel Club',
    colors: ['Indigo', 'Black', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    imageCover: u('1542272604-787c3835535d'),
    images: [
      u('1542272604-787c3835535d'),
      u('1604176354204-9268737828e4'),
      u('1576995853123-5a10305d93c0')
    ]
  },
  {
    title: 'Oxblood Suede Low-Top Court Sneakers',
    description:
      'Classic British mod-inspired low-top suede sneakers in rich oxblood burgundy with contrast white stripe and vulcanized waffle rubber sole.',
    price: 3290,
    priceAfterDiscount: 2850,
    stock: 26,
    sold: 84,
    category: 'Bottoms & Footwear',
    subcategories: ['Court & Tennis Sneakers'],
    brand: 'Court 1952',
    colors: ['Oxblood', 'White', 'Black'],
    sizes: ['39', '40', '41', '42', '43', '44', '45'],
    imageCover: u('1525966222134-fcfa99b8ae77'),
    images: [
      u('1525966222134-fcfa99b8ae77'),
      u('1560769629-975ec94e6a86')
    ]
  },
  {
    title: 'Tan Leather Heritage Low-Top Sneakers',
    description:
      'Tumbled tan leather tennis-court sneakers featuring contrast black heel detailing, cushioned insole, and stitched rubber cupsole.',
    price: 3490,
    priceAfterDiscount: 2990,
    stock: 24,
    sold: 69,
    category: 'Bottoms & Footwear',
    subcategories: ['Court & Tennis Sneakers'],
    brand: 'Court 1952',
    colors: ['Tan', 'Brown', 'Black'],
    sizes: ['40', '41', '42', '43', '44', '45'],
    imageCover: u('1549298916-b41d501d3772'),
    images: [
      u('1549298916-b41d501d3772'),
      u('1600185365926-3a2ce3cdb9eb')
    ]
  },
  {
    title: 'White & Sunset Retro Court Trainers',
    description:
      'Clean white leather and mesh low-top sneakers finished with subtle amber accents and lightweight EVA midsole cushioning.',
    price: 3150,
    stock: 28,
    sold: 52,
    category: 'Bottoms & Footwear',
    subcategories: ['Court & Tennis Sneakers'],
    brand: 'Court 1952',
    colors: ['White', 'Ecru', 'Tan'],
    sizes: ['39', '40', '41', '42', '43', '44'],
    imageCover: u('1600185365926-3a2ce3cdb9eb'),
    images: [
      u('1600185365926-3a2ce3cdb9eb'),
      u('1560769629-975ec94e6a86')
    ]
  },
  {
    title: 'Olive Suede British Terrace Runners',
    description:
      'Heritage olive suede and breathable mesh terrace runners engineered with dual-density cushioning and durable treaded rubber outsole.',
    price: 3790,
    priceAfterDiscount: 3290,
    stock: 21,
    sold: 73,
    category: 'Bottoms & Footwear',
    subcategories: ['Terrace & Retro Trainers'],
    brand: 'Camden Terrace',
    colors: ['Olive', 'Racing Green', 'Black'],
    sizes: ['40', '41', '42', '43', '44', '45', '46'],
    imageCover: u('1539185441755-769473a23570'),
    images: [
      u('1539185441755-769473a23570'),
      dj('mens-shoes/puma-future-rider-trainers/1.webp')
    ]
  },
  {
    title: 'Future Rider Retro Terrace Sneakers',
    description:
      'Old-school 80s terrace silhouette crafted with nylon, suede overlays, and shock-absorbing sole for all-day city walking.',
    price: 3390,
    priceAfterDiscount: 2950,
    stock: 25,
    sold: 58,
    category: 'Bottoms & Footwear',
    subcategories: ['Terrace & Retro Trainers'],
    brand: 'Camden Terrace',
    colors: ['Indigo', 'White', 'Black'],
    sizes: ['40', '41', '42', '43', '44', '45'],
    imageCover: dj('mens-shoes/puma-future-rider-trainers/1.webp'),
    images: [
      dj('mens-shoes/puma-future-rider-trainers/1.webp'),
      dj('mens-shoes/puma-future-rider-trainers/2.webp'),
      dj('mens-shoes/puma-future-rider-trainers/3.webp')
    ]
  },
  {
    title: 'Crimson Mesh Performance Street Runners',
    description:
      'Featherweight deep crimson engineered-mesh trainers with supportive heel counter and responsive athletic sole.',
    price: 2990,
    stock: 29,
    sold: 46,
    category: 'Bottoms & Footwear',
    subcategories: ['Terrace & Retro Trainers'],
    brand: 'Court 1952',
    colors: ['Crimson', 'White', 'Black'],
    sizes: ['40', '41', '42', '43', '44'],
    imageCover: u('1542291026-7eec264c27ff'),
    images: [
      u('1542291026-7eec264c27ff'),
      dj('mens-shoes/sports-sneakers-off-white-&-red/1.webp')
    ]
  },

  // ==================== ACCESSORIES (8) ====================
  {
    title: 'Navy Textured Pique Classic Backpack',
    description:
      'Water-resistant navy canvas backpack styled with a clean structured front pocket, padded 15-inch laptop compartment, and subtle tonal hardware.',
    price: 1950,
    priceAfterDiscount: 1650,
    stock: 34,
    sold: 82,
    category: 'Accessories',
    subcategories: ['Backpacks & Rucksacks'],
    brand: 'Laurel Club',
    colors: ['Navy', 'Black'],
    sizes: ['One Size'],
    imageCover: u('1553062407-98eeb64c6a62'),
    images: [
      u('1553062407-98eeb64c6a62'),
      u('1547949003-9792a18a2601')
    ]
  },
  {
    title: 'Charcoal & Leather Trim Heritage Rucksack',
    description:
      'Urban commuter rucksack made from heavy charcoal weave paired with tan leather buckle straps and spacious zip organizer pockets.',
    price: 2350,
    stock: 20,
    sold: 44,
    category: 'Accessories',
    subcategories: ['Backpacks & Rucksacks'],
    brand: 'Savile Leather',
    colors: ['Charcoal', 'Brown', 'Black'],
    sizes: ['One Size'],
    imageCover: u('1547949003-9792a18a2601'),
    images: [
      u('1547949003-9792a18a2601'),
      u('1553062407-98eeb64c6a62')
    ]
  },
  {
    title: 'Washed Charcoal Cotton Twill Cap',
    description:
      'Six-panel curved-peak heritage cap in garment-washed charcoal cotton twill with stitched eyelets and adjustable antique-metal back strap.',
    price: 690,
    priceAfterDiscount: 580,
    stock: 60,
    sold: 118,
    category: 'Accessories',
    subcategories: ['Caps & Headwear'],
    brand: 'Laurel Club',
    colors: ['Charcoal', 'Black', 'Navy'],
    sizes: ['One Size'],
    imageCover: u('1521369909029-2afed882baee'),
    images: [
      u('1521369909029-2afed882baee'),
      u('1588850561407-ed78c282e89b')
    ]
  },
  {
    title: 'Crisp White Pique Tennis Cap',
    description:
      'Classic court-inspired white six-panel cap featuring breathable crown panels, curved visor, and tonal embroidered ventilation.',
    price: 650,
    stock: 54,
    sold: 75,
    category: 'Accessories',
    subcategories: ['Caps & Headwear'],
    brand: 'Court 1952',
    colors: ['White', 'Ecru'],
    sizes: ['One Size'],
    imageCover: u('1588850561407-ed78c282e89b'),
    images: [
      u('1588850561407-ed78c282e89b'),
      u('1521369909029-2afed882baee')
    ]
  },
  {
    title: 'Ribbed Merino Watchman Beanie',
    description:
      'Soft turn-up ribbed knit fisherman beanie in classic British racing green and dark espresso brown for crisp winter days.',
    price: 590,
    stock: 48,
    sold: 67,
    category: 'Accessories',
    subcategories: ['Beanies & Wool Scarves'],
    brand: 'Camden Terrace',
    colors: ['Racing Green', 'Brown', 'Black'],
    sizes: ['One Size'],
    imageCover: u('1576871337632-b9aef4c17ab9'),
    images: [
      u('1576871337632-b9aef4c17ab9'),
      u('1520903920243-00d872a2d1c9')
    ]
  },
  {
    title: 'Dark Tartan Brushed Lambswool Scarf',
    description:
      'Warm brushed wool-blend scarf woven in a subtle dark heritage tartan check finished with traditional twisted tassel ends.',
    price: 790,
    priceAfterDiscount: 660,
    stock: 36,
    sold: 52,
    category: 'Accessories',
    subcategories: ['Beanies & Wool Scarves'],
    brand: 'Soho Heritage',
    colors: ['Brown', 'Oxblood', 'Champagne'],
    sizes: ['One Size'],
    imageCover: u('1520903920243-00d872a2d1c9'),
    images: [
      u('1520903920243-00d872a2d1c9'),
      u('1490114538077-0a7f8cb49891')
    ]
  },
  {
    title: 'Stitched Full-Grain Brown Leather Belt',
    description:
      'Durable 35mm genuine brown leather belt with heavy border stitching and brushed nickel roller buckle crafted for chinos and selvedge denim.',
    price: 890,
    stock: 45,
    sold: 91,
    category: 'Accessories',
    subcategories: ['Leather Belts & Wallets'],
    brand: 'Savile Leather',
    colors: ['Brown', 'Tan', 'Black'],
    sizes: ['One Size'],
    imageCover: u('1624222247344-550fb60583dc'),
    images: [
      u('1624222247344-550fb60583dc'),
      u('1627123424574-724758594e93')
    ]
  },
  {
    title: 'Slim Textured Leather Bifold Wallet',
    description:
      'Pocket-friendly dark brown grained leather bifold wallet equipped with 6 card slots, two receipt pockets, and lined note divider.',
    price: 750,
    priceAfterDiscount: 640,
    stock: 55,
    sold: 104,
    category: 'Accessories',
    subcategories: ['Leather Belts & Wallets'],
    brand: 'Savile Leather',
    colors: ['Brown', 'Black'],
    sizes: ['One Size'],
    imageCover: u('1627123424574-724758594e93'),
    images: [
      u('1627123424574-724758594e93'),
      u('1624222247344-550fb60583dc')
    ]
  },
  {
    title: '60s Mod Round Green-Lens Sunglasses',
    description:
      'Retro round gold-wire frame sunglasses fitted with dark bottle-green UV400 polarized lenses — pure 1960s London mod heritage.',
    price: 1190,
    priceAfterDiscount: 990,
    stock: 38,
    sold: 64,
    category: 'Accessories',
    subcategories: ['Mod & Classic Sunglasses'],
    brand: 'Soho Heritage',
    colors: ['Racing Green', 'Black'],
    sizes: ['One Size'],
    imageCover: u('1511499767150-a48a237f0083'),
    images: [
      u('1511499767150-a48a237f0083'),
      u('1572635196237-14b3f281503f')
    ]
  },
  {
    title: 'Classic Black Acetate Wayfarer Sunglasses',
    description:
      'Hand-polished black acetate wayfarer sunglasses featuring stainless steel hinges and anti-glare UV400 dark smoke lenses.',
    price: 1090,
    stock: 50,
    sold: 89,
    category: 'Accessories',
    subcategories: ['Mod & Classic Sunglasses'],
    brand: 'Laurel Club',
    colors: ['Black'],
    sizes: ['One Size'],
    imageCover: u('1572635196237-14b3f281503f'),
    images: [
      u('1572635196237-14b3f281503f'),
      dj('sunglasses/black-sun-glasses/1.webp')
    ]
  },
  {
    title: 'Savile Minimalist Leather Dress Watch',
    description:
      'Slim 40mm analog dress watch showcasing an ivory sunray dial, thin brushed bezel, and supple stitched brown leather strap.',
    price: 2890,
    priceAfterDiscount: 2450,
    stock: 18,
    sold: 47,
    category: 'Accessories',
    subcategories: ['Heritage Watches'],
    brand: 'Savile Leather',
    colors: ['Brown', 'White', 'Tan'],
    sizes: ['One Size'],
    imageCover: u('1524592094714-0f0654e20314'),
    images: [
      u('1524592094714-0f0654e20314'),
      dj('mens-watches/brown-leather-belt-watch/1.webp'),
      u('1523275335684-37898b6baf30')
    ]
  }
];

export const COUPONS: SeedCoupon[] = [
  { name: 'CLUB10', discount: 10, expire: '2027-12-31T23:59:59.000Z' },
  { name: 'HERITAGE15', discount: 15, expire: '2027-09-30T23:59:59.000Z' },
  { name: 'VIP20', discount: 20, expire: '2027-06-30T23:59:59.000Z' }
];
