import { apiSlice } from "./apiSlice";

export const siteApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSites: builder.query({
      query: () => "/admin/sites",
      providesTags: ["Site"],
    }),

    getSiteById: builder.query({
      query: (id) => `/admin/sites/${id}`,
      providesTags: ["Site"],
    }),

    createSite: builder.mutation({
      query: (data) => ({
        url: "/admin/sites",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Site"],
    }),

    updateSite: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/admin/sites/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Site"],
    }),
  }),
});

export const {
  useGetSitesQuery,
  useGetSiteByIdQuery,
  useCreateSiteMutation,
  useUpdateSiteMutation,
} = siteApiSlice;