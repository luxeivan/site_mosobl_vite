import { test, expect } from "@playwright/test";

// Горизонтальный скролл: страница не должна ездить вправо ни на одной ширине.
// Раньше ехала из-за закрытых «спаркованных» панелей (поиск с left: 100%,
// подсказки в шапке) и меню, которое не помещалось в 1024–1200.
const ROUTES = [
  "/",
  "/plannedOutages",
  "/chargingStations",
  "/informationDisclosures",
  "/mycareer",
  "/antiCorruption",
];

const WIDTHS = [390, 768, 1024, 1440];

test.describe("горизонтальный скролл", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "cookie", value: "Y", url: baseURL }]);
  });

  for (const width of WIDTHS) {
    test(`ширина ${width}px: нечего скроллить вправо`, async ({ page }) => {
      test.slow();
      await page.setViewportSize({ width, height: 900 });

      const problems = [];
      for (const route of ROUTES) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        await page.waitForLoadState("networkidle").catch(() => {});

        const result = await page.evaluate(() => {
          window.scrollTo(300, 0);
          const offenders = [...document.querySelectorAll("body *")]
            .filter((el) => {
              const box = el.getBoundingClientRect();
              const style = getComputedStyle(el);
              return (
                box.right > window.innerWidth + 2 &&
                box.width > 0 &&
                box.height > 0 &&
                style.opacity !== "0" &&
                style.visibility !== "hidden"
              );
            })
            .slice(0, 3)
            .map((el) => `${el.tagName.toLowerCase()}.${String(el.className || "").split(" ")[0]}`);
          return { scrollX: window.scrollX, offenders };
        });

        if (result.scrollX > 0) {
          problems.push(`${route}: поехал на ${result.scrollX}px (${result.offenders.join(", ")})`);
        }
      }

      expect(problems).toEqual([]);
    });
  }
});
