import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/tn/services/ServiceDetail";
import { JsonLd } from "@/components/JsonLd";
import { servicesList } from "@/lib/services-data";
import { pageMeta } from "@/lib/page-meta";
import { breadcrumbSchema, serviceSchema } from "@/lib/structured-data";

export function generateStaticParams() {
  return servicesList.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = servicesList.find((s) => s.slug === slug);
  if (!service) return {};
  return pageMeta({
    title: `${service.title} | Tilted Needle`,
    description: service.description,
    path: `/services/${service.slug}`,
  });
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const i = servicesList.findIndex((s) => s.slug === slug);
  if (i < 0) notFound();
  const service = servicesList[i];
  const next = servicesList[(i + 1) % servicesList.length];

  return (
    <>
      <ServiceDetail service={service} index={i + 1} total={servicesList.length} next={next} />
      <JsonLd
        data={[
          serviceSchema(service),
          breadcrumbSchema([
            { name: "Our services", path: "/services" },
            { name: service.title, path: `/services/${service.slug}` },
          ]),
        ]}
      />
    </>
  );
}
