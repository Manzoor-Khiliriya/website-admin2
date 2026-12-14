"use client";

import { FileText } from "lucide-react";
import ContentManager from "@/components/content/ContentManager";
import {
  useGetPagesQuery,
  useCreatePageMutation,
  useUpdatePageMutation,
  useDeletePageMutation,
} from "@/redux/api/pageApiSlice";

const api = {
  useList: useGetPagesQuery,
  useCreate: useCreatePageMutation,
  useUpdate: useUpdatePageMutation,
  useRemove: useDeletePageMutation,
};

export default function PagesPage() {
  return (
    <ContentManager
      kind="page"
      singular="Page"
      plural="Pages"
      description="Create and manage the pages of each website."
      Icon={FileText}
      api={api}
    />
  );
}