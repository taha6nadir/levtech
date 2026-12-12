test("an intentionally empty category catalogue stays empty on reload", () => {
  localStorage.setItem("customCategories", "[]");
  jest.isolateModules(() => {
    const reducer = require("./categoriesSlice").default;
    expect(reducer(undefined, { type: "init" }).categories).toEqual([]);
  });
  localStorage.clear();
});
