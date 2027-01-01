import { StatusCodes } from "http-status-codes";
import { toast } from "sonner";

import { useCustomMutation } from "@/hooks/useCustomMutation";
import { AuthApi, GoogleSignInRequest } from "@/services/openapi";
import { handleApiError } from "@/services/openapi/handleApiError";

import { apiAuthErrors } from "../data/errors";
import useCompleteAuthSession from "../hooks/useCompleteAuthSession";

const authApi = new AuthApi();

export default function useGoogleSignInMutation() {
  const completeAuthSession = useCompleteAuthSession();

  return useCustomMutation({
    mutationFn: async (variables: GoogleSignInRequest) => {
      return authApi.googleSignIn(variables);
    },
    onError: (error) =>
      handleApiError({
        error,
        errorHandlers: {
          [StatusCodes.BAD_REQUEST]: {
            default: (errorData) => {
              toast.error("Google sign-in failed", {
                description: errorData.detail,
              });
            },
            [apiAuthErrors.Google.NotConfigured]: () => {
              toast.error("Google sign-in is not configured", {
                description:
                  "Add a Google OAuth client ID before using Google sign-in.",
              });
            },
            [apiAuthErrors.Google.InvalidToken]: () => {
              toast.error("Google sign-in failed", {
                description: "The Google sign-in token could not be verified.",
              });
            },
            [apiAuthErrors.Google.AlreadyLinked]: (errorData) => {
              toast.error("Google sign-in failed", {
                description: errorData.detail,
              });
            },
          },
        },
      }),
    onSuccess: (resp) => {
      completeAuthSession(resp.data.tokenValue);
    },
  });
}
