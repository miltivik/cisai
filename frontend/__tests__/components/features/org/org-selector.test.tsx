import { screen, render, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { OrgSelector } from "#/components/features/org/org-selector";
import { organizationService } from "#/api/organization-service/organization-service.api";
import * as ToastHandlers from "#/utils/custom-toast-handlers";
import { useSelectedOrganizationStore } from "#/stores/selected-organization-store";
import {
  MOCK_PERSONAL_ORG,
  MOCK_TEAM_ORG_ACME,
  createMockOrganization,
} from "#/mocks/org-handlers";

vi.mock("react-router", () => ({
  useRevalidator: () => ({ revalidate: vi.fn() }),
  useNavigate: () => vi.fn(),
  useLocation: () => ({ pathname: "/" }),
  useMatch: () => null,
}));

vi.mock("#/hooks/query/use-is-authed", () => ({
  useIsAuthed: () => ({ data: true }),
}));

// Mock useConfig to return SaaS mode (organizations are a SaaS-only feature)
vi.mock("#/hooks/query/use-config", () => ({
  useConfig: () => ({ data: { app_mode: "saas" } }),
}));

vi.mock("react-i18next", async () => {
  const actual =
    await vi.importActual<typeof import("react-i18next")>("react-i18next");
  return {
    ...actual,
    useTranslation: () => ({
      t: (key: string, params?: Record<string, string>) => {
        const translations: Record<string, string> = {
          ORG$SELECT_ORGANIZATION_PLACEHOLDER: "Please select an organization",
          ORG$PERSONAL_WORKSPACE: "Personal Workspace",
          ORG$SWITCHED_TO_ORGANIZATION: `You have switched to organization: ${params?.name ?? ""}`,
          ORG$SWITCHED_TO_PERSONAL_WORKSPACE:
            "You have switched to your personal workspace.",
        };
        return translations[key] || key;
      },
      i18n: {
        changeLanguage: vi.fn(),
      },
    }),
  };
});

const renderOrgSelector = () =>
  render(<OrgSelector />, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={new QueryClient()}>
        {children}
      </QueryClientProvider>
    ),
  });

// NativeActionDropdown renders the selected name inside the trigger button.
const getSelectedTrigger = () => screen.getByTestId("dropdown-trigger");
// Click a menuitemradio by accessible name within the open menu role.
// Must be invoked with the same `user` instance used to open the trigger,
// otherwise pointer-state (hover, focus, etc.) is lost between events.
const clickMenuItem = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  const menu = await screen.findByRole("menu");
  const option = within(menu).getByRole("menuitemradio", { name });
  await user.click(option);
  return menu;
};

describe("OrgSelector", () => {
  beforeEach(() => {
    useSelectedOrganizationStore.setState({ organizationId: null });
  });

  it("should not render when user only has a personal workspace", async () => {
    vi.spyOn(organizationService, "getOrganizations").mockResolvedValue({
      items: [MOCK_PERSONAL_ORG],
      currentOrgId: MOCK_PERSONAL_ORG.id,
    });

    const { container } = renderOrgSelector();

    await waitFor(() => {
      expect(container).toBeEmptyDOMElement();
    });
  });

  it("should render when user only has a team organization", async () => {
    vi.spyOn(organizationService, "getOrganizations").mockResolvedValue({
      items: [MOCK_TEAM_ORG_ACME],
      currentOrgId: MOCK_TEAM_ORG_ACME.id,
    });

    const { container } = renderOrgSelector();

    await waitFor(() => {
      expect(container).not.toBeEmptyDOMElement();
    });
    expect(screen.getByTestId("org-selector")).toBeInTheDocument();
  });

  it("should select the first organization after orgs are loaded", async () => {
    vi.spyOn(organizationService, "getOrganizations").mockResolvedValue({
      items: [MOCK_PERSONAL_ORG, MOCK_TEAM_ORG_ACME],
      currentOrgId: MOCK_PERSONAL_ORG.id,
    });

    renderOrgSelector();

    await waitFor(() => {
      expect(getSelectedTrigger()).toHaveTextContent("Personal Workspace");
    });
  });

  it("should show all options when dropdown is opened", async () => {
    const user = userEvent.setup();
    vi.spyOn(organizationService, "getOrganizations").mockResolvedValue({
      items: [
        MOCK_PERSONAL_ORG,
        MOCK_TEAM_ORG_ACME,
        createMockOrganization("3", "Test Organization", 500),
      ],
      currentOrgId: MOCK_PERSONAL_ORG.id,
    });

    renderOrgSelector();

    await waitFor(() => {
      expect(getSelectedTrigger()).toHaveTextContent("Personal Workspace");
    });

    await user.click(getSelectedTrigger());

    const menu = await screen.findByRole("menu");
    const options = within(menu).getAllByRole("menuitemradio");
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveTextContent("Personal Workspace");
    expect(options[1]).toHaveTextContent("Acme Corp");
    expect(options[2]).toHaveTextContent("Test Organization");
  });

  it("should call switchOrganization API when selecting a different organization", async () => {
    const user = userEvent.setup();
    vi.spyOn(organizationService, "getOrganizations").mockResolvedValue({
      items: [MOCK_PERSONAL_ORG, MOCK_TEAM_ORG_ACME],
      currentOrgId: MOCK_PERSONAL_ORG.id,
    });
    const switchOrgSpy = vi
      .spyOn(organizationService, "switchOrganization")
      .mockResolvedValue(MOCK_TEAM_ORG_ACME);

    renderOrgSelector();

    await waitFor(() => {
      expect(getSelectedTrigger()).toHaveTextContent("Personal Workspace");
    });

    await user.click(getSelectedTrigger());
    await clickMenuItem(user, "Acme Corp");

    await waitFor(() => {
      expect(switchOrgSpy).toHaveBeenCalledWith({
        orgId: MOCK_TEAM_ORG_ACME.id,
      });
    });
  });

  it("should keep the trigger mounted while switching organizations", async () => {
    const user = userEvent.setup();
    vi.spyOn(organizationService, "getOrganizations").mockResolvedValue({
      items: [MOCK_PERSONAL_ORG, MOCK_TEAM_ORG_ACME],
      currentOrgId: MOCK_PERSONAL_ORG.id,
    });
    vi.spyOn(organizationService, "switchOrganization").mockImplementation(
      () => new Promise(() => {}), // never resolves
    );

    renderOrgSelector();

    await waitFor(() => {
      expect(getSelectedTrigger()).toHaveTextContent("Personal Workspace");
    });

    await user.click(getSelectedTrigger());
    await clickMenuItem(user, "Acme Corp");

    await waitFor(() => {
      expect(getSelectedTrigger()).toBeInTheDocument();
    });
  });

  it("should display toast with organization name when switching to a team organization", async () => {
    const user = userEvent.setup();
    vi.spyOn(organizationService, "getOrganizations").mockResolvedValue({
      items: [MOCK_PERSONAL_ORG, MOCK_TEAM_ORG_ACME],
      currentOrgId: MOCK_PERSONAL_ORG.id,
    });
    vi.spyOn(organizationService, "switchOrganization").mockResolvedValue(
      MOCK_TEAM_ORG_ACME,
    );
    const displaySuccessToastSpy = vi.spyOn(
      ToastHandlers,
      "displaySuccessToast",
    );

    renderOrgSelector();

    await waitFor(() => {
      expect(getSelectedTrigger()).toHaveTextContent("Personal Workspace");
    });

    await user.click(getSelectedTrigger());
    await clickMenuItem(user, "Acme Corp");

    await waitFor(() => {
      expect(displaySuccessToastSpy).toHaveBeenCalledWith(
        "You have switched to organization: Acme Corp",
      );
    });
  });

  it("should display toast for personal workspace when switching to personal workspace", async () => {
    const user = userEvent.setup();
    useSelectedOrganizationStore.setState({
      organizationId: MOCK_TEAM_ORG_ACME.id,
    });
    vi.spyOn(organizationService, "getOrganizations").mockResolvedValue({
      items: [MOCK_TEAM_ORG_ACME, MOCK_PERSONAL_ORG],
      currentOrgId: MOCK_TEAM_ORG_ACME.id,
    });
    vi.spyOn(organizationService, "switchOrganization").mockResolvedValue(
      MOCK_PERSONAL_ORG,
    );
    const displaySuccessToastSpy = vi.spyOn(
      ToastHandlers,
      "displaySuccessToast",
    );

    renderOrgSelector();

    await waitFor(() => {
      expect(getSelectedTrigger()).toHaveTextContent("Acme Corp");
    });

    await user.click(getSelectedTrigger());
    await clickMenuItem(user, "Personal Workspace");

    await waitFor(() => {
      expect(displaySuccessToastSpy).toHaveBeenCalledWith(
        "You have switched to your personal workspace.",
      );
    });
  });
});
