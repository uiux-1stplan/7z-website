import { ClerkProvider, SignIn } from "@clerk/nextjs";

export default function AdminSignInPage() {
  return (
    <ClerkProvider>
      <div className="admin-signin-shell">
        <div className="admin-signin-card">
          <div className="admin-signin-brand">
            <img
              src="/assets/brand/nexus-on-dark.png"
              alt="7Z Magic"
              width={160}
              height={42}
              className="admin-signin-logo"
            />
            <span className="admin-signin-badge">7Z ADMIN v2</span>
            <h1>7Z ADMIN v2 — Executive Command Center</h1>
            <p>Restricted to authorized 7Z Magic administrators.</p>
          </div>
          <SignIn
            path="/admin/sign-in"
            routing="path"
            forceRedirectUrl="/admin"
            fallbackRedirectUrl="/admin"
            appearance={{
              variables: {
                colorBackground: "#0d1322",
                colorInputBackground: "#090d16",
                colorInputText: "#f8fafc",
                colorText: "#f8fafc",
                colorTextSecondary: "#94a3b8",
                colorPrimary: "#2563eb",
                borderRadius: "0.75rem",
              },
              elements: {
                cardBox: "shadow-none border-0 bg-transparent w-full",
                card: "shadow-none border-0 bg-transparent p-0",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
                socialButtonsRoot: "hidden",
                socialButtonsBlockButton: "hidden",
                dividerRow: "hidden",
                formButtonPrimary:
                  "bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold",
                footerAction: "hidden",
                footerActionLink: "hidden",
              },
            }}
          />
        </div>
      </div>
    </ClerkProvider>
  );
}
