"use client";

import { use } from "react";

import { WidgetView } from "@/modules/widget/ui/views/widget-view";

interface Props {
  searchParams: Promise<{
    organizationId: string;
  }>
};

const Page = ({ searchParams }: Props) => {
  const { organizationId } = use(searchParams);
  
  // Fallback for direct access during development
  const finalOrgId = organizationId || "org_31QtvqJKwhtvop04esLJMkmFouB";

  return (
    <WidgetView organizationId={finalOrgId} />
  );
};

export default Page;
