import { useState } from "react";
import { StatusCodes } from "http-status-codes";
import { ErrorOption } from "react-hook-form";
import { toast } from "sonner";

import { useCustomMutation } from "@/hooks/useCustomMutation";
import { AuthApi, LoginUserRequest } from "@/services/openapi";
import { handleApiError } from "@/services/openapi/handleApiError";

import { apiAuthErrors } from "../data/errors";
import { LogInSchema } from "../data/schemas";
import useCompleteAuthSession from "../hooks/useCompleteAuthSession";

const authApi = new AuthApi();

export default function useLoginMutation(
  setError: (
    name: keyof LogInSchema,
    error: ErrorOption,
    options?: {
      shouldFocus: boolean;
    },
  ) => void,
  resendEmailVerification: (email: string) => void,
) {
  const completeAuthSession = useCompleteAuthSession();

  const [emailForVerification, setEmailForVerification] = useState<string>("");

  const loginMutation = useCustomMutation({
    mutationFn: async (variables: LoginUserRequest) => {
      return authApi.loginUser(variables);
    },
    onError: (error, variables) =>
      handleApiError({
        error,
        errorHandlers: {
          [StatusCodes.BAD_REQUEST]: {
            default: (errorData) => {
              toast.error("Failed", { description: errorData.detail });
            },
            [apiAuthErrors.User.InvalidCredentials]: () => {
              toast.error("Invalid credentials", {
                description: " Please check your email and password.",
              });
            },
            [apiAuthErrors.Email.NotVerified]: (errorData) => {
              setEmailForVerification(variables.email ?? "");
              setError("email", {
                type: "custom",
                message: errorData.detail,
              });
              toast.warning(
                "Email not verified. Please check your email and verify it.",
                {
                  action: {
                    label: "Resend email",
                    onClick: () =>
                      resendEmailVerification(emailForVerification),
                  },
                },
              );
            },
          },
        },
        validationErrorsHandler: () =>
          toast.error("Invalid credentials", {
            description: " Please check your email and password.",
          }),
        defaultHandler: () => setEmailForVerification(""),
      }),

    onSuccess: (resp) => {
      completeAuthSession(resp.data.tokenValue);
    },
  });

  return loginMutation;
}
