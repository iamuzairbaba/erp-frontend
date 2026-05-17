import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../lib/api.js";

export function useCrudResource({ key, endpoint }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: [key],
    queryFn: async () => {
      const response = await apiClient.get(endpoint);
      return response.data.items || response.data.users || response.data.roles || [];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [key] });

  const create = useMutation({
    mutationFn: async (payload) => {
      const response = await apiClient.post(endpoint, payload);
      return response.data;
    },
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: async ({ id, payload }) => {
      const response = await apiClient.put(`${endpoint}/${id}`, payload);
      return response.data;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id) => {
      const response = await apiClient.delete(`${endpoint}/${id}`);
      return response.data;
    },
    onSuccess: invalidate,
  });

  return {
    ...query,
    items: query.data || [],
    create,
    update,
    remove,
    saving: create.isPending || update.isPending || remove.isPending,
  };
}
