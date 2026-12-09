const img = (id, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

export const PRODUCTS = [
  {
    id: 'aero-titan',
    name: 'Aero Titan',
    collection: 'Peter Frame Steel',
    category: 'sun',
    shape: 'aviator',
    price: 2499,
    mrp: 3999,
    rating: 4.6,
    reviews: 1284, // placeholder
    image: img('1511499767150-a48a237f0083'),
    colour: '#2b2824',
    metal: true,
    tint: '#20262a',
    swatches: ['#2b2824', '#ad8a4f', '#6b7577'],
    bg: '#e6ded2',
    badge: 'Bestseller',
    type: 'Full rim',
    size: 'Wide',
    width: '141 mm',
    dimensions: '56-16-145',
    material: 'Stainless steel',
    weight: '21 g',
    lens: 'Smoke UV400 polarised',
    blurb: 'A precise aviator with slim steel rims, sculpted temples and dark polarised lenses for bright commutes.'
  },
  {
    id: 'noir-wayfare',
    name: 'Noir Wayfare',
    collection: 'Peter Frame Acetate',
    category: 'sun',
    shape: 'square',
    price: 1999,
    mrp: 2999,
    rating: 4.7,
    reviews: 2106, // placeholder
    image: img('1572635196237-14b3f281503f'),
    colour: '#19181a',
    metal: false,
    tint: '#15191b',
    swatches: ['#19181a', '#4a3b2f', '#2c3c4a'],
    bg: '#ded9d1',
    badge: 'Most gifted',
    type: 'Full rim',
    size: 'Medium',
    width: '138 mm',
    dimensions: '53-18-145',
    material: 'Italian acetate',
    weight: '22 g',
    lens: 'Grey UV400',
    blurb: 'The everyday square sunglass: thick polished acetate, flat temples and a confident straight brow line.'
  },
  {
    id: 'dune-round',
    name: 'Dune Round',
    collection: 'Peter Frame Acetate',
    category: 'sun',
    shape: 'round',
    price: 2899,
    mrp: 4200,
    rating: 4.5,
    reviews: 743, // placeholder
    image: img('1473496169904-658ba7c44d8a'),
    colour: '#6e4a31',
    metal: false,
    tint: '#4a3524',
    swatches: ['#6e4a31', '#c8a46d', '#242120'],
    bg: '#e9dfcd',
    badge: 'New',
    type: 'Full rim',
    size: 'Medium',
    width: '137 mm',
    dimensions: '52-19-145',
    material: 'Italian acetate',
    weight: '20 g',
    lens: 'Brown gradient UV400',
    blurb: 'A relaxed panto shape with warm gradient lenses that soften harsh afternoon light.'
  },
  {
    id: 'marais',
    name: 'Marais',
    collection: 'Peter Frame Optical',
    category: 'optical',
    shape: 'square',
    price: 1799,
    mrp: 2800,
    rating: 4.8,
    reviews: 3412, // placeholder
    image: img('1577803645773-f96470509666'),
    colour: '#2a2420',
    metal: false,
    tint: '#cfeef5',
    swatches: ['#2a2420', '#9a4e31', '#d4b694'],
    bg: '#e4ddcf',
    badge: 'Bestseller',
    type: 'Full rim',
    size: 'Medium',
    width: '136 mm',
    dimensions: '51-19-145',
    material: 'Premium acetate',
    weight: '19 g',
    lens: 'Clear, blue-cut available',
    blurb: 'A softened square frame with sculpted rims and balanced proportions that suit most face widths.'
  },
  {
    id: 'camden',
    name: 'Camden',
    collection: 'Peter Frame Optical',
    category: 'optical',
    shape: 'round',
    price: 1299,
    mrp: 2000,
    rating: 4.6,
    reviews: 1950, // placeholder
    image: img('1508296695146-257a814070b4'),
    colour: '#31564b',
    metal: true,
    tint: '#d9f3f8',
    swatches: ['#31564b', '#20201e', '#bea278'],
    bg: '#dde4dc',
    badge: 'Lightweight',
    type: 'Full rim',
    size: 'Narrow',
    width: '132 mm',
    dimensions: '49-20-143',
    material: 'Metal and acetate',
    weight: '16 g',
    lens: 'Clear optical',
    blurb: 'A slim round silhouette with a keyhole bridge, built for long reading and screen days.'
  },
  {
    id: 'nila-air',
    name: 'Nila Air',
    collection: 'Peter Frame Air',
    category: 'optical',
    shape: 'soft',
    price: 1499,
    mrp: 2400,
    rating: 4.7,
    reviews: 861, // placeholder
    image: img('1574258495973-f010dfbb5371'),
    colour: '#356071',
    metal: false,
    tint: '#d3f0f7',
    swatches: ['#356071', '#ccbca2', '#333637'],
    bg: '#d8e6ea',
    badge: '15 g light',
    type: 'Full rim',
    size: 'Medium',
    width: '134 mm',
    dimensions: '50-19-144',
    material: 'TR90 blend',
    weight: '15 g',
    lens: 'Clear, blue-cut available',
    blurb: 'Flexible TR90 with gentle corners, so light that most wearers forget it is on.'
  }
]

export const FILTERS = [
  ['all', 'All frames'],
  ['optical', 'Eyeglasses'],
  ['sun', 'Sunglasses'],
  ['round', 'Round'],
  ['angular', 'Angular']
]

export const FAQS = [
  {
    q: 'How does the 3D view work?',
    a: 'The hero frame is built from real geometry in React Three Fiber. Move your cursor to tilt it, drag to spin it, and scroll through the craft section to rotate it along the page. Swap the procedural model for your own GLB scans when production samples exist.'
  },
  {
    q: 'Can I add prescription lenses?',
    a: 'Choose a lens package at checkout or upload your prescription afterwards. In production, validate power values server-side before the order reaches lens manufacturing.'
  },
  {
    q: 'Which payments are supported?',
    a: 'The UI covers UPI, cards, net banking and cash on delivery. Connect it to a server-created Razorpay or Stripe session and verify every payment result on your backend, never in the browser.'
  },
  {
    q: 'Are these Lenskart products?',
    a: 'No. Peter Frame is an independent store. Product names, descriptions and 3D models here are original, and the catalogue photography is free-licence stock. Do not copy another retailer\u2019s images or listings into a live store.'
  }
]

export const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value)
