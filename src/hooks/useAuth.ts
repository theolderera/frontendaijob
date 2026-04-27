import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import api from "../lib/axios";
import { useAuthStore, UserRole } from "../store/useAuthStore";

function parseJwt(token: string) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function extractUserFromToken(token: string, setToken: (t: string) => void, setRefreshToken: (t: string) => void, setUser: (u: { id: number; email: string; fullName: string; role: UserRole }) => void, refreshToken?: string) {
  setToken(token);

  const decoded = parseJwt(token);
  if (decoded) {
    // NestJS JWT payload uses: { sub, email, role }
    const role = decoded.role || decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || "Candidate";
    const id = decoded.sub || decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] || decoded.nameid;
    const email = decoded.email || decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"];
    const fullName = decoded.fullName || decoded.name || email;

    setUser({
      id: Number(id),
      email,
      fullName,
      role: role as UserRole,
    });
  }

  if (refreshToken) {
    setRefreshToken(refreshToken);
  }
}

export const useLoginMutation = () => {
  const router = useRouter();
  const { setToken, setRefreshToken, setUser } = useAuthStore((state) => state);

  return useMutation({
    mutationFn: async (payload: unknown) => {
      const response = await api.post("/Auth/login", payload);
      return response.data;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSuccess: (res: any) => {
      const token = res?.data?.token || res?.token;
      const refreshToken = res?.data?.refreshToken || res?.refreshToken;

      if (token) {
        extractUserFromToken(token, setToken, setRefreshToken, setUser, refreshToken);
        router.push("/");
      }
    },
  });
};

export const useRegisterMutation = () => {
  const router = useRouter();
  const { setToken, setRefreshToken, setUser } = useAuthStore((state) => state);

  return useMutation({
    mutationFn: async (payload: unknown) => {
      const response = await api.post("/Auth/register", payload);
      return response.data;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSuccess: (res: any) => {
      // NestJS register also returns tokens — log the user in immediately
      const token = res?.data?.token || res?.token;
      const refreshToken = res?.data?.refreshToken || res?.refreshToken;

      if (token) {
        extractUserFromToken(token, setToken, setRefreshToken, setUser, refreshToken);
        router.push("/");
      } else {
        router.push("/auth/login");
      }
    },
  });
};
