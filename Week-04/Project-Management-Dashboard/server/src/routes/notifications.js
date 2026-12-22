import { Router } from "express";
import Notification from "../models/Notification.js";
import { requireAuth } from "../middleware/auth.js";
const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort("-createdAt").limit(30);
    res.json({ notifications });
  } catch (error) { next(error); }
});
router.patch("/:id/read", async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, { read: true }, { new: true });
    if (!notification) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Notification was not found." } });
    res.json({ notification });
  } catch (error) { next(error); }
});
export default router;
