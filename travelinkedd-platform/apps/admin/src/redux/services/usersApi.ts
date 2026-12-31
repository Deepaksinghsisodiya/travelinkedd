import { baseApi } from '@/redux/services/baseApi';
import type { ApiResponse } from '@/types/common';
import type {
  CreateUserRequest,
  PermissionDto,
  RoleDto,
  StaffUserDto,
  UpdateUserRequest,
  UpsertRoleRequest,
} from '@/types/catalog';

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<ApiResponse<StaffUserDto[]>, { page?: number; pageSize?: number; search?: string }>({
      query: ({ page = 1, pageSize = 20, search }) => ({
        url: '/users',
        params: { page, pageSize, ...(search ? { search } : {}) },
      }),
      providesTags: ['Users'],
    }),
    createUser: builder.mutation<ApiResponse<StaffUserDto>, CreateUserRequest>({
      query: (body) => ({ url: '/users', method: 'POST', body }),
      invalidatesTags: ['Users'],
    }),
    updateUser: builder.mutation<ApiResponse<StaffUserDto>, { id: string; body: UpdateUserRequest }>({
      query: ({ id, body }) => ({ url: `/users/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Users'],
    }),
    deleteUser: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Users'],
    }),

    getRoles: builder.query<ApiResponse<RoleDto[]>, void>({
      query: () => '/roles',
      providesTags: ['Roles'],
    }),
    getPermissions: builder.query<ApiResponse<PermissionDto[]>, void>({
      query: () => '/permissions',
      providesTags: ['Roles'],
    }),
    createRole: builder.mutation<ApiResponse<RoleDto>, UpsertRoleRequest>({
      query: (body) => ({ url: '/roles', method: 'POST', body }),
      invalidatesTags: ['Roles'],
    }),
    updateRole: builder.mutation<ApiResponse<RoleDto>, { id: string; body: UpsertRoleRequest }>({
      query: ({ id, body }) => ({ url: `/roles/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Roles'],
    }),
    deleteRole: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/roles/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Roles'],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetRolesQuery,
  useGetPermissionsQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} = usersApi;
