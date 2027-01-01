import { useEffect, useRef } from "react";
import { useLocalStorage } from "usehooks-ts";
import { v4 as uuidv4 } from "uuid";
import { toast } from "sonner";

import { AuthMode, authModes } from "../data/enums";
import { loadGoogleIdentityServices } from "../lib/googleIdentityServices";
import useGoogleAuthConfig from "./useGoogleAuthConfig";
import useGoogleSignInMutation from "../mutations/useGoogleSignInMutation";

export default function useGoogleSignIn(authMode: AuthMode, disabled: boolean) {
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const { enabled, clientId } = useGoogleAuthConfig();
  const { mutate: signInWithGoogle, pendingState } = useGoogleSignInMutation();

  const [deviceId, setDeviceId] = useLocalStorage("deviceId", uuidv4(), {
    serializer: (v) => v,
    deserializer: (v) => v,
  });

  useEffect(() => {
    const container = buttonContainerRef.current;
    if (!container || !enabled || !clientId || disabled) {
      return;
    }

    let cancelled = false;

    loadGoogleIdentityServices()
      .then(() => {
        if (cancelled || !window.google || !buttonContainerRef.current) {
          return;
        }

        buttonContainerRef.current.innerHTML = "";

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (!response.credential) {
              toast.error("Google sign-in failed", {
                description: "Google did not return a sign-in credential.",
              });
              return;
            }

            signInWithGoogle(
              { idToken: response.credential, deviceId },
              { onSuccess: () => setDeviceId(deviceId) },
            );
          },
          cancel_on_tap_outside: true,
        });

        window.google.accounts.id.renderButton(buttonContainerRef.current, {
          theme: "outline",
          size: "large",
          text: authMode === authModes.logIn ? "signin_with" : "signup_with",
          width: buttonContainerRef.current.offsetWidth || 160,
          logo_alignment: "left",
        });
      })
      .catch(() => {
        toast.error("Google sign-in unavailable", {
          description: "Could not load Google Identity Services.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [
    authMode,
    clientId,
    deviceId,
    disabled,
    enabled,
    setDeviceId,
    signInWithGoogle,
  ]);

  return {
    buttonContainerRef,
    enabled,
    pendingState,
  };
}
