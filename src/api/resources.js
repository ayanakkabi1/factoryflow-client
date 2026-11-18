import http, { unwrap } from './http.js';
import {
  materials as mockMaterials,
  products as mockProducts,
  operators as mockOperators,
} from '../data/mock.js';

// ---------- DTO mappers: backend (French) -> frontend shapes ----------

const mapMaterial = (m) => ({
  id: m._id ?? m.id,
  ref: m.reference,
  name: m.name,
  unit: m.uniteMesure,
  stock: m.quantiteDisponible ?? 0,
  threshold: m.seuilAlerte ?? 0,
});

const mapOperator = (u) => ({
  id: u.id ?? u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  initials: (u.name ?? '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase(),
});

const STATUT_MAP = {
  PLANIFIE: 'Planifié',
  EN_COURS: 'En cours',
  TERMINE: 'Terminé',
  ANNULE: 'Annulé',
};

const mapOrder = (o, productById = {}, materialById = {}) => {
  const product = typeof o.produit === 'object' ? o.produit : productById[o.produit];
  const snapshot = Array.isArray(o.composition) ? o.composition : [];
  const composition = snapshot.map((c) => {
    const mat = typeof c.matiere === 'object' ? c.matiere : materialById[c.matiere];
    return {
      materialId: c.matiere?._id ?? c.matiere,
      materialRef: mat?.reference ?? '',
      materialName: c.nomMatiere ?? mat?.name ?? 'Matière',
      quantity: c.quantiteUnitaireNecessaire,
      unit: c.uniteMesure ?? mat?.uniteMesure ?? '',
    };
  });
  return {
    id: o._id ?? o.id,
    ref: o.code,
    status: STATUT_MAP[o.statut] ?? o.statut,
    operatorId: o.assigneA?._id ?? o.assigneA ?? null,
    operatorName: o.assigneA?.name ?? null,
    plannedDate: o.datePrevue ?? o.dateCreation,
    createdBy: o.creePar?.name ?? o.createdByName ?? '—',
    createdAt: o.dateCreation ?? o.createdAt,
    startedAt: o.dateDemarrage,
    finishedAt: o.dateFin,
    items: [
      {
        productId: product?._id ?? product?.id ?? o.produit,
        ref: product?.reference ?? '',
        name: product?.nom ?? product?.name ?? 'Produit',
        quantity: o.quantiteAFabriquer,
        composition,
      },
    ],
  };
};

const mapMovement = (v, materialById = {}, userById = {}) => ({
  id: v._id ?? v.id,
  date: v.dateMouvement ?? v.createdAt,
  type: v.type === 'ENTREE' ? 'Entrée' : 'Sortie',
  quantity: v.type === 'ENTREE' ? v.quantite : -v.quantite,
  unit: materialById[v.matiere]?._id ? materialById[v.matiere].uniteMesure : '',
  orderRef: v.ordreFabrication?.code ?? null,
  by: userById[v.utilisateur]?.name ?? '—',
});

// ---------- fetchers ----------

const fetchAll = async (url) => unwrap((await http.get(url)).data);

export const apiMaterials = {
  list: async () => (await fetchAll('/materials')).map(mapMaterial),
  get: async (id) => mapMaterial(await fetchOne(`/materials/${id}`)),
};

const fetchOne = async (url) => unwrap((await http.get(url)).data);

export const apiProducts = {
  list: async () => {
    const [produits, compositions, mats] = await Promise.all([
      fetchAll('/produits'),
      fetchAll('/compositions').catch(() => []),
      apiMaterials.list().catch(() => mockMaterials),
    ]);
    const matById = Object.fromEntries(mats.map((m) => [m.id, m]));
    const compByProduct = {};
    for (const c of compositions) {
      const pid = c.produit?._id ?? c.produit;
      (compByProduct[pid] ??= []).push(c);
    }
    return produits.map((p) => {
      const comp = (compByProduct[p._id] ?? []).map((c) => {
        const m = matById[c.matiere?._id ?? c.matiere] ?? c.matiere;
        return {
          materialId: c.matiere?._id ?? c.matiere,
          materialRef: m?.ref ?? '',
          materialName: m?.name ?? 'Matière',
          quantity: c.quantiteNecessaire,
          unit: m?.unit ?? '',
        };
      });
      return { id: p._id, ref: p.reference, name: p.nom, description: p.description, composition: comp, orderCount: 0 };
    });
  },
};

export const apiOrders = {
  list: async () => {
    const [ordres, produits, mats] = await Promise.all([
      fetchAll('/ordres'),
      apiProducts.list().catch(() => mockProducts),
      apiMaterials.list().catch(() => mockMaterials),
    ]);
    // mapOrder expects backend product shape; adapt mapped products
    const backendProductById = {};
    for (const p of produits) {
      backendProductById[p.id] = { _id: p.id, reference: p.ref, nom: p.name, name: p.name };
    }
    const backendMatById = {};
    for (const m of mats) {
      backendMatById[m.id] = { _id: m.id, reference: m.ref, name: m.name, uniteMesure: m.unit };
    }
    return ordres.map((o) => mapOrder(o, backendProductById, backendMatById));
  },
  mesOrdres: async () => {
    const [ordres, produits, mats] = await Promise.all([
      fetchAll('/ordres/mes-ordres'),
      apiProducts.list().catch(() => mockProducts),
      apiMaterials.list().catch(() => mockMaterials),
    ]);
    const backendProductById = Object.fromEntries(produits.map((p) => [p.id, { _id: p.id, reference: p.ref, nom: p.name, name: p.name }]));
    const backendMatById = Object.fromEntries(mats.map((m) => [m.id, { _id: m.id, reference: m.ref, name: m.name, uniteMesure: m.unit }]));
    return ordres.map((o) => mapOrder(o, backendProductById, backendMatById));
  },
  historique: async () => {
    const [ordres, produits, mats] = await Promise.all([
      fetchAll('/ordres/historique'),
      apiProducts.list().catch(() => mockProducts),
      apiMaterials.list().catch(() => mockMaterials),
    ]);
    const backendProductById = Object.fromEntries(produits.map((p) => [p.id, { _id: p.id, reference: p.ref, nom: p.name, name: p.name }]));
    const backendMatById = Object.fromEntries(mats.map((m) => [m.id, { _id: m.id, reference: m.ref, name: m.name, uniteMesure: m.unit }]));
    return ordres.map((o) => mapOrder(o, backendProductById, backendMatById));
  },
  get: async (id) => {
    const [o, produits, mats] = await Promise.all([
      fetchOne(`/ordres/${id}`),
      apiProducts.list().catch(() => mockProducts),
      apiMaterials.list().catch(() => mockMaterials),
    ]);
    const backendProductById = Object.fromEntries(produits.map((p) => [p.id, { _id: p.id, reference: p.ref, nom: p.name, name: p.name }]));
    const backendMatById = Object.fromEntries(mats.map((m) => [m.id, { _id: m.id, reference: m.ref, name: m.name, uniteMesure: m.unit }]));
    return mapOrder(o, backendProductById, backendMatById);
  },
  start: (id) => http.patch(`/ordres/${id}/demarrer`),
  finish: (id) => http.patch(`/ordres/${id}/finaliser`),
};

export const apiOperators = {
  list: async () => (await fetchAll('/users/operators')).map(mapOperator),
};

export const apiStock = {
  mouvements: async (materialId) => {
    const url = materialId ? `/stock/mouvements?matiere=${materialId}` : '/stock/mouvements';
    const [mouvements, mats, users] = await Promise.all([
      fetchAll(url),
      apiMaterials.list().catch(() => mockMaterials),
      apiOperators.list().catch(() => mockOperators),
    ]);
    const matById = Object.fromEntries(mats.map((m) => [m.id, m]));
    const userById = Object.fromEntries(users.map((u) => [u.id, u]));
    return mouvements.map((v) => mapMovement(v, matById, userById));
  },
  alertes: () => fetchAll('/stock/alertes').catch(() => []),
  entree: (payload) => http.post('/stock/mouvements', payload),
};
