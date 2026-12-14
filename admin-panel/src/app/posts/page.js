"use client";

import { Newspaper } from "lucide-react";
import ContentManager from "@/components/content/ContentManager";
import {
  useGetPostsQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
} from "@/redux/api/postApiSlice";

const api = {
  useList: useGetPostsQuery,
  useCreate: useCreatePostMutation,
  useUpdate: useUpdatePostMutation,
  useRemove: useDeletePostMutation,
};

export default function PostsPage() {
  return (
    <ContentManager
      kind="post"
      singular="Post"
      plural="Posts"
      description="Write news and blog posts for each website."
      Icon={Newspaper}
      api={api}
    />
  );
}