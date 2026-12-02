import { ClerkProvider, SignIn } from "@clerk/nextjs";

export default function AdminSignInPage() {
  return (
    <ClerkProvider>
      <div className="admin-signin-shell">
        <div className="admin-signin-card">
          <div className="admin-signin-brand">
            <span className="admin-signin-badge">7Z ADMIN v2</span>
            <h1>Executive Command Center</h1>
            <p>Sign in with an authorized 7Z Magic administrator account.</p>
          </div>
          <SignIn
            path="/admin/sign-in"
            routing="path"
            forceRedirectUrl="/admin"
          />
        </div>
      </div>
    </ClerkProvider>
  );
}
