// controllers/clientsController.js
import Client from '../models/Client.js';

export async function listClients(_req, res) {
  const items = await Client.find().limit(200).lean();
  res.json(items);
}

export async function getClient(req, res) {
  const item = await Client.findById(req.params.id).lean();
  if (!item) return res.status(404).json({ ok: false, error: 'Not found' });
  res.json(item);
}

export async function createClient(req, res) {
  const created = await Client.create(req.body);
  res.status(201).json(created);
}

export async function updateClient(req, res) {
  const updated = await Client.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
  if (!updated) return res.status(404).json({ ok: false, error: 'Not found' });
  res.json(updated);
}

export async function deleteClient(req, res) {
  const deleted = await Client.findByIdAndDelete(req.params.id).lean();
  if (!deleted) return res.status(404).json({ ok: false, error: 'Not found' });
  res.json({ ok: true });
}

// 🔑 esta faltaba
export async function getNearbyClients(req, res) {
  const { lat, lng, max = 5000 } = req.query;
  if (!lat || !lng) {
    return res.status(400).json({ ok: false, error: 'lat/lng required' });
  }

  const results = await Client.find({
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(max)
      }
    }
  }).limit(50);

  res.json({ ok: true, data: results });
}
