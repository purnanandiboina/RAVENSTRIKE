export const SupportedPlatforms = Object.freeze([
  "QRadar",
  "CrowdStrike",
  "Sentinel",
  "Elastic",
  "Splunk",
  "Generic"
]);

export function assertSupportedPlatform(platform) {
  if (!SupportedPlatforms.includes(platform)) {
    throw new Error(
      `Unsupported platform: ${platform}. Expected one of: ${SupportedPlatforms.join(", ")}`
    );
  }
}
