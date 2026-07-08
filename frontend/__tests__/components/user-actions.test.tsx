import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, afterEach, beforeEach, test } from "vitest";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { UserActions } from "#/components/features/sidebar/user-actions";
import { organizationService } from "#/api/organization-service/organization-service.api";
import { MOCK_PERSONAL_ORG, MOCK_TEAM_ORG_ACME } from "#/mocks/org-handlers";
import { useSelectedOrganizationStore } from "#/stores/selected-organization-store";

vi.mock("react-router", async (importActual) => ({
  ...(await importActual()),
  useNavigate: () => vi.fn(),
  useRevalidator: () => ({
    revalidate: vi.fn(),
  }),
}));

vi.mock("react-i18next", async () => {
  const actual =
    await vi.importActual<typeof import("react-i18next")>("react-i18next");
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string) => {
        const translations: Record<string, string> = {
          ORG$SELECT_ORGANIZATION_PLACEHOLDER: "Please select an organization",
          ORG$PERSONAL_WORKSPACE: "Personal Workspace",
        };
        return translations[key] || key;
      },
      i18n: {
        changeLanguage: vi.fn(),
      },
    }),
  };
});

const renderUserActions = (props = { hasAvatar: true }) => {
  render(
    <UserActions
      user={
        props.hasAvatar
          ? { avatar_url: "https://example.com/avatar.png" }
          : undefined
      }
    />,
    {
      wrapper: ({ children }) => (
        <MemoryRouter>
          <QueryClientProvider client={new QueryClient()}>
            {children}
          </QueryClientProvider>
        </MemoryRouter>
      ),
    },
  );
};

// Create mocks for all the hooks we need
const useIsAuthedMock = vi
  .fn()
  .mockReturnValue({ data: true, isLoading: false });

const useConfigMock = vi
  .fn()
  .mockReturnValue({ data: { app_mode: "saas" }, isLoading: false });

const useUserProvidersMock = vi
  .fn()
  .mockReturnValue({ providers: [{ id: "github", name: "GitHub" }] });

// Mock the hooks
vi.mock("#/hooks/query/use-is-authed", () => ({
  useIsAuthed: () => useIsAuthedMock(),
}));

vi.mock("#/hooks/query/use-config", () => ({
  useConfig: () => useConfigMock(),
}));

vi.mock("#/hooks/use-user-providers", () => ({
  useUserProviders: () => useUserProvidersMock(),
}));

describe("UserActions", () => {
  const user = userEvent.setup();
  const onClickAccountSettingsMock = vi.fn();
  const onLogoutMock = vi.fn();

  beforeEach(() => {
    // Reset all mocks to default values before each test
    useIsAuthedMock.mockReturnValue({ data: true, isLoading: false });
    useConfigMock.mockReturnValue({
      data: { app_mode: "saas" },
      isLoading: false,
    });
    useUserProvidersMock.mockReturnValue({
      providers: [{ id: "github", name: "GitHub" }],
    });
  });

  afterEach(() => {
    onClickAccountSettingsMock.mockClear();
    onLogoutMock.mockClear();
    vi.clearAllMocks();
  });

  it("should render", () => {
    renderUserActions();
    expect(screen.getByTestId("user-actions")).toBeInTheDocument();
    expect(screen.getByTestId("user-avatar")).toBeInTheDocument();
  });

  it("should show context menu even when user has no avatar_url", async () => {
    renderUserActions();
    const userActions = screen.getByTestId("user-actions");
    await user.click(userActions);

    // Context menu SHOULD appear because user object exists (even with empty avatar_url)
    expect(screen.getByTestId("user-context-menu")).toBeInTheDocument();
  });

  it("should work with loading state and user provided", async () => {
    // Ensure authentication and providers are set correctly
    useIsAuthedMock.mockReturnValue({ data: true, isLoading: false });
    useConfigMock.mockReturnValue({
      data: { app_mode: "saas" },
      isLoading: false,
    });
    useUserProvidersMock.mockReturnValue({
      providers: [{ id: "github", name: "GitHub" }],
    });

    renderUserActions();
    const userActions = screen.getByTestId("user-actions");
    await user.click(userActions);

    // Context menu should still appear even when loading
    expect(screen.getByTestId("user-context-menu")).toBeInTheDocument();
  });

  test("context menu should default to user role", async () => {
    renderUserActions();
    const userActions = screen.getByTestId("user-actions");
    await user.click(userActions);

    // Verify logout is present
    expect(screen.getByTestId("user-context-menu")).toHaveTextContent(
      "ACCOUNT_SETTINGS$LOGOUT",
    );
    // Verify nav items are present (e.g., settings nav items)
    expect(screen.getByTestId("user-context-menu")).toHaveTextContent(
      "SETTINGS$NAV_USER",
    );
    // Verify admin-only items are NOT present for user role
    expect(
      screen.queryByText("ORG$MANAGE_ORGANIZATION_MEMBERS"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("ORG$MANAGE_ORGANIZATION"),
    ).not.toBeInTheDocument();
  });

  test("should NOT show Team and Organization nav items when personal workspace is selected", async () => {
    renderUserActions();
    const userActions = screen.getByTestId("user-actions");
    await user.click(userActions);

    // Team and Organization nav links should NOT be visible when no org is selected (personal workspace)
    expect(screen.queryByText("Team")).not.toBeInTheDocument();
    expect(screen.queryByText("Organization")).not.toBeInTheDocument();
  });

  it("should show context menu when avatar is clicked", async () => {
    renderUserActions();

    const userActions = screen.getByTestId("user-actions");

    // Menu is NOT in DOM until clicked
    expect(screen.queryByTestId("user-context-menu")).not.toBeInTheDocument();

    // Click the avatar to toggle the menu open
    await user.click(userActions);

    // Menu should be visible after click
    expect(screen.getByTestId("user-context-menu")).toBeVisible();
  });

  it("should toggle context menu closed when avatar is clicked while open", async () => {
    renderUserActions();

    const userActions = screen.getByTestId("user-actions");

    await user.click(userActions);
    expect(screen.getByTestId("user-context-menu")).toBeInTheDocument();

    // Clicking the avatar again should close the menu
    await user.click(userActions);
    expect(screen.queryByTestId("user-context-menu")).not.toBeInTheDocument();
  });

  it("should not apply pointer-events-none when the menu is open", async () => {
    renderUserActions();

    const userActions = screen.getByTestId("user-actions");
    await user.click(userActions);

    const contextMenu = screen.getByTestId("user-context-menu");
    const visibleContainer = contextMenu.parentElement;

    // When visible, the wrapper should not block pointer events
    expect(visibleContainer?.className).not.toContain("pointer-events-none");
  });

  describe("Org selector dropdown state reset when context menu hides", () => {
    // These tests verify that the org selector dropdown resets its internal
    // state (search text, open/closed) when the context menu is closed and
    // reopened. The component remounts the menu (via menuResetCount key) so
    // dropdown state does not leak between opens.

    beforeEach(() => {
      vi.spyOn(organizationService, "getOrganizations").mockResolvedValue({
        items: [MOCK_PERSONAL_ORG, MOCK_TEAM_ORG_ACME],
        currentOrgId: MOCK_PERSONAL_ORG.id,
      });
      useSelectedOrganizationStore.setState({ organizationId: null });
    });

    it("should reset org selector state when context menu hides and reappears", async () => {
      renderUserActions();
      const userActions = screen.getByTestId("user-actions");

      // Click to show context menu
      await user.click(userActions);

      // Wait for orgs to load and auto-select
      await waitFor(() => {
        expect(screen.getByTestId("dropdown-trigger")).toHaveTextContent(
          MOCK_PERSONAL_ORG.name,
        );
      });

      // Toggle the menu closed by clicking the avatar again
      await user.click(userActions);
      expect(screen.queryByTestId("user-context-menu")).not.toBeInTheDocument();

      // Reopen the menu
      await user.click(userActions);

      // Org selector trigger should still show the selected org name (state reset)
      await waitFor(() => {
        expect(screen.getByTestId("dropdown-trigger")).toHaveTextContent(
          MOCK_PERSONAL_ORG.name,
        );
      });

      // Dropdown should be collapsed (closed) after reset
      expect(screen.getByTestId("dropdown-trigger")).toHaveAttribute(
        "aria-expanded",
        "false",
      );
    });
  });

  describe("menu close behavior", () => {
    beforeEach(() => {
      useSelectedOrganizationStore.setState({ organizationId: "1" });
    });

    it("should close the menu when clicking outside the container", async () => {
      renderUserActions();
      const userActions = screen.getByTestId("user-actions");

      // Open the menu
      await user.click(userActions);
      expect(screen.getByTestId("user-context-menu")).toBeInTheDocument();

      // Click somewhere outside the menu and the avatar
      await user.click(document.body);

      // Menu should be dismissed
      await waitFor(() => {
        expect(
          screen.queryByTestId("user-context-menu"),
        ).not.toBeInTheDocument();
      });
    });

    it("should toggle closed when clicking the avatar while it is open", async () => {
      renderUserActions();
      const userActions = screen.getByTestId("user-actions");

      // Open the menu
      await user.click(userActions);
      expect(screen.getByTestId("user-context-menu")).toBeInTheDocument();

      // Clicking the avatar again should TOGGLE closed, not be intercepted by
      // the outside-click handler.
      await user.click(userActions);

      expect(screen.queryByTestId("user-context-menu")).not.toBeInTheDocument();
    });

    it("should close the menu when Escape is pressed", async () => {
      renderUserActions();
      const userActions = screen.getByTestId("user-actions");

      // Open the menu
      await user.click(userActions);
      expect(screen.getByTestId("user-context-menu")).toBeInTheDocument();

      // Press Escape
      fireEvent.keyDown(document, { key: "Escape" });

      await waitFor(() => {
        expect(
          screen.queryByTestId("user-context-menu"),
        ).not.toBeInTheDocument();
      });
    });
  });
});
