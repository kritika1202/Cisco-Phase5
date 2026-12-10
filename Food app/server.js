import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT || 3000);
const ROOT = path.join(process.cwd(), 'dist');
const DATA = path.join(process.cwd(), 'data', 'orders.json');
const menu = [
  { id:'b1',name:'Classic Smash Burger',category:'Burgers',price:249,description:'Crispy-edged patty, cheddar, house sauce',image:0,veg:false,rating:4.8 },
  { id:'b2',name:'Paneer Tikka Burger',category:'Burgers',price:219,description:'Tandoori paneer, mint mayo, crunchy slaw',image:1,veg:true,rating:4.6 },
  { id:'p1',name:'Margherita Pizza',category:'Pizza',price:299,description:'San Marzano tomato, mozzarella, basil',image:2,veg:true,rating:4.7 },
  { id:'p2',name:'Spicy Chicken Pizza',category:'Pizza',price:379,description:'Roasted chicken, jalapeño, chilli honey',image:3,veg:false,rating:4.5 },
  { id:'d1',name:'Crispy Masala Dosa',category:'South Indian',price:179,description:'Golden dosa, potato masala, coconut chutney',image:4,veg:true,rating:4.9 },
  { id:'d2',name:'Butter Chicken Bowl',category:'Indian',price:329,description:'Creamy tomato curry, rice, toasted naan',image:5,veg:false,rating:4.8 },
  { id:'s1',name:'Mango Lassi',category:'Drinks',price:99,description:'Chilled Alphonso mango and yogurt',image:6,veg:true,rating:4.7 },
  { id:'s2',name:'Chocolate Brownie',category:'Desserts',price:149,description:'Warm fudge brownie, vanilla scoop',image:7,veg:true,rating:4.6 },
  { id:'r1',name:'Tokyo Tonkotsu Ramen',category:'Asian',price:349,description:'Slow-simmered broth, noodles, jammy egg',image:8,veg:false,rating:4.8 },
  { id:'r2',name:'Avocado Crunch Sushi',category:'Asian',price:289,description:'Creamy avocado, cucumber, sesame',image:9,veg:true,rating:4.6 },
  { id:'w1',name:'Falafel Pita Pocket',category:'Wraps',price:229,description:'Herby falafel, tahini, pickled vegetables',image:10,veg:true,rating:4.5 },
  { id:'f1',name:'Loaded Masala Fries',category:'Sides',price:159,description:'Crispy fries, cheese sauce, house masala',image:11,veg:true,rating:4.7 },
  { id:'i1',name:'Hyderabadi Dum Biryani',category:'Indian',price:319,description:'Fragrant basmati, slow-cooked spices, raita',image:12,veg:false,rating:4.9 },
  { id:'t1',name:'Smoky Street Tacos',category:'Mexican',price:269,description:'Soft tortillas, grilled filling, fresh salsa',image:13,veg:false,rating:4.6 },
  { id:'a1',name:'Garden Fresh Salad',category:'Salads',price:199,description:'Seasonal greens, crisp vegetables, feta',image:14,veg:true,rating:4.4 },
  { id:'c1',name:'Strawberry Cheesecake',category:'Desserts',price:179,description:'Creamy baked cheesecake, berry compote',image:15,veg:true,rating:4.8 },
  { id:'b3',name:'Double Cheese Burger',category:'Burgers',price:299,description:'Two smashed patties, double cheddar, pickles',image:0,veg:false,rating:4.8 },
  { id:'p3',name:'Garden Pesto Pizza',category:'Pizza',price:329,description:'Basil pesto, roasted vegetables, mozzarella',image:2,veg:true,rating:4.5 },
  { id:'i2',name:'Paneer Dum Biryani',category:'Indian',price:279,description:'Spiced paneer, dum-cooked basmati, raita',image:12,veg:true,rating:4.7 },
  { id:'a2',name:'Crispy Chicken Ramen',category:'Asian',price:369,description:'Rich broth, tender chicken, spring onion',image:8,veg:false,rating:4.7 },
  { id:'w2',name:'Grilled Chicken Wrap',category:'Wraps',price:239,description:'Chargrilled chicken, crunchy greens, garlic sauce',image:10,veg:false,rating:4.6 },
  { id:'m1',name:'Smoky Bean Tacos',category:'Mexican',price:229,description:'Black beans, avocado, pico de gallo',image:13,veg:true,rating:4.5 },
  { id:'s3',name:'Berry Garden Bowl',category:'Salads',price:219,description:'Baby spinach, berries, toasted seeds',image:14,veg:true,rating:4.5 },
  { id:'d3',name:'Cold Coffee Frappe',category:'Drinks',price:129,description:'Espresso, chilled milk, cocoa dust',image:6,veg:true,rating:4.6 },
  { id:'sd1',name:'Crispy Peri Peri Fries',category:'Sides',price:139,description:'Golden fries tossed in smoky peri peri',image:11,veg:true,rating:4.5 },
  { id:'de1',name:'Brownie Sundae',category:'Desserts',price:199,description:'Warm brownie, vanilla ice cream, chocolate',image:7,veg:true,rating:4.8 }
];

async function loadOrders() {
  try { return JSON.parse(await fs.readFile(DATA, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}
async function saveOrder(order) {
  const orders = await loadOrders();
  orders.unshift(order);
  await fs.mkdir(path.dirname(DATA), { recursive: true });
  await fs.writeFile(DATA, JSON.stringify(orders, null, 2), { mode: 0o600 });
}
function send(res, status, payload, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(payload) : payload);
}
async function body(req) {
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 16_384) throw new Error('Request too large'); }
  return JSON.parse(raw || '{}');
}
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (req.method === 'GET' && url.pathname === '/api/menu') return send(res, 200, { restaurant: { name: 'Good Food Club', cuisine: 'Burgers · Pizza · Indian · Asian · Mexican', rating: 4.8, deliveryMinutes: '25–35', fee: 29 }, menu });
    if (req.method === 'POST' && url.pathname === '/api/orders') {
      const input = await body(req);
      const name = typeof input.name === 'string' ? input.name.trim() : '';
      const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
      const address = typeof input.address === 'string' ? input.address.trim() : '';
      if (name.length < 2 || name.length > 80 || !/^\+?[0-9 ()-]{8,18}$/.test(phone) || address.length < 8 || address.length > 300 || !Array.isArray(input.items) || input.items.length < 1 || input.items.length > 30) return send(res, 400, { error: 'Enter valid contact and delivery details, and add at least one item.' });
      const counts = new Map();
      for (const item of input.items) {
        if (!item || typeof item.id !== 'string' || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) return send(res, 400, { error: 'Invalid cart item.' });
        counts.set(item.id, (counts.get(item.id) || 0) + item.quantity);
      }
      if ([...counts.values()].some(q => q > 20)) return send(res, 400, { error: 'Maximum 20 of each item.' });
      const items = [...counts].map(([id, quantity]) => { const product = menu.find(p => p.id === id); return product && { id, name: product.name, price: product.price, quantity }; });
      if (items.some(item => !item)) return send(res, 400, { error: 'A menu item is no longer available.' });
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const order = { id: randomUUID(), name, phone, address, items, subtotal, deliveryFee: subtotal >= 499 ? 0 : 29, total: subtotal + (subtotal >= 499 ? 0 : 29), status: 'Confirmed', createdAt: new Date().toISOString() };
      await saveOrder(order);
      return send(res, 201, order);
    }
    if (req.method === 'GET' && /^\/api\/orders\/[0-9a-f-]{36}$/i.test(url.pathname)) {
      const order = (await loadOrders()).find(o => o.id === url.pathname.split('/').at(-1));
      return order ? send(res, 200, order) : send(res, 404, { error: 'Order not found.' });
    }
    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed.' });
    const requested = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    const file = path.resolve(ROOT, 'public', `.${requested}`);
    if (!file.startsWith(path.resolve(ROOT, 'public') + path.sep)) return send(res, 404, { error: 'Not found.' });
    const content = await fs.readFile(file);
    const ext = path.extname(file);
    const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
    return send(res, 200, content, types[ext] || 'application/octet-stream');
  } catch (error) {
    if (error instanceof SyntaxError || error.message === 'Request too large') return send(res, 400, { error: 'Invalid request.' });
    console.error('Request failed:', error.message);
    return send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
});
server.listen(PORT, '0.0.0.0', () => console.log(`Food app listening on ${PORT}`));
