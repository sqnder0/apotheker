const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'products.json');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const PHONE_1 = '+32 471 96 39 04';
const PHONE_2 = '+32 474 05 11 65';

const SEED_PRODUCTS = [
  { name: 'Chloor (bleekwater)', formula: 'NaOCl', phone: PHONE_1, description: 'Desinfectiemiddel voor zwembadwater en algemene ontsmetting van oppervlakken.' },
  { name: 'Citroenzuur', formula: 'C6H8O7', phone: PHONE_2, description: 'Milieuvriendelijke ontkalker voor koffiezetapparaten, wasmachines en leidingen.' },
  { name: 'Kaliumpermanganaat', formula: 'KMnO4', phone: PHONE_1, description: 'Oxidatiemiddel gebruikt bij waterzuivering en het verwijderen van ijzer en mangaan uit putwater.' },
  { name: 'Natriumhydroxide (bijtsoda)', formula: 'NaOH', phone: PHONE_2, description: 'Sterk reinigingsmiddel voor het ontstoppen van afvoeren en industriële ontvetting.' },
  { name: 'Zwavelzuur', formula: 'H2SO4', phone: PHONE_1, description: 'Industrieel zuur gebruikt in accu’s en voor pH-verlaging in waterbehandeling.' },
  { name: 'Ammoniak (huishoudelijk)', formula: 'NH3', phone: PHONE_2, description: 'Reinigingsmiddel voor glas, ramen en hardnekkig vuil.' },
  { name: 'Waterstofperoxide', formula: 'H2O2', phone: PHONE_1, description: 'Desinfecterend en bleekmiddel, ook gebruikt in waterbehandeling en tuinbouw.' },
  { name: 'IJzerchloride', formula: 'FeCl3', phone: PHONE_2, description: 'Flocculant voor waterzuivering en afvalwaterbehandeling.' },
  { name: 'Zuiveringszout', formula: 'NaHCO3', phone: PHONE_1, description: 'pH-regelaar voor zwembaden en mild reinigingsmiddel voor huishoudelijk gebruik.' },
  { name: 'Isopropanol', formula: 'C3H8O', phone: PHONE_2, description: 'Ontsmettingsalcohol en reinigingsmiddel voor elektronica en oppervlakken.' },
  { name: 'Aceton', formula: 'C3H6O', phone: PHONE_1, description: 'Oplosmiddel voor het verwijderen van lijm, lak en vetten.' },
  { name: 'Technische ethanol', formula: 'C2H6O', phone: PHONE_2, description: 'Ontsmettingsmiddel en oplosmiddel voor industrieel en huishoudelijk gebruik.' },
  { name: 'Calciumhypochloriet (granulaat)', formula: 'Ca(ClO)2', phone: PHONE_1, description: 'Geconcentreerd chloorgranulaat voor desinfectie van zwembadwater.' },
  { name: 'Fosforzuur', formula: 'H3PO4', phone: PHONE_2, description: 'Roestverwijderaar en ontkalkingsmiddel voor industrieel gebruik.' },
  { name: 'Kaliumhydroxide', formula: 'KOH', phone: PHONE_1, description: 'Sterk alkalisch reinigingsmiddel, ook gebruikt bij zeep- en biodieselproductie.' },
];

function loadData() {
  if (!fs.existsSync(DB_PATH)) {
    return { settings: {}, products: [], nextId: 1 };
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  return {
    settings: parsed.settings || {},
    products: parsed.products || [],
    nextId: parsed.nextId || 1,
  };
}

const data = loadData();

function persist() {
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2));
  fs.renameSync(tmpPath, DB_PATH);
}

function getSetting(key) {
  return Object.prototype.hasOwnProperty.call(data.settings, key) ? data.settings[key] : null;
}

function setSetting(key, value) {
  data.settings[key] = value;
  persist();
}

function listProducts() {
  return [...data.products].sort((a, b) => a.name.localeCompare(b.name));
}

function addProduct({ name, formula, phone, description }) {
  const product = { id: data.nextId++, name, formula, phone, description };
  data.products.push(product);
  persist();
  return product;
}

function updateProduct(id, { name, formula, phone, description }) {
  const product = data.products.find((p) => p.id === id);
  if (!product) return null;
  product.name = name;
  product.formula = formula;
  product.phone = phone;
  product.description = description;
  persist();
  return product;
}

function deleteProduct(id) {
  data.products = data.products.filter((p) => p.id !== id);
  persist();
}

// Eerste opstart: admin-wachtwoord instellen en catalogus seeden als die nog leeg is.
if (!getSetting('admin_password_hash')) {
  const initialAdminPassword = process.env.ADMIN_PASSWORD || 'wijzigmij';
  setSetting('admin_password_hash', bcrypt.hashSync(initialAdminPassword, 10));
}
if (!getSetting('seeded_products')) {
  SEED_PRODUCTS.forEach(addProduct);
  setSetting('seeded_products', '1');
}

module.exports = {
  getSetting,
  setSetting,
  listProducts,
  addProduct,
  updateProduct,
  deleteProduct,
};
