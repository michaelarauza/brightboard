// Microsoft Store package (.appx). The three identity values come from Partner Center:
// Product management > Product identity. They are passed in by the GitHub Actions workflow.
module.exports = {
  appId: "com.getbrightboard.app",
  productName: "Brightboard",
  directories: { output: "dist", buildResources: "build" },
  files: ["main.js", "www/**/*", "build/icon.png", "package.json"],
  win: { target: [{ target: "appx", arch: ["x64", "arm64"] }], icon: "build/icon.png" },
  appx: {
    identityName: process.env.MS_IDENTITY_NAME || "ArauzaTechSecurity.Brightboard",
    publisher: process.env.MS_PUBLISHER || "CN=00000000-0000-0000-0000-000000000000",
    publisherDisplayName: process.env.MS_PUBLISHER_DISPLAY_NAME || "Arauza Tech Security LLC",
    applicationId: "Brightboard",
    displayName: "Brightboard: Talk & Routines",
    backgroundColor: "#0F766E",
    languages: ["en-US"],
    showNameOnTiles: false
  }
};
