import Dexie from 'dexie';

const db = new Dexie('WardrobeDB');

db.version(1).stores({
  clothes: '++id, material, category, color, thickness, createdAt',
  tags: '++id, &[type+value]',
  outfits: '++id, occasion, createdAt',
  calendar: '&date, outfitId',
});

export default db;
