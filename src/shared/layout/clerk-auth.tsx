import { SignInButton, UserButton, useUser } from "@clerk/clerk-react";
import { LogIn } from "lucide-react";

export default function ClerkAuth() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="h-8 w-16 animate-pulse rounded-full bg-foreground/5" />
    );
  }

  if (isSignedIn) {
    return <UserButton afterSignOutUrl="/" />;
  }

  return (
    <SignInButton mode="modal">
      <button className="ml-1 flex items-center gap-1.5 rounded-full bg-foreground px-3.5 py-1.5 text-sm font-medium text-background transition-all hover:bg-foreground/90 hover:shadow-lg hover:shadow-foreground/10">
        Sign In
        <LogIn className="h-3.5 w-3.5" />
      </button>
    </SignInButton>
  );
}
