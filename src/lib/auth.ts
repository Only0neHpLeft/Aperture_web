import type { AuthProviderProps } from "react-oidc-context";

export const oidcConfig: AuthProviderProps = {
  authority: import.meta.env.VITE_SPACETIMEAUTH_ISSUER,
  client_id: import.meta.env.VITE_SPACETIMEAUTH_CLIENT_ID,
  redirect_uri: import.meta.env.VITE_SPACETIMEAUTH_REDIRECT_URI,
  post_logout_redirect_uri: import.meta.env.VITE_SPACETIMEAUTH_POST_LOGOUT_URI,
  scope: "openid profile email",
  response_type: "code",
  automaticSilentRenew: true,
  onSigninCallback: () => {
    window.history.replaceState({}, document.title, window.location.pathname);
  },
};
