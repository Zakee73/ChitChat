import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import upload from "../middlewares/multer.middleware.js";

import {
  sendMessage,
  getMessage,
  editMessage,
  deleteMessage,
  toggleReaction,
  searchMessages,
} from "../controllers/message.controller.js";

const router = express.Router();

router.post(
  "/send/:id",
  isAuthenticated,
  upload.single("attachment"),
  sendMessage
);

// Keep this route before /:id
router.get(
  "/search/:id",
  isAuthenticated,
  searchMessages
);

router.patch(
  "/edit/:messageId",
  isAuthenticated,
  editMessage
);

router.delete(
  "/delete/:messageId",
  isAuthenticated,
  deleteMessage
);

router.patch(
  "/reaction/:messageId",
  isAuthenticated,
  toggleReaction
);

router.get(
  "/:id",
  isAuthenticated,
  getMessage
);

export default router;
