import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

import { AuthMode, authModes } from "../data/enums";
import useGoogleSignIn from "../hooks/useGoogleSignIn";
import GoogleMark from "./GoogleMark";

type ThirdAppsAuthProps = {
  disabled: boolean;
  authMode: AuthMode;
};

const ThirdAppsAuth: React.FC<ThirdAppsAuthProps> = ({
  disabled,
  authMode,
}) => {
  const { buttonContainerRef, enabled, pendingState } = useGoogleSignIn(
    authMode,
    disabled,
  );

  const googleDisabled = disabled || pendingState.isPending || !enabled;
  const googleLabel =
    authMode === authModes.logIn
      ? "Sign in with Google"
      : "Sign up with Google";

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Separator className="w-auto grow" />
        <span>
          OR {authMode === authModes.logIn ? "LOG IN" : "SIGN UP"} WITH
        </span>
        <Separator className="w-auto grow" />
      </div>
      <div className="group relative w-full">
        <Button
          type="button"
          variant="outline"
          className={cn(
            "w-full gap-2 bg-card text-card-foreground shadow-none hover:bg-accent hover:text-accent-foreground",
            enabled &&
              !googleDisabled &&
              "pointer-events-none group-hover:bg-accent group-hover:text-accent-foreground",
          )}
          disabled={googleDisabled}
          tabIndex={enabled && !googleDisabled ? -1 : undefined}
          title={
            enabled
              ? undefined
              : "Google sign-in requires a Google OAuth client ID"
          }
        >
          <GoogleMark />
          <span>{googleLabel}</span>
        </Button>
        {enabled ? (
          <div
            ref={buttonContainerRef}
            className={cn(
              // GIS filled_black paints a short left-aligned button and parks
              // its iframe beside it. Stretch both across the custom control
              // and keep the hit target fully transparent so the left fill
              // cannot pick up leftover Google chrome.
              "absolute inset-0 z-10 overflow-hidden opacity-0",
              "[&>div]:relative [&>div]:block [&>div]:h-full [&>div]:w-full",
              "[&>div>div]:h-full [&>div>div]:w-full",
              "[&_[role=button]]:!h-full [&_[role=button]]:!w-full [&_[role=button]]:!max-w-none",
              "[&_[role=button]]:!border-transparent [&_[role=button]]:!bg-transparent [&_[role=button]]:!shadow-none",
              "[&_[role=button]_*]:!bg-transparent [&_[role=button]_*]:!shadow-none",
              "[&_iframe]:pointer-events-none [&_iframe]:!h-full [&_iframe]:!w-full",
              googleDisabled && "pointer-events-none",
            )}
            aria-busy={pendingState.isPending}
          />
        ) : null}
      </div>
    </div>
  );
};

export default ThirdAppsAuth;
