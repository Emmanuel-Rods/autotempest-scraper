const generateToken = require("./token/token.js");
const fs = require("fs");
const path = require("path");

const sitesmap = "te|hem|cs|cv|cm|eb|ot".split("|");

const baseConfig = {
  domesticonly: "0",
  localization: "any",
  zip: "20007",
  sort: "best_match",
  deduplicationSites: "te|hem|cs|cv|cm|eb|ot|st|fbm",
  rpp: 999,
};

// 1. Fetcher function (now only handles fetching and returning data)
async function fetchAutotempestResults(config) {
  const queryString = new URLSearchParams(config).toString();
  const url = `https://www.autotempest.com/queue-results?${queryString}`;

  console.log("Fetching URL:", url);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "sec-ch-ua-platform": '"Windows"',
        Referer: `https://www.autotempest.com/results?localization=${config.localization}&zip=${config.zip}`,
        "X-Requested-With": "XMLHttpRequest",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36",
        Accept: "application/json, text/javascript, */*; q=0.01",
        "sec-ch-ua":
          '"Google Chrome";v="147", "Not.A/Brand";v="8", "Chromium";v="147"',
        "sec-ch-ua-mobile": "?0",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(
      `Failed to fetch Autotempest queue results for site [${config.sites}]:`,
      error.message,
    );
    return null;
  }
}

async function fetchAllSites(configTemplate, sites) {
  // Create the directory using the zip code
  const zipDir = path.join(__dirname, configTemplate.zip.toString());

  if (!fs.existsSync(zipDir)) {
    fs.mkdirSync(zipDir, { recursive: true });
    console.log(`Created directory: ${zipDir}`);
  }

  for (const site of sites) {
    const currentConfig = { ...configTemplate, sites: site };

    currentConfig.token = generateToken(currentConfig);

    // Fetch the data
    const data = await fetchAutotempestResults(currentConfig);

    if (data) {
      const filePath = path.join(zipDir, `${site}.json`);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
      console.log(`Saved successfully to: ${filePath}`);
    }

    //delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  console.log("\nAll scraping operations completed!");
}

fetchAllSites(baseConfig, sitesmap);
