import { useEffect } from "react";
import { toast } from "sonner";

export default function InstallPrompt() {
  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault();

      toast("Install ChitChat", {
        description: "Install ChitChat on your phone for quick access.",
        duration: Infinity,
        action: {
          label: "Install",
          onClick: async () => {
            event.prompt();

            const result = await event.userChoice;

            if (result.outcome === "accepted") {
              toast.success("ChitChat installation accepted!");
            } else {
              toast("Installation cancelled");
            }
          }
        },
        cancel: {
          label: "Not now",
          onClick: () => toast.dismiss()
        }
      });
    };

    const handleInstalled = () => {
      toast.dismiss();
      toast.success("ChitChat installed successfully!");
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstall
    );

    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstall
      );

      window.removeEventListener(
        "appinstalled",
        handleInstalled
      );
    };
  }, []);

  return null;
}