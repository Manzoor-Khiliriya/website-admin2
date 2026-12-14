import { apiSlice } from "./apiSlice";

export const pageApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPages: builder.query({
      query: (siteId) => `/admin/pages?site=${siteId}`,
      providesTags: ["Page"],
    }),
    createPage: builder.mutation({
      query: (data) => ({ url: "/admin/pages", method: "POST", body: data }),
      invalidatesTags: ["Page"],
    }),
    updatePage: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/admin/pages/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Page"],
    }),
    deletePage: builder.mutation({
      query: (id) => ({ url: `/admin/pages/${id}`, method: "DELETE" }),
      invalidatesTags: ["Page"],
    }),
  }),
});

export const {
  useGetPagesQuery,
  useLazyGetPagesQuery,
  useCreatePageMutation,
  useUpdatePageMutation,
  useDeletePageMutation,
} = pageApiSlice;