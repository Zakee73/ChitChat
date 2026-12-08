import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "sonner";

const useChatStore = create((set, get) => ({
  users: [],
  selectedUser: null,
  messages: [],
  searchResults: [],
  isUsersLoading: false,
  isMessagesLoading: false,
  isSendingMessage: false,

  getUsers: async () => {
    set({ isUsersLoading: true });

    try {
      const response = await axiosInstance.get("/users");

      set({
        users: response.data.data || response.data.users || [],
      });
    } catch (error) {
      console.error("Get users error:", error);
      toast.error(error.response?.data?.message || "Failed to load users");
    } finally {
      set({ isUsersLoading: false });
    }
  },

  setSelectedUser: (user) => {
    set({ selectedUser: user, messages: [], searchResults: [] });
  },

  getMessages: async (userId) => {
    if (!userId) return;

    set({ isMessagesLoading: true });

    try {
      const response = await axiosInstance.get(`/message/${userId}`);

      set({
        messages: Array.isArray(response.data)
          ? response.data
          : response.data.data || [],
      });
    } catch (error) {
      console.error("Get messages error:", error);
      toast.error(error.response?.data?.message || "Failed to load messages");
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async ({ message = "", file = null, replyTo = null }) => {
    const { selectedUser } = get();

    if (!selectedUser?._id || (!message.trim() && !file)) return null;

    set({ isSendingMessage: true });

    try {
      const formData = new FormData();

      if (message.trim()) formData.append("message", message.trim());
      if (file) formData.append("attachment", file);
      if (replyTo) formData.append("replyTo", replyTo);

      const response = await axiosInstance.post(
        `/message/send/${selectedUser._id}`,
        formData
      );

      const newMessage = response.data.newMessage;

      if (!newMessage) throw new Error("Message response is missing");

      get().addMessage(newMessage);
      return newMessage;
    } catch (error) {
      console.error("Send message error:", error);
      toast.error(error.response?.data?.message || "Failed to send message");
      return null;
    } finally {
      set({ isSendingMessage: false });
    }
  },

  addMessage: (newMessage) => {
    set((state) => {
      if (state.messages.some((item) => item._id === newMessage._id)) {
        return state;
      }

      return { messages: [...state.messages, newMessage] };
    });
  },

  editMessage: async (messageId, message) => {
    try {
      const response = await axiosInstance.patch(
        `/message/edit/${messageId}`,
        { message }
      );

      const updatedMessage = response.data.updatedMessage;

      set((state) => ({
        messages: state.messages.map((item) =>
          item._id === messageId ? updatedMessage : item
        ),
      }));

      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not edit message");
      return false;
    }
  },

  deleteMessage: async (messageId) => {
    try {
      await axiosInstance.delete(`/message/delete/${messageId}`);

      set((state) => ({
        messages: state.messages.filter((item) => item._id !== messageId),
      }));

      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete message");
      return false;
    }
  },

  toggleReaction: async (messageId, emoji) => {
    try {
      const response = await axiosInstance.patch(
        `/message/reaction/${messageId}`,
        { emoji }
      );

      set((state) => ({
        messages: state.messages.map((item) =>
          item._id === messageId
            ? { ...item, reactions: response.data.reactions }
            : item
        ),
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not add reaction");
    }
  },

  searchMessages: async (query) => {
    const { selectedUser } = get();

    if (!selectedUser?._id || !query.trim()) {
      set({ searchResults: [] });
      return;
    }

    try {
      const response = await axiosInstance.get(
        `/message/search/${selectedUser._id}`,
        { params: { q: query.trim() } }
      );

      set({ searchResults: response.data || [] });
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Message search failed");
    }
  },

  clearChat: () => {
    set({
      selectedUser: null,
      messages: [],
      searchResults: [],
    });
  },
}));

export default useChatStore;
