import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getOrganizationBySlug } from "@/features/organizations/queries";
import { OpportunityGrid } from "@/features/opportunities/components/OpportunityGrid";
import { listPublicOpportunities } from "@/features/opportunities/service";

type OpportunitiesPageProps = {
  searchParams: Promise<{
    search?: string;
    category?: string;
  }>;
  organizationId: string;
};

async function OpportunitiesList({
  searchParams,
  organizationId,
}: OpportunitiesPageProps) {
  const params = await searchParams;

  const search = params.search?.trim() ?? "";
  const category = params.category?.trim() ?? "";

  // Retrieve public opportunities
  const result = await listPublicOpportunities({
    q: search,
    category: category,
  });

  // Filter opportunities to include only this organization
  const opportunities = result.items
    .filter(
      (opportunity) =>
        String(opportunity.organization.id) === String(organizationId)
    )
    .map((opportunity) => ({
      ...opportunity,
      organizationName: opportunity.organization.name,
    }));

  return (opportunities && <OpportunityGrid opportunities={opportunities} />);
}

export default async function OrganizationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    search?: string;
    category?: string;
  }>;
}) {
  const { slug } = await params;

  const organization = await getOrganizationBySlug(slug);

  if (!organization) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-16 sm:px-10">
      <h1 className="text-xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
        {organization.name}
      </h1>

      <div className="mt-4 flex flex-row gap-1">
        <div className={organization.logoUrl ? "w-2/3" : "w-full"}>
          <p>{organization.description}</p>

          {organization.websiteUrl && (
            <a
              className="font-medium text-emerald-800 underline underline-offset-4"
              href={organization.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Website
            </a>
          )}
        </div>

        {organization.logoUrl && (
          <Image
            src={organization.logoUrl}
            alt={`${organization.name} logo`}
            width={200}
            height={200}
            className="w-1/3 h-auto object-contain"
          />
        )}
      </div>

      <section aria-label="Organization opportunities" className="mt-8">
        <h2 className="mb-4 text-xl font-semibold">
          Opportunities
        </h2>

        <Suspense fallback={<p>Loading opportunities...</p>}>
          <OpportunitiesList
            searchParams={searchParams}
            organizationId={organization.id}
          />
        </Suspense>
      </section>
    </main>
  );
}