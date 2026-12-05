// Usage: npm run seed          -> adds demo data only if the DB is empty
//        npm run seed:reset    -> wipes users/products/orders/etc. and re-seeds
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import Review from '../models/Review.js';
import { slugify } from './helpers.js';
import { calcTotals } from '../controllers/orderController.js';
 
// Paste your own image URLs into the arrays below, one entry per product
// (every product name from the P array is already listed here as a key).
// Give 1 to 3 URLs per product: the first is used as the card thumbnail, the
// rest show in the product detail gallery. Leave an array empty and that
// product is simply seeded with no images (the UI shows a placeholder icon
// until you fill it in and reseed).
const CUSTOM_IMAGES = {
  'AMD Ryzen 7 7800X3D': ['https://m.media-amazon.com/images/I/51HqC0rU9HL._AC_UF1000,1000_QL80_.jpg'],
  'AMD Ryzen 5 7600X': ['https://m.media-amazon.com/images/I/51m7L9bQI8L.jpg'],
  'Intel Core i7-14700K': ['https://m.media-amazon.com/images/I/61aAAg73uLL.jpg'],
  'Intel Core i5-13400F': ['https://image.made-in-china.com/2f0j00sDvoUCEIZLkO/Intel-Core-I5-13400f-Desktop-Processor-10-Cores-4-6-GHz-LGA1700-Computer-CPU.webp'],
  'NVIDIA GeForce RTX 4070 Super 12GB': ['https://m.media-amazon.com/images/I/41NlxLgBBtL._AC_UF1000,1000_QL80_.jpg'],
  'NVIDIA GeForce RTX 4060 Ti 8GB': ['https://m.media-amazon.com/images/I/511kxBmqisL.jpg'],
  'AMD Radeon RX 7800 XT 16GB': ['https://dlcdnwebimgs.asus.com/gain/1528f5b3-156a-49b2-96b7-055ae9c1575d/w800'],
  'NVIDIA GeForce RTX 4090 24GB': ['https://m.media-amazon.com/images/I/61KGHBtbp2L.jpg'],
  'ASUS ROG STRIX B650-A Gaming WiFi': ['https://dlcdnwebimgs.asus.com/gain/8B4FE1A6-E69B-4214-A278-8FB708F3AD97/w717/h525/fwebp'],
  'MSI MAG Z790 Tomahawk WiFi': ['https://vishalperipherals.com/cdn/shop/files/1024_8781fe88-a27c-4d9f-aaa9-2e411bbbc21b.png?v=1763017250'],
  'Gigabyte B550M DS3H': ['https://m.media-amazon.com/images/I/71Upd6pqalL._AC_UF1000,1000_QL80_.jpg'],
  'Corsair Vengeance 32GB (2x16GB) DDR5-6000': ['https://sclgaming.in/wp-content/uploads/2025/12/Corsair-Vengeance-32GB-16GBx2-6000MHz-CL36-DDR5-RAM-1.webp'],
  'G.Skill Trident Z5 RGB 32GB DDR5-6400': ['https://m.media-amazon.com/images/I/71DiVTefKBL._AC_UF1000,1000_QL80_.jpg'],
  'Kingston Fury Beast 16GB DDR4-3200': ['https://m.media-amazon.com/images/I/51oYGzxUbsL.jpg'],
  'Samsung 990 Pro 1TB NVMe SSD': ['https://m.media-amazon.com/images/I/71XHEQZZW+L.jpg'],
  'WD Black SN850X 2TB NVMe SSD': ['https://m.media-amazon.com/images/I/61pqcxBopmL.jpg'],
  'Crucial MX500 500GB SATA SSD': ['https://m.media-amazon.com/images/I/710RaOfH89L.jpg'],
  'Seagate Barracuda 2TB HDD': ['https://m.media-amazon.com/images/I/8182vlb6ilL.jpg'],
  'Corsair RM850e 850W 80+ Gold': ['https://m.media-amazon.com/images/I/71UlVM3qc5L.jpg'],
  'Cooler Master MWE 650W Bronze': ['https://m.media-amazon.com/images/I/81821fewn-L.jpg'],
  'NZXT H7 Flow ATX Mid Tower': ['https://m.media-amazon.com/images/I/819ZQMMOfAL.jpg'],
  'Lian Li O11 Dynamic EVO': ['https://m.media-amazon.com/images/I/61CIN8WyEqL.jpg'],
  'Noctua NH-D15 Chromax.black': ['https://m.media-amazon.com/images/I/91t48GBv8TL.jpg'],
  'Corsair iCUE H150i Elite 360mm AIO': ['https://m.media-amazon.com/images/I/7107JaxG7XL.jpg'],
  'LG UltraGear 27GP850-B 27" QHD 165Hz': ['https://m.media-amazon.com/images/I/61JcRYgWCnL.jpg'],
  'Samsung Odyssey G5 32" 144Hz Curved': ['https://rukmini1.flixcart.com/image/1500/1500/xif0q/monitor/f/1/x/-original-imahqmzndmzcrmru.jpeg?q=70'],
  'Keychron K8 Pro Wireless Mechanical': ['https://m.media-amazon.com/images/I/61XULBEea2L.jpg'],
  'Logitech G Pro X TKL': ['https://m.media-amazon.com/images/I/61ep6omO+0L._AC_UF1000,1000_QL80_.jpg'],
  'Logitech G Pro X Superlight 2': ['https://themvp.in/image/cache/catalog/MX%20Series/Logitech%20G%20PRO%20X%20Superlight%202%20-%20Black-581x576.jpg'],
  'Razer DeathAdder V3': ['https://m.media-amazon.com/images/I/61f9z+Cw7aL.jpg'],
  'HyperX Cloud II Wireless': ['https://m.media-amazon.com/images/I/71R47a0011L._AC_UF1000,1000_QL80_.jpg'],
  'SteelSeries Arctis Nova 7': ['https://images.ctfassets.net/w5r1fvmogo3f/4EvFOABr25RJ4vW4nXRLJi/15600befc64b8d3a967571b408c6a538/arctis_nova_7_wl_black_pdp_tiles_m_smp.png?fm=webp&q=90&fit=scale&w=1870'],
};
 
const CATEGORIES = [
  ['Processors', 'cpu', 'Desktop CPUs from AMD and Intel'],
  ['Graphics Cards', 'gpu', 'GeForce and Radeon GPUs'],
  ['Motherboards', 'board', 'ATX, mATX and ITX boards'],
  ['Memory', 'ram', 'DDR4 and DDR5 RAM kits'],
  ['Storage', 'storage', 'NVMe, SATA SSDs and HDDs'],
  ['Power Supplies', 'psu', 'Certified PSUs'],
  ['Cabinets', 'case', 'Airflow and showcase cases'],
  ['Cooling', 'fan', 'Air coolers, AIOs and fans'],
  ['Monitors', 'monitor', 'Gaming and productivity displays'],
  ['Keyboards', 'keyboard', 'Mechanical and wireless keyboards'],
  ['Mice', 'mouse', 'Gaming and ergonomic mice'],
  ['Headsets', 'headset', 'Headsets and audio'],
];
 
// [category, name, brand, price, mrp, stock, featured, specs[], variants[]]
const P = [
  ['Processors', 'AMD Ryzen 7 7800X3D', 'AMD', 36999, 42999, 14, true, [['Cores / Threads', '8 / 16'], ['Boost Clock', '5.0 GHz'], ['Socket', 'AM5'], ['TDP', '120 W']]],
  ['Processors', 'AMD Ryzen 5 7600X', 'AMD', 19499, 24999, 25, false, [['Cores / Threads', '6 / 12'], ['Boost Clock', '5.3 GHz'], ['Socket', 'AM5']]],
  ['Processors', 'Intel Core i7-14700K', 'Intel', 39999, 45999, 10, true, [['Cores / Threads', '20 / 28'], ['Boost Clock', '5.6 GHz'], ['Socket', 'LGA1700']]],
  ['Processors', 'Intel Core i5-13400F', 'Intel', 17999, 21999, 30, false, [['Cores / Threads', '10 / 16'], ['Boost Clock', '4.6 GHz'], ['Socket', 'LGA1700']]],
  ['Graphics Cards', 'NVIDIA GeForce RTX 4070 Super 12GB', 'ASUS', 61999, 67999, 8, true, [['VRAM', '12 GB GDDR6X'], ['Boost Clock', '2475 MHz'], ['Power', '220 W']]],
  ['Graphics Cards', 'NVIDIA GeForce RTX 4060 Ti 8GB', 'MSI', 41999, 46999, 12, false, [['VRAM', '8 GB GDDR6'], ['Power', '160 W']]],
  ['Graphics Cards', 'AMD Radeon RX 7800 XT 16GB', 'Sapphire', 51999, 56999, 6, true, [['VRAM', '16 GB GDDR6'], ['Boost Clock', '2430 MHz'], ['Power', '263 W']]],
  ['Graphics Cards', 'NVIDIA GeForce RTX 4090 24GB', 'Gigabyte', 189999, 199999, 2, false, [['VRAM', '24 GB GDDR6X'], ['Power', '450 W']]],
  ['Motherboards', 'ASUS ROG STRIX B650-A Gaming WiFi', 'ASUS', 24999, 28999, 9, false, [['Socket', 'AM5'], ['Form Factor', 'ATX'], ['Memory', 'DDR5']]],
  ['Motherboards', 'MSI MAG Z790 Tomahawk WiFi', 'MSI', 28999, 33999, 7, false, [['Socket', 'LGA1700'], ['Form Factor', 'ATX'], ['Memory', 'DDR5']]],
  ['Motherboards', 'Gigabyte B550M DS3H', 'Gigabyte', 8999, 10999, 20, false, [['Socket', 'AM4'], ['Form Factor', 'mATX'], ['Memory', 'DDR4']]],
  ['Memory', 'Corsair Vengeance 32GB (2x16GB) DDR5-6000', 'Corsair', 10999, 13999, 40, true, [['Capacity', '32 GB'], ['Speed', '6000 MT/s'], ['Latency', 'CL30']], [['Color', ['Black', 'White']]]],
  ['Memory', 'G.Skill Trident Z5 RGB 32GB DDR5-6400', 'G.Skill', 12499, 14999, 18, false, [['Capacity', '32 GB'], ['Speed', '6400 MT/s']]],
  ['Memory', 'Kingston Fury Beast 16GB DDR4-3200', 'Kingston', 3199, 3999, 60, false, [['Capacity', '16 GB'], ['Speed', '3200 MT/s']]],
  ['Storage', 'Samsung 990 Pro 1TB NVMe SSD', 'Samsung', 11999, 14999, 35, true, [['Capacity', '1 TB'], ['Read', '7450 MB/s'], ['Interface', 'PCIe 4.0 x4']]],
  ['Storage', 'WD Black SN850X 2TB NVMe SSD', 'Western Digital', 17999, 21999, 15, false, [['Capacity', '2 TB'], ['Read', '7300 MB/s']]],
  ['Storage', 'Crucial MX500 500GB SATA SSD', 'Crucial', 3999, 4999, 50, false, [['Capacity', '500 GB'], ['Interface', 'SATA III']]],
  ['Storage', 'Seagate Barracuda 2TB HDD', 'Seagate', 4799, 5499, 3, false, [['Capacity', '2 TB'], ['RPM', '7200']]],
  ['Power Supplies', 'Corsair RM850e 850W 80+ Gold', 'Corsair', 11499, 13999, 16, false, [['Wattage', '850 W'], ['Efficiency', '80+ Gold'], ['Modular', 'Fully']]],
  ['Power Supplies', 'Cooler Master MWE 650W Bronze', 'Cooler Master', 4799, 5999, 28, false, [['Wattage', '650 W'], ['Efficiency', '80+ Bronze']]],
  ['Cabinets', 'NZXT H7 Flow ATX Mid Tower', 'NZXT', 11999, 13999, 11, true, [['Form Factor', 'ATX'], ['Side Panel', 'Tempered Glass']], [['Color', ['Black', 'White']]]],
  ['Cabinets', 'Lian Li O11 Dynamic EVO', 'Lian Li', 17499, 19999, 5, false, [['Form Factor', 'E-ATX'], ['Side Panel', 'Dual Glass']]],
  ['Cooling', 'Noctua NH-D15 Chromax.black', 'Noctua', 9999, 11499, 13, false, [['Type', 'Dual-tower air'], ['Noise', '24.6 dB(A)']]],
  ['Cooling', 'Corsair iCUE H150i Elite 360mm AIO', 'Corsair', 18999, 21999, 9, false, [['Radiator', '360 mm'], ['Fans', '3 x 120 mm RGB']]],
  ['Monitors', 'LG UltraGear 27GP850-B 27" QHD 165Hz', 'LG', 27999, 32999, 10, true, [['Panel', 'Nano IPS'], ['Resolution', '2560x1440'], ['Refresh', '165 Hz']]],
  ['Monitors', 'Samsung Odyssey G5 32" 144Hz Curved', 'Samsung', 23999, 28999, 7, false, [['Panel', 'VA'], ['Resolution', '2560x1440'], ['Refresh', '144 Hz']]],
  ['Keyboards', 'Keychron K8 Pro Wireless Mechanical', 'Keychron', 9499, 10999, 22, false, [['Layout', 'TKL'], ['Connectivity', 'Bluetooth / USB-C']], [['Switch', ['Red', 'Brown', 'Blue']]]],
  ['Keyboards', 'Logitech G Pro X TKL', 'Logitech', 12999, 14999, 14, false, [['Layout', 'TKL'], ['Connectivity', 'Lightspeed']]],
  ['Mice', 'Logitech G Pro X Superlight 2', 'Logitech', 13999, 15999, 20, true, [['Weight', '60 g'], ['Sensor', 'HERO 2'], ['Battery', '95 h']], [['Color', ['Black', 'White', 'Magenta']]]],
  ['Mice', 'Razer DeathAdder V3', 'Razer', 5999, 7499, 26, false, [['Weight', '59 g'], ['DPI', '30000']]],
  ['Headsets', 'HyperX Cloud II Wireless', 'HyperX', 8999, 11999, 0, false, [['Drivers', '53 mm'], ['Battery', '30 h']]],
  ['Headsets', 'SteelSeries Arctis Nova 7', 'SteelSeries', 14999, 17999, 12, false, [['Connectivity', '2.4 GHz / Bluetooth'], ['Battery', '38 h']]],
];
 
async function run() {
  await connectDB();
  const reset = process.argv.includes('--reset');
  if (!reset && (await Product.countDocuments()) > 0) {
    console.log('Database already has products. Use `npm run seed:reset` to wipe and re-seed.');
    return;
  }
  await Promise.all([User, Category, Product, Order, Cart, Wishlist, Review].map((m) => m.deleteMany({})));
 
  const admin = await User.create({ name: 'TunaCore Admin', email: 'admin@tunacore.test', password: 'Admin@123', role: 'admin' });
  const customer = await User.create({
    name: 'Demo Customer', email: 'customer@tunacore.test', password: 'Customer@123', role: 'customer', phone: '9876543210',
    addresses: [{ label: 'Home', fullName: 'Demo Customer', phone: '9876543210', line1: '221B Sector 62', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301', isDefault: true }],
  });
 
  const cats = await Category.insertMany(CATEGORIES.map(([name, icon, description]) => ({ name, icon, description, slug: slugify(name) })));
  const catByName = Object.fromEntries(cats.map((c) => [c.name, c._id]));
 
  const products = await Product.insertMany(
    P.map(([cat, name, brand, price, mrp, stock, featured, specs, variants = []]) => ({
      name, brand, price, mrp, stock, featured,
      slug: slugify(name),
      category: catByName[cat],
      description: `${name} by ${brand}. Genuine product with manufacturer warranty, tested and packed by TunaCore Labs. Built for builders who care about performance per rupee.`,
      // Images come straight from CUSTOM_IMAGES above — fill those arrays in
      // with your own URLs per product, then run `npm run seed:reset` again.
      images: CUSTOM_IMAGES[name] || [],
      specs: specs.map(([key, value]) => ({ key, value })),
      variants: variants.map(([n, options]) => ({ name: n, options })),
      status: 'active',
    }))
  );
 
  // One delivered demo order so the customer dashboard / admin reports have data.
  const picks = products.slice(0, 2);
  const items = picks.map((p) => ({ product: p._id, name: p.name, image: p.images[0], price: p.price, quantity: 1, variant: '' }));
  await Order.create({
    orderNumber: 'TC-DEMO0001', user: customer._id, items,
    address: { fullName: 'Demo Customer', phone: '9876543210', line1: '221B Sector 62', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301' },
    ...calcTotals(items.reduce((s, i) => s + i.price, 0)),
    paymentMethod: 'UPI', paymentStatus: 'Paid', paymentRef: 'MOCK-DEMO', orderStatus: 'Delivered',
    statusHistory: [{ status: 'Placed' }, { status: 'Confirmed' }, { status: 'Shipped' }, { status: 'Delivered' }],
  });
 
  console.log(`Seeded: ${cats.length} categories, ${products.length} products, 2 users (${admin.email}, ${customer.email}), 1 order`);
}
 
run().then(() => mongoose.disconnect()).catch((e) => { console.error(e); process.exit(1); });
 