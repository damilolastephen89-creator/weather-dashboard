import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from "vitest";

import {
  getCurrentUser,
  getUserKey,
  getUserData,
  saveUserData
} from "../js/user-storage.js";

const store = new Map();

const localStorageMock = {
  getItem: vi.fn(key =>
    store.has(key) ? store.get(key) : null
  ),

  setItem: vi.fn((key, value) => {
    store.set(key, String(value));
  }),

  removeItem: vi.fn(key => {
    store.delete(key);
  }),

  clear: vi.fn(() => {
    store.clear();
  })
};

beforeEach(() => {
  store.clear();

  vi.stubGlobal(
    "localStorage",
    localStorageMock
  );
});

describe("User Storage", () => {

  it("returns null when no user is signed in", () => {
    expect(getCurrentUser()).toBeNull();
  });

  it("uses guest storage when signed out", () => {
    expect(getUserKey("favorites"))
      .toBe("favorites");
  });

  it("creates account-specific storage keys", () => {
    localStorage.setItem(
      "weatherUser",
      JSON.stringify({
        homeAccountId: "user123"
      })
    );

    expect(getUserKey("favorites"))
      .toBe("favorites_user123");
  });

  it("saves and retrieves preferences", () => {
    saveUserData("favorites", [
      "Lagos",
      "Abuja"
    ]);

    expect(getUserData("favorites"))
      .toEqual(["Lagos", "Abuja"]);
  });

  it("handles invalid stored JSON", () => {
    localStorage.setItem(
      "favorites",
      "invalid-json"
    );

    expect(getUserData("favorites"))
      .toEqual([]);
  });

});
