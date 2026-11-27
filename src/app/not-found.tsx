import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { projectRoutes, statesConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: statesConfig.notFound.metaTitle,
};

export default function NotFound() {
  const { notFound } = statesConfig;

  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchX />
        </EmptyMedia>
        <EmptyTitle>{notFound.title}</EmptyTitle>
        <EmptyDescription>{notFound.description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href={projectRoutes.list} className={buttonVariants()}>
          {notFound.back}
        </Link>
      </EmptyContent>
    </Empty>
  );
}
