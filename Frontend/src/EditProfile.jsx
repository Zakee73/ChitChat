import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from "@/components/ui/avatar";

import axiosInstance from "./lib/axios.js";
import useAuthStore from "./store/useAuthstore.js";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "U";
}

export default function EditProfile() {
  const navigate = useNavigate();

  const authUser = useAuthStore((state) => state.authUser);
  const setAuthUser = useAuthStore((state) => state.setAuthUser);

  const [username, setUsername] = useState(
    authUser?.username || ""
  );

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB");
      event.target.value = "";
      return;
    }

    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const trimmedUsername = username.trim();

    if (!trimmedUsername) {
      toast.error("Username cannot be empty");
      return;
    }

    if (
      trimmedUsername === authUser?.username &&
      !imageFile
    ) {
      toast.info("No changes to save");
      return;
    }

    const formData = new FormData();

    formData.append("username", trimmedUsername);

    if (imageFile) {
      formData.append("coverImage", imageFile);
    }

    setLoading(true);

    try {
      const response = await axiosInstance.patch(
        "/users/profile",
        formData
      );

      const updatedUser = response.data?.data?.user;

      if (!updatedUser) {
        throw new Error("Updated user data not received");
      }

      // Update Zustand and localStorage
      setAuthUser(updatedUser);

      toast.success("Profile updated successfully");

      navigate("/", { replace: true });

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Failed to update profile"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!authUser) return null;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-950 px-4 py-8 text-white">

      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl sm:p-7">

        <Button
          variant="ghost"
          onClick={() => navigate("/")}
          className="mb-5 text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft size={18} className="mr-2" />
          Back
        </Button>

        <h1 className="text-2xl font-bold">
          Edit Profile
        </h1>

        <p className="mt-1 text-sm text-slate-400">
          Change your username and profile picture.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-6"
        >

          {/* Profile picture */}
          <div className="flex flex-col items-center gap-3">

            <label className="relative cursor-pointer">

              <Avatar className="h-24 w-24 border-2 border-slate-700">

                <AvatarImage
                  src={preview || authUser.coverImage || ""}
                  alt="Profile"
                />

                <AvatarFallback className="bg-slate-800 text-xl">
                  {getInitials(username)}
                </AvatarFallback>

              </Avatar>

              <span className="absolute bottom-0 right-0 rounded-full bg-emerald-500 p-2 text-slate-950">
                <Camera size={16} />
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageChange}
              />

            </label>

            <p className="text-xs text-slate-400">
              Change profile picture · Max 5 MB
            </p>

          </div>

          {/* Username */}
          <div className="space-y-2">

            <Label htmlFor="username">
              Username
            </Label>

            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              maxLength={40}
              required
              className="border-slate-700 bg-slate-950"
            />

          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 font-semibold text-slate-950 hover:bg-emerald-400"
          >
            {loading ? "Saving..." : "Save Changes"}
          </Button>

        </form>

      </section>
    </main>
  );
                }
