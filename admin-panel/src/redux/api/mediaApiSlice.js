
import { apiSlice } from "./apiSlice";

export const mediaApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMedia: builder.query({
      query: (siteId) => `/admin/media?site=${siteId}`,
      providesTags: ["Media"],
    }),

    uploadMedia: builder.mutation({
      query: (formData) => ({
        url: "/admin/media/upload",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Media"],
    }),

    deleteMedia: builder.mutation({
      query: (id) => ({
        url: `/admin/media/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Media"],
    }),
  }),
});

export const {
  useGetMediaQuery,
  useLazyGetMediaQuery,
  useUploadMediaMutation,
  useDeleteMediaMutation,
} = mediaApiSlice;
