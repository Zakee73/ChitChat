import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import { getReceiverSocketId, io } from "../socket/socket.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import fs from "fs";

const emitToParticipants = (message, event, data) => {
  const participants = [
    String(message.senderId),
    String(message.receiverId),
  ];

  participants.forEach((userId) => {
    const socketId = getReceiverSocketId(userId);

    if (socketId) {
      io.to(socketId).emit(event, data);
    }
  });
};

// SEND MESSAGE
export const sendMessage = async (req, res) => {
  try {
    const senderId = req.user._id;
    const receiverId = req.params.id;
    const message = req.body.message?.trim() || "";
    const file = req.file;
    const replyToId = req.body.replyTo || null;

    if (!message && !file) {
      return res.status(400).json({
        message: "Message or attachment is required",
      });
    }

    let attachment = {};
    let messageType = "text";

    if (file) {
      const uploadedFile = await uploadOnCloudinary(file.path);

      if (!uploadedFile) {
        return res.status(500).json({
          message: "File upload failed",
        });
      }

      const mimeType = file.mimetype;

      if (mimeType.startsWith("image/")) {
        messageType = "image";
      } else if (mimeType.startsWith("video/")) {
        messageType = "video";
      } else {
        messageType = "file";
      }

      attachment = {
        url: uploadedFile.secure_url,
        publicId: uploadedFile.public_id,
        fileName: file.originalname,
        mimeType,
        size: uploadedFile.bytes,
      };
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
      });
    }

    // A reply must belong to this conversation
    if (replyToId) {
      const replyMessage = await Message.findOne({
        _id: replyToId,
        $or: [
          { senderId, receiverId },
          { senderId: receiverId, receiverId: senderId },
        ],
      });

      if (!replyMessage) {
        return res.status(400).json({
          message: "Invalid reply message",
        });
      }
    }

    const newMessage = await Message.create({
      senderId,
      receiverId,
      message,
      messageType,
      attachment,
      replyTo: replyToId,
    });

    conversation.messages.push(newMessage._id);
    await conversation.save();

    const populatedMessage = await Message.findById(newMessage._id)
      .populate("replyTo", "message senderId messageType attachment");

    emitToParticipants(
      populatedMessage,
      "newMessage",
      populatedMessage
    );

    return res.status(201).json({
      newMessage: populatedMessage,
    });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    console.error("Send message error:", error);

    return res.status(500).json({
      message: error.message || "Failed to send message",
    });
  }
};

// GET MESSAGES
export const getMessage = async (req, res) => {
  try {
    const receiverId = req.params.id;
    const senderId = req.user._id;

    const conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    }).populate({
      path: "messages",
      populate: {
        path: "replyTo",
        select: "message senderId messageType attachment",
      },
    });

    return res.status(200).json(conversation?.messages || []);
  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      message: "Failed to load messages",
    });
  }
};

// EDIT MESSAGE — only its sender can edit it
export const editMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;
    const text = req.body.message?.trim();

    if (!text) {
      return res.status(400).json({
        message: "Message cannot be empty",
      });
    }

    const message = await Message.findOne({
      _id: messageId,
      senderId: userId,
    });

    if (!message) {
      return res.status(404).json({
        message: "Message not found or you cannot edit it",
      });
    }

    if (message.messageType !== "text") {
      return res.status(400).json({
        message: "Only text messages can be edited",
      });
    }

    message.message = text;
    message.editedAt = new Date();

    await message.save();

    emitToParticipants(message, "messageUpdated", message);

    return res.status(200).json({
      message: "Message updated",
      updatedMessage: message,
    });
  } catch (error) {
    console.error("Edit message error:", error);

    return res.status(500).json({
      message: "Failed to edit message",
    });
  }
};

// DELETE MESSAGE — only its sender can delete it
export const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id;

    const message = await Message.findOne({
      _id: messageId,
      senderId: userId,
    });

    if (!message) {
      return res.status(404).json({
        message: "Message not found or you cannot delete it",
      });
    }

    await Conversation.updateOne(
      {
        participants: {
          $all: [message.senderId, message.receiverId],
        },
      },
      {
        $pull: { messages: message._id },
      }
    );

    await message.deleteOne();

    emitToParticipants(message, "messageDeleted", {
      messageId: String(messageId),
    });

    return res.status(200).json({
      message: "Message deleted",
      messageId,
    });
  } catch (error) {
    console.error("Delete message error:", error);

    return res.status(500).json({
      message: "Failed to delete message",
    });
  }
};

// ADD / REMOVE REACTION
export const toggleReaction = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    const userId = req.user._id;

    if (
      typeof emoji !== "string" ||
      !emoji.trim() ||
      emoji.length > 16
    ) {
      return res.status(400).json({
        message: "Valid emoji is required",
      });
    }

    const message = await Message.findOne({
      _id: messageId,
      $or: [
        { senderId: userId },
        { receiverId: userId },
      ],
    });

    if (!message) {
      return res.status(404).json({
        message: "Message not found",
      });
    }

    const existingIndex = message.reactions.findIndex(
      (reaction) => String(reaction.userId) === String(userId)
    );

    if (existingIndex !== -1) {
      if (message.reactions[existingIndex].emoji === emoji) {
        message.reactions.splice(existingIndex, 1);
      } else {
        message.reactions[existingIndex].emoji = emoji;
      }
    } else {
      message.reactions.push({ userId, emoji });
    }

    await message.save();

    emitToParticipants(message, "messageReactionUpdated", {
      messageId: String(message._id),
      reactions: message.reactions,
    });

    return res.status(200).json({
      reactions: message.reactions,
    });
  } catch (error) {
    console.error("Reaction error:", error);

    return res.status(500).json({
      message: "Failed to update reaction",
    });
  }
};

// SEARCH MESSAGES IN A CONVERSATION
export const searchMessages = async (req, res) => {
  try {
    const userId = req.user._id;
    const otherUserId = req.params.id;
    const query = req.query.q?.trim();

    if (!query) {
      return res.status(200).json([]);
    }

    const conversation = await Conversation.findOne({
      participants: { $all: [userId, otherUserId] },
    });

    if (!conversation) {
      return res.status(200).json([]);
    }

    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const results = await Message.find({
      _id: { $in: conversation.messages },
      message: { $regex: escapedQuery, $options: "i" },
    })
      .populate("replyTo", "message senderId")
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json(results);
  } catch (error) {
    console.error("Search messages error:", error);

    return res.status(500).json({
      message: "Failed to search messages",
    });
  }
};
