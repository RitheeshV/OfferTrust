module.exports = {
  extends: "lighthouse:default",
  settings: {
    formFactor: "desktop",
    screenEmulation: { mobile: false, disabled: false },
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"]
  }
};
