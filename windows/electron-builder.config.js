// Microsoft Store package (.appx). The three identity values come from Partner Center:
// Product management > Product identity. They are passed in by the GitHub Actions workflow.
module.exports = {
  appId: "com.getbrightboard.app",
  productName: "Brightboard",
  directories: { output: "dist", buildResources: "build" },
  files: ["main.js", "www/**/*", "build/icon.png", "package.json"],
  win: { target: [{ target: "appx", arch: ["x64", "arm64"] }], icon: "build/icon.png" },
  appx: {
    identityName: process.env.MS_IDENTITY_NAME || "ArauzaTechSecurity.BrightboardTalkRoutines",
    publisher: process.env.MS_PUBLISHER || "CN=F77166C6-90CC-4128-BE44-E2AAC90BEDCF",
    publisherDisplayName: process.env.MS_PUBLISHER_DISPLAY_NAME || "Arauza Tech Security",
    applicationId: "Brightboard",
    displayName: "Brightboard: Talk & Routines",
    backgroundColor: "#0F766E",
    languages: ["en-US"],
    showNameOnTiles: false
  }
};
