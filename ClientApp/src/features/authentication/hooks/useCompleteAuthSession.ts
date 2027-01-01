import { useNavigate, useSearch } from "@tanstack/react-router";

import { useAuthenticationContext } from "@/contexts/AuthenticationContextProvider";
import { getSafeRedirectUrl } from "@/lib/urlSanitizer";
import { queryClient } from "@/queryClient";
import { AuthSearchSchema } from "@/routes/auth";
import { setAuthToken } from "@/services/api";

export default function useCompleteAuthSession() {
  const navigate = useNavigate();

  const search: AuthSearchSchema = useSearch({
    from: "/auth",
  });

  const { setQueryEnabled } = useAuthenticationContext();

  return (tokenValue: string) => {
    setAuthToken(tokenValue);

    queryClient.invalidateQueries({ queryKey: ["userData"] });

    setQueryEnabled(true);

    queryClient.resetQueries();

    setTimeout(() => {
      const safeRedirect = getSafeRedirectUrl(search?.redirect, "/home");
      navigate({
        to: safeRedirect,
        search: {},
        replace: !!search?.redirect,
      });
    }, 100);
  };
}
