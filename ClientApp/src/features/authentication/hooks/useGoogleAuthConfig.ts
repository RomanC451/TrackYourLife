import { useCustomQuery } from "@/hooks/useCustomQuery";
import { AuthApi } from "@/services/openapi";

const authApi = new AuthApi();

export default function useGoogleAuthConfig() {
  const { query } = useCustomQuery({
    queryKey: ["googleAuthConfig"],
    queryFn: () => authApi.getGoogleAuthConfig().then((res) => res.data),
    staleTime: 1000 * 60 * 10,
  });

  return {
    enabled: query.data?.enabled === true && !!query.data.clientId,
    clientId: query.data?.clientId ?? null,
    isLoading: query.isPending,
  };
}
