import { setSystemTime } from "bun:test";
import { renderToString } from "react-dom/server";
import { FooterHydrationFixture } from "./footer-hydration-fixture";

const [instant, path] = process.argv.slice(2);
if (!instant || !path || Number.isNaN(Date.parse(instant))) throw Error("Invalid fixture input");
setSystemTime(new Date(instant));
process.stdout.write(renderToString(<FooterHydrationFixture path={path} />));
