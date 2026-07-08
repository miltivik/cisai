import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { InfiniteData, QueryKey } from "@tanstack/react-query";
import V1ConversationService from "#/api/conversation-service/v1-conversation-service.api";
import type {
  V1AppConversation,
  V1AppConversationPage,
} from "#/api/conversation-service/v1-conversation-service.types";
import { clearConversationLocalStorage } from "#/utils/conversation-local-storage";

type ConversationsCache =
  | InfiniteData<V1AppConversationPage, string | undefined>
  | V1AppConversation[];

const removeConversation = (
  old: ConversationsCache | undefined,
  conversationId: string,
): ConversationsCache | undefined => {
  if (!old) return old;
  if (Array.isArray(old))
    return old.filter((conv) => conv.id !== conversationId);

  return {
    ...old,
    pages: old.pages.map((page) => ({
      ...page,
      items: page.items.filter((conv) => conv.id !== conversationId),
    })),
  };
};

export const useDeleteConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: { conversationId: string }) =>
      V1ConversationService.deleteConversation(variables.conversationId),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["user", "conversations"] });
      const previousConversationQueries =
        queryClient.getQueriesData<ConversationsCache>({
          queryKey: ["user", "conversations"],
        });

      queryClient.setQueriesData<ConversationsCache>(
        { queryKey: ["user", "conversations"] },
        (old) => removeConversation(old, variables.conversationId),
      );

      return { previousConversationQueries };
    },

    onSuccess: (_, variables) => {
      clearConversationLocalStorage(variables.conversationId);
      queryClient.removeQueries({
        queryKey: ["user", "conversation", variables.conversationId],
        exact: true,
      });
    },

    onError: (err, variables, context) => {
      context?.previousConversationQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey as QueryKey, data);
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "conversations"] });
    },
  });
};
