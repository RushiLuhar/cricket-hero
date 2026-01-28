import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getPages, indexPage, deletePage } from '../api/client'

export function useIndexedPages() {
  const queryClient = useQueryClient()

  const pagesQuery = useQuery({
    queryKey: ['pages'],
    queryFn: getPages,
  })

  const indexMutation = useMutation({
    mutationFn: indexPage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pages'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deletePage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pages'] })
    },
  })

  return {
    pages: pagesQuery.data?.pages ?? [],
    totalPages: pagesQuery.data?.total ?? 0,
    isLoading: pagesQuery.isLoading,
    error: pagesQuery.error?.message,

    indexPage: indexMutation.mutate,
    isIndexing: indexMutation.isPending,
    indexError: indexMutation.error?.message,
    indexResult: indexMutation.data,
    resetIndex: indexMutation.reset,

    deletePage: deleteMutation.mutate,
    isDeleting: deleteMutation.isPending,
    deleteError: deleteMutation.error?.message,
  }
}
