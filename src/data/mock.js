// Mock data mirroring the FactoryFlow API shapes until the backend is wired.

export const currentUser = {
  name: 'Aya Nakkabi',
  email: 'admin@factoryflow.ma',
  role: 'ADMIN',
};

export const operators = [
  { id: 'op1', name: 'Youssef El Amrani', initials: 'YE' },
  { id: 'op2', name: 'Salma Bennani', initials: 'SB' },
  { id: 'op3', name: 'Karim Ouazzani', initials: 'KO' },
];

export const materials = [
  { id: 'm1', ref: 'MP-001', name: 'Acier inoxydable 304', unit: 'kg', stock: 420, threshold: 100 },
  { id: 'm2', ref: 'MP-002', name: 'Aluminium 6061', unit: 'kg', stock: 65, threshold: 80 },
  { id: 'm3', ref: 'MP-003', name: 'Vis inox M6', unit: 'pcs', stock: 12000, threshold: 2000 },
  { id: 'm4', ref: 'MP-004', name: 'Peinture époxy grise', unit: 'L', stock: 18, threshold: 25 },
  { id: 'm5', ref: 'MP-005', name: 'Joint caoutchouc EPDM', unit: 'pcs', stock: 340, threshold: 500 },
  { id: 'm6', ref: 'MP-006', name: 'Cuivre recuit', unit: 'kg', stock: 150, threshold: 50 },
  { id: 'm7', ref: 'MP-007', name: 'Tôle galvanisée 2 mm', unit: 'm²', stock: 96, threshold: 40 },
];

export const products = [
  {
    id: 'p1', ref: 'PR-101', name: 'Châssis métallique',
    composition: [
      { materialId: 'm1', materialRef: 'MP-001', materialName: 'Acier inoxydable 304', quantity: 2, unit: 'kg' },
      { materialId: 'm3', materialRef: 'MP-003', materialName: 'Vis inox M6', quantity: 8, unit: 'pcs' },
    ],
    orderCount: 34,
  },
  {
    id: 'p2', ref: 'PR-102', name: 'Boîtier aluminium',
    composition: [
      { materialId: 'm2', materialRef: 'MP-002', materialName: 'Aluminium 6061', quantity: 1.5, unit: 'kg' },
      { materialId: 'm3', materialRef: 'MP-003', materialName: 'Vis inox M6', quantity: 4, unit: 'pcs' },
      { materialId: 'm4', materialRef: 'MP-004', materialName: 'Peinture époxy grise', quantity: 0.2, unit: 'L' },
    ],
    orderCount: 21,
  },
  {
    id: 'p3', ref: 'PR-103', name: 'Échangeur thermique',
    composition: [
      { materialId: 'm6', materialRef: 'MP-006', materialName: 'Cuivre recuit', quantity: 3, unit: 'kg' },
      { materialId: 'm5', materialRef: 'MP-005', materialName: 'Joint caoutchouc EPDM', quantity: 2, unit: 'pcs' },
    ],
    orderCount: 12,
  },
  {
    id: 'p4', ref: 'PR-104', name: 'Support mural',
    composition: [
      { materialId: 'm1', materialRef: 'MP-001', materialName: 'Acier inoxydable 304', quantity: 0.8, unit: 'kg' },
      { materialId: 'm3', materialRef: 'MP-003', materialName: 'Vis inox M6', quantity: 4, unit: 'pcs' },
    ],
    orderCount: 48,
  },
  {
    id: 'p5', ref: 'PR-105', name: 'Capot de protection',
    composition: [
      { materialId: 'm7', materialRef: 'MP-007', materialName: 'Tôle galvanisée 2 mm', quantity: 0.6, unit: 'm²' },
      { materialId: 'm4', materialRef: 'MP-004', materialName: 'Peinture époxy grise', quantity: 0.1, unit: 'L' },
    ],
    orderCount: 17,
  },
];

export const orders = [
  {
    id: 'o1', ref: 'OF-2026-0148', status: 'Planifié', operatorId: 'op1',
    plannedDate: '2026-11-19', createdBy: 'Aya Nakkabi', createdAt: '2026-11-14',
    items: [
      { productId: 'p1', ref: 'PR-101', name: 'Châssis métallique', quantity: 10 },
      { productId: 'p2', ref: 'PR-102', name: 'Boîtier aluminium', quantity: 5 },
    ],
  },
  {
    id: 'o2', ref: 'OF-2026-0147', status: 'En cours', operatorId: 'op2',
    plannedDate: '2026-11-18', createdBy: 'Aya Nakkabi', createdAt: '2026-11-13',
    startedAt: '2026-11-18 08:00',
    items: [{ productId: 'p3', ref: 'PR-103', name: 'Échangeur thermique', quantity: 12 }],
  },
  {
    id: 'o3', ref: 'OF-2026-0146', status: 'En cours', operatorId: 'op3',
    plannedDate: '2026-11-17', createdBy: 'Aya Nakkabi', createdAt: '2026-11-12',
    startedAt: '2026-11-17 08:05',
    items: [
      { productId: 'p4', ref: 'PR-104', name: 'Support mural', quantity: 40 },
      { productId: 'p5', ref: 'PR-105', name: 'Capot de protection', quantity: 20 },
    ],
  },
  {
    id: 'o4', ref: 'OF-2026-0145', status: 'Planifié', operatorId: 'op1',
    plannedDate: '2026-11-16', createdBy: 'Aya Nakkabi', createdAt: '2026-11-11',
    items: [{ productId: 'p2', ref: 'PR-102', name: 'Boîtier aluminium', quantity: 60 }],
  },
  {
    id: 'o5', ref: 'OF-2026-0144', status: 'Terminé', operatorId: 'op2',
    plannedDate: '2026-11-14', createdBy: 'Aya Nakkabi', createdAt: '2026-11-10',
    startedAt: '2026-11-14 08:00', finishedAt: '2026-11-14 16:40',
    items: [{ productId: 'p1', ref: 'PR-101', name: 'Châssis métallique', quantity: 25 }],
  },
  {
    id: 'o6', ref: 'OF-2026-0143', status: 'Terminé', operatorId: 'op3',
    plannedDate: '2026-11-13', createdBy: 'Aya Nakkabi', createdAt: '2026-11-09',
    startedAt: '2026-11-13 08:00', finishedAt: '2026-11-13 16:40',
    items: [
      { productId: 'p5', ref: 'PR-105', name: 'Capot de protection', quantity: 30 },
      { productId: 'p4', ref: 'PR-104', name: 'Support mural', quantity: 10 },
      { productId: 'p1', ref: 'PR-101', name: 'Châssis métallique', quantity: 5 },
    ],
  },
  {
    id: 'o7', ref: 'OF-2026-0142', status: 'Annulé', operatorId: 'op1',
    plannedDate: '2026-11-12', createdBy: 'Aya Nakkabi', createdAt: '2026-11-08',
    items: [{ productId: 'p3', ref: 'PR-103', name: 'Échangeur thermique', quantity: 8 }],
  },
  {
    id: 'o8', ref: 'OF-2026-0140', status: 'En cours', operatorId: 'op1',
    plannedDate: '2026-11-18', createdBy: 'Aya Nakkabi', createdAt: '2026-11-07',
    startedAt: '2026-11-18 08:12',
    items: [{ productId: 'p3', ref: 'PR-103', name: 'Échangeur thermique', quantity: 6 }],
  },
  {
    id: 'o9', ref: 'OF-2026-0150', status: 'Planifié', operatorId: 'op1',
    plannedDate: '2026-11-21', createdBy: 'Aya Nakkabi', createdAt: '2026-11-15',
    items: [
      { productId: 'p4', ref: 'PR-104', name: 'Support mural', quantity: 30 },
      { productId: 'p1', ref: 'PR-101', name: 'Châssis métallique', quantity: 8 },
    ],
  },
];

export const movements = [
  { id: 'v1', date: '17/11/2026 09:42', type: 'Sortie', quantity: -7.5, unit: 'kg', orderRef: 'OF-2026-0146', by: 'Karim Ouazzani' },
  { id: 'v2', date: '15/11/2026 14:10', type: 'Entrée', quantity: 40, unit: 'kg', orderRef: null, by: 'Aya Nakkabi' },
  { id: 'v3', date: '14/11/2026 08:05', type: 'Sortie', quantity: -37.5, unit: 'kg', orderRef: 'OF-2026-0144', by: 'Salma Bennani' },
  { id: 'v4', date: '10/11/2026 16:30', type: 'Entrée', quantity: 100, unit: 'kg', orderRef: null, by: 'Aya Nakkabi' },
  { id: 'v5', date: '07/11/2026 11:12', type: 'Sortie', quantity: -22.5, unit: 'kg', orderRef: 'OF-2026-0139', by: 'Youssef El Amrani' },
];

export const formatQty = (n) =>
  new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(n);

export const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  return d.toLocaleDateString('fr-FR');
};

export const isBelowThreshold = (m) => m.stock < m.threshold;

// Aggregated material needs for an order's items (composition copied at creation)
export function aggregateNeeds(items) {
  const map = new Map();
  for (const item of items) {
    // Prefer the frozen composition snapshot on the order item (API data),
    // fall back to the live product composition (mock data).
    const snapshot =
      Array.isArray(item.composition) && item.composition.length > 0
        ? item.composition
        : getProduct(item.productId)?.composition ?? [];
    for (const c of snapshot) {
      const key = c.materialId ?? c.matiere?._id ?? c.matiere;
      const entry = map.get(key) ?? {
        material: getMaterial(key) ?? c.matiere ?? null,
        required: 0,
        parts: [],
      };
      entry.required += c.quantity * item.quantity;
      entry.parts.push(`${formatQty(c.quantity)} ${c.unit} × ${item.quantity}`);
      map.set(key, entry);
    }
  }
  return [...map.values()];
}

// Runtime registries populated from the API so lookups work with real ids.
const operatorRegistry = new Map();
const productRegistry = new Map();
const materialRegistry = new Map();

export function registerOperators(list = []) {
  operatorRegistry.clear();
  list.forEach((o) => operatorRegistry.set(String(o.id), o));
}
export function registerProducts(list = []) {
  productRegistry.clear();
  list.forEach((p) => productRegistry.set(String(p.id), p));
}
export function registerMaterials(list = []) {
  materialRegistry.clear();
  list.forEach((m) => materialRegistry.set(String(m.id), m));
}

export function getOperator(id) {
  return operatorRegistry.get(String(id)) ?? operators.find((o) => o.id === id) ?? null;
}

export function getProduct(id) {
  return productRegistry.get(String(id)) ?? products.find((p) => p.id === id) ?? null;
}

export function getMaterial(id) {
  return materialRegistry.get(String(id)) ?? materials.find((m) => m.id === id) ?? null;
}

export function getOrder(id) {
  return orders.find((o) => o.id === id) ?? orders[0];
}
