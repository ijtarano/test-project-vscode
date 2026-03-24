const express = require('express');
const cors = require('cors');
const garments = require('../data/garments.json');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

function normalizeText(text) {
  return String(text || '').toLowerCase().trim();
}

function parseBooleanParam(value) {
  if (value === undefined) {
    return undefined;
  }

  if (value === 'true' || value === true) {
    return true;
  }

  if (value === 'false' || value === false) {
    return false;
  }

  return undefined;
}

function applyFilters(items, query) {
  const q = normalizeText(query.q);
  const category = normalizeText(query.category);
  const store = normalizeText(query.store);
  const available = parseBooleanParam(query.available);

  const minPrice = query.minPrice !== undefined ? Number(query.minPrice) : undefined;
  const maxPrice = query.maxPrice !== undefined ? Number(query.maxPrice) : undefined;

  return items.filter((item) => {
    const matchesText =
      !q ||
      normalizeText(item.name).includes(q) ||
      normalizeText(item.description).includes(q);

    const matchesCategory = !category || normalizeText(item.category) === category;
    const matchesStore = !store || normalizeText(item.store) === store;
    const matchesAvailability = available === undefined || item.availability === available;

    const matchesMinPrice = Number.isNaN(minPrice) || minPrice === undefined || item.price >= minPrice;
    const matchesMaxPrice = Number.isNaN(maxPrice) || maxPrice === undefined || item.price <= maxPrice;

    return (
      matchesText &&
      matchesCategory &&
      matchesStore &&
      matchesAvailability &&
      matchesMinPrice &&
      matchesMaxPrice
    );
  });
}

app.get('/api/health', (_, res) => {
  res.json({ ok: true, service: 'garment-comparison-api' });
});

app.get('/api/garments', (req, res) => {
  const filtered = applyFilters(garments, req.query);

  res.json({
    total: filtered.length,
    items: filtered,
  });
});

app.get('/api/comparisons', (req, res) => {
  const filtered = applyFilters(garments, req.query);

  const groupsMap = filtered.reduce((acc, item) => {
    const key = item.similarityKey || `${normalizeText(item.name)}_${normalizeText(item.category)}`;

    if (!acc[key]) {
      acc[key] = [];
    }

    acc[key].push(item);
    return acc;
  }, {});

  const groups = Object.entries(groupsMap)
    .filter(([, items]) => items.length > 1)
    .map(([key, items]) => {
      const prices = items.map((item) => item.price);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      const cheapestItem = items.find((item) => item.price === minPrice);

      return {
        key,
        title: items[0].name,
        category: items[0].category,
        items,
        summary: {
          storesCompared: items.length,
          priceRange: {
            min: minPrice,
            max: maxPrice,
          },
          cheapestStore: cheapestItem ? cheapestItem.store : null,
        },
      };
    });

  res.json({
    totalGroups: groups.length,
    groups,
  });
});

app.listen(PORT, () => {
  console.log(`Backend API running on http://localhost:${PORT}`);
});
