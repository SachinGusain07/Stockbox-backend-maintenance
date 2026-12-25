import express from "express";
import Plan from "../models/Plan.js";
import protectRoute from "../utils/protectRoute.js";

const router = express.Router();
const handle = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const list = filter => handle(async (req, res) => {
  const data = await Plan.find(filter).sort({ order: 1, createdAt: 1, _id: 1 }).lean();
  res.set("Cache-Control", "no-store").json({ data });
});

router.get("/", list({ active: true }));

router.get("/admin", protectRoute, list({}));

const fields = ["name", "description", "duration", "price", "salePrice",
  "features", "url", "active", "featured", "order", "offer", "accent"];

// Use the same tie-breakers as the catalogue, including for older plans with order 0.
async function resequence(moved) {
  const rows = await Plan.find({}).sort({ order: 1, createdAt: 1, _id: 1 }).lean();
  if (moved) {
    const index = rows.findIndex(row => String(row._id) === moved.id);
    if (index >= 0) {
      const [row] = rows.splice(index, 1);
      rows.splice(Math.max(0, moved.order - 1), 0, row);
    }
  }
  const updates = [];
  rows.forEach((row, i) => {
    if (row.order !== i + 1) updates.push({
      updateOne: { filter: { _id: row._id }, update: { $set: { order: i + 1 } } }
    });
    if (moved && String(row._id) === moved.id) moved.order = i + 1;
  });
  if (updates.length) await Plan.bulkWrite(updates);
}

router.param("id", (req, res, next, id) => {
  if (!/^[a-f\d]{24}$/i.test(id)) return res.status(400).json({ message: "Invalid plan ID." });
  next();
});

const save = handle(async (req, res) => {
  const plan = req.params.id ? await Plan.findById(req.params.id) : new Plan();
  if (!plan) return res.status(404).json({ message: "Plan no longer exists." });
  for (const key of fields) {
    if (Object.hasOwn(req.body, key)) plan.set(key, req.body[key]);
  }
  await plan.save();
  if (!req.params.id || Object.hasOwn(req.body, "order")) await resequence(plan);
  res.status(req.params.id ? 200 : 201).json({ data: plan });
});

router.post("/", protectRoute, save);
router.patch("/:id", protectRoute, save);
router.delete("/:id", protectRoute, handle(async (req, res) => {
  await Plan.findByIdAndDelete(req.params.id);
  await resequence();
  res.sendStatus(204);
}));

router.use((err, req, res, next) => {
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(err.errors)[0].message });
  }
  next(err);
});

export default router;
