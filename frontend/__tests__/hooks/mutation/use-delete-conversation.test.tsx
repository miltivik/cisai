import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import V1ConversationService from "#/api/conversation-service/v1-conversation-service.api";
import { useDeleteConversation } from "#/hooks/mutation/use-delete-conversation";
import type { V1AppConversation } from "#/api/conversation-service/v1-conversation-service.types";

const conversation = (id: string): V1AppConversation =>
  ({
    id,
    created_by_user_id: null,
    sandbox_id: `sandbox-${id}`,
    selected_repository: null,
    selected_branch: null,
    git_provider: null,
    title: id,
    trigger: null,
    pr_number: [],
    llm_model: null,
    metrics: null,
    created_at: "2026-06-30T00:00:00Z",
    updated_at: "2026-06-30T00:00:00Z",
    sandbox_status: "RUNNING",
    execution_status: null,
    conversation_url: null,
    session_api_key: null,
    sub_conversation_ids: [],
  }) as V1AppConversation;

describe("useDeleteConversation", () => {
  it("removes deleted conversations from paginated list caches", async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        mutations: { retry: false },
        queries: { retry: false },
      },
    });
    const conversationsKey = ["user", "conversations", "paginated", 20];
    const deletedConversation = conversation("deleted-conversation");

    queryClient.setQueryData(conversationsKey, {
      pages: [
        {
          items: [conversation("kept-conversation"), deletedConversation],
          next_page_id: null,
        },
      ],
      pageParams: [undefined],
    });
    queryClient.setQueryData(
      ["user", "conversation", deletedConversation.id],
      deletedConversation,
    );

    vi.spyOn(V1ConversationService, "deleteConversation").mockResolvedValue();

    const { result } = renderHook(() => useDeleteConversation(), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      ),
    });

    await result.current.mutateAsync({
      conversationId: deletedConversation.id,
    });

    const cached = queryClient.getQueryData<{
      pages: Array<{ items: V1AppConversation[] }>;
    }>(conversationsKey);

    expect(cached?.pages[0].items.map((item) => item.id)).toEqual([
      "kept-conversation",
    ]);
    expect(
      queryClient.getQueryData([
        "user",
        "conversation",
        deletedConversation.id,
      ]),
    ).toBeUndefined();
  });
});
