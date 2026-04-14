import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/actions/auth.action";
import CompanyModeSettings from "@/components/CompanyModeSettings";
import Link from "next/link";

const CompanyModePage = async () => {
  const userId = await getCurrentUserId();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="page-container">
      <div
        style={{
          marginBottom: "1rem",
          border: "1px solid var(--primary-200)",
          borderRadius: "12px",
          padding: "0.875rem 1rem",
          background: "var(--primary-50)",
        }}
      >
        <p style={{ margin: 0, color: "var(--gray-700)", fontSize: "0.92rem" }}>
          Looking for role-specific preparation with practice, mock interviews, and full tests?
        </p>
        <Link
          href="/company-prep"
          style={{
            display: "inline-flex",
            marginTop: "0.4rem",
            color: "var(--primary-700)",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Open Company-wise Prep →
        </Link>
      </div>
      <CompanyModeSettings userId={userId} />
    </div>
  );
};

export default CompanyModePage;
