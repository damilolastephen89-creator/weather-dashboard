import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from "vitest";

const mocks = vi.hoisted(() => ({
  initialize: vi.fn(),
  loginPopup: vi.fn(),
  logoutPopup: vi.fn(),
  getAllAccounts: vi.fn(),
  setActiveAccount: vi.fn(),
  acquireTokenSilent: vi.fn(),
  refreshDashboard: vi.fn(),
  refreshFavorites: vi.fn(),
  refreshRecent: vi.fn(),
  refreshUnits: vi.fn()
}));

vi.mock("@azure/msal-browser", () => ({
  PublicClientApplication: class {
    initialize = mocks.initialize;
    loginPopup = mocks.loginPopup;
    logoutPopup = mocks.logoutPopup;
    getAllAccounts = mocks.getAllAccounts;
    setActiveAccount = mocks.setActiveAccount;
    acquireTokenSilent = mocks.acquireTokenSilent;
  },

  InteractionRequiredAuthError: class extends Error {}
}));

vi.mock("../js/user-dashboard.js", () => ({
  renderUserDashboard: mocks.refreshDashboard
}));

vi.mock("../js/favorites.js", () => ({
  renderFavorites: mocks.refreshFavorites
}));

vi.mock("../js/recent-searches.js", () => ({
  renderRecentSearches: mocks.refreshRecent
}));

vi.mock("../js/units.js", () => ({
  refreshUserUnits: mocks.refreshUnits
}));

const account = {
  homeAccountId: "test-user-123",
  name: "Test User",
  username: "test@example.com"
};

const storage = new Map();

const localStorageMock = {
  getItem: vi.fn(key => storage.get(key) ?? null),

  setItem: vi.fn((key, value) => {
    storage.set(key, String(value));
  }),

  removeItem: vi.fn(key => {
    storage.delete(key);
  })
};

function createDocument() {
  const elements = {
    userInfo: { textContent: "" },
    loginBtn: { textContent: "" }
  };

  return {
    getElementById: vi.fn(id => elements[id] || null),
    elements
  };
}

let auth;
let documentMock;

beforeEach(async () => {
  vi.resetModules();
  vi.clearAllMocks();
  storage.clear();

  mocks.initialize.mockResolvedValue(undefined);
  mocks.getAllAccounts.mockReturnValue([]);
  mocks.loginPopup.mockResolvedValue({ account });
  mocks.logoutPopup.mockResolvedValue(undefined);

  mocks.acquireTokenSilent.mockResolvedValue({
    accessToken: "mock-access-token"
  });

  documentMock = createDocument();

  vi.stubGlobal("document", documentMock);
  vi.stubGlobal("localStorage", localStorageMock);

  vi.stubGlobal("window", {
    location: {
      origin: "https://example.test"
    }
  });

  auth = await import("../js/auth.js");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Microsoft Authentication", () => {

  it("initializes MSAL", async () => {
    expect(mocks.initialize).toHaveBeenCalledTimes(1);
  });

  it("logs in successfully", async () => {
    await auth.login();

    const saved = JSON.parse(
      localStorage.getItem("weatherUser")
    );

    expect(saved.homeAccountId)
      .toBe(account.homeAccountId);

    expect(saved.name)
      .toBe("Test User");

    expect(mocks.loginPopup)
      .toHaveBeenCalledTimes(1);
  });

  it("does not store authentication tokens in weatherUser", async () => {
    await auth.login();

    const saved = JSON.parse(
      localStorage.getItem("weatherUser")
    );

    expect(saved).not.toHaveProperty("accessToken");
    expect(saved).not.toHaveProperty("idToken");
    expect(saved).not.toHaveProperty("refreshToken");
  });

  it("updates the user interface after login", async () => {
    await auth.login();

    expect(documentMock.elements.userInfo.textContent)
      .toContain("Test User");

    expect(documentMock.elements.loginBtn.textContent)
      .toBe("Sign Out");
  });

  it("refreshes personalized features after login", async () => {
    await auth.login();

    expect(mocks.refreshDashboard).toHaveBeenCalled();
    expect(mocks.refreshFavorites).toHaveBeenCalled();
    expect(mocks.refreshRecent).toHaveBeenCalled();
    expect(mocks.refreshUnits).toHaveBeenCalled();
  });

  it("logs out successfully", async () => {
    localStorage.setItem(
      "weatherUser",
      JSON.stringify(account)
    );

    mocks.getAllAccounts.mockReturnValue([account]);

    await auth.logout();

    expect(mocks.logoutPopup).toHaveBeenCalled();

    expect(localStorage.getItem("weatherUser"))
      .toBeNull();
  });

  it("returns a Microsoft Graph access token", async () => {
    localStorage.setItem(
      "weatherUser",
      JSON.stringify(account)
    );

    mocks.getAllAccounts.mockReturnValue([account]);

    const token = await auth.getGraphToken();

    expect(token).toBe("mock-access-token");

    expect(mocks.acquireTokenSilent)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          scopes: ["Files.ReadWrite.AppFolder"],
          account
        })
      );
  });

  it("rejects Graph access when no account exists", async () => {
    await expect(
      auth.getGraphToken()
    ).rejects.toThrow(
      "Please sign in with Microsoft first."
    );
  });

});
