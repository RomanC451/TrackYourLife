import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { AuthMode, authModes } from "../data/enums";
import useGoogleSignIn from "../hooks/useGoogleSignIn";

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

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Separator className="w-auto grow" />
        <span>
          OR {authMode === authModes.logIn ? "LOG IN" : "SIGN UP"} WITH
        </span>
        <Separator className="w-auto grow" />
      </div>
      <div className="flex flex-wrap gap-4">
        <Button
          type="button"
          variant="outline"
          className="grow space-x-2"
          disabled={disabled}
        >
          <span>Github</span>
        </Button>
        {enabled ? (
          <div
            ref={buttonContainerRef}
            className="flex min-h-10 grow items-center justify-center"
            aria-busy={pendingState.isPending}
          />
        ) : (
          <Button
            type="button"
            variant="outline"
            className="grow space-x-2"
            disabled
            title="Google sign-in requires a Google OAuth client ID"
          >
            <p>Google</p>
          </Button>
        )}
      </div>
    </div>
  );
};

export default ThirdAppsAuth;
