// path: /src/hooks/useMenu.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

/**
 * React Query hooks for menu management
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

import { MenuItem } from '@/types';

/**
 * Fetch all menu items
 */
export function useMenu(filters?: { category?: string; available?: boolean }) {
  const queryParams = new URLSearchParams();

  if (filters?.category) {
    queryParams.append('category', filters.category);
  }

  if (filters?.available !== undefined) {
    queryParams.append('available', filters.available.toString());
  }

  return useQuery({
    queryKey: ['menu', filters],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/api/menu?${queryParams.toString()}`);

      if (!response.ok) {
        throw new Error('Failed to fetch menu');
      }

      const data = await response.json();
      return data.data as MenuItem[];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
  });
}

/**
 * Fetch single menu item
 */
export function useMenuItem(id: string) {
  return useQuery({
    queryKey: ['menu', id],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/api/menu/${id}`);

      if (!response.ok) {
        throw new Error('Failed to fetch menu item');
      }

      const data = await response.json();
      return data.data as MenuItem;
    },
    enabled: !!id,
  });
}

/**
 * Create menu item (admin only)
 */
export function useCreateMenuItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (menuItemData: any) => {
      const response = await fetch(`${API_URL}/api/menu`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(menuItemData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create menu item');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate menu queries to refetch
      queryClient.invalidateQueries({ queryKey: ['menu'] });
    },
  });
}

/**
 * Update menu item (admin only)
 */
export function useUpdateMenuItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await fetch(`${API_URL}/api/menu/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update menu item');
      }

      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['menu'] });
      queryClient.invalidateQueries({ queryKey: ['menu', variables.id] });
    },
  });
}

/**
 * Delete menu item (admin only)
 */
export function useDeleteMenuItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`${API_URL}/api/menu/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete menu item');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu'] });
    },
  });
}
