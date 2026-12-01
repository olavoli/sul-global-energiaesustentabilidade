import { main } from "../verbete-operations";
import { fixture, fixtureNow } from "./fixtures";
import { adapterFixture } from "./adapter-fixture";
import { approvedEntry, revision } from "./model";
import { executeRelease } from "./commands";
import { paths, writeJson } from "./store";
console.log("DEMONSTRAÇÃO SINTÉTICA — nenhum subprocesso, rede, PR, merge ou deploy real.");
const f = await adapterFixture();
const original = fixture();
async function blocked(label: string, action: () => Promise<unknown>) {
  try {
    await action();
  } catch (error) {
    console.log(label + ": BLOQUEADO — " + (error as Error).message);
    return;
  }
  throw Error("Demonstração falhou: bloqueio esperado não ocorreu: " + label);
}
try {
  await writeJson(f.root, paths(f.slug).entry, original.entry);
  console.log("1. verbete:prepare (relatório do protótipo isolado)");
  await main(["prepare", "--slug", f.slug], f.root);
  console.log("2. verbete:review (validação documental)");
  await main(["review", "--slug", f.slug], f.root);
  await blocked("3. Aprovação ausente", () =>
    main(["review", "--slug", f.slug, "--apply"], f.root),
  );
  const approved = approvedEntry(original.entry, f.evidence, f.approval, fixtureNow);
  await writeJson(f.root, paths(f.slug).entry, approved);
  console.log(
    "4. Aprovação exclusivamente sintética vinculada à revisão exata:",
    revision(approved),
  );
  await blocked("5. verbete:release sem autorização", () =>
    main(["release", "--slug", f.slug, "--execute"], f.root),
  );
  f.state.fail = "production:dry-run";
  await blocked("6. Release simulado com falha controlada", () =>
    executeRelease(f.root, f.slug, f.authorization, { runner: f.runner, now: f.now }),
  );
  f.state.fail = "";
  await executeRelease(f.root, f.slug, f.authorization, { runner: f.runner, now: f.now });
  const count = (prefix: string) =>
    f.calls.filter((c) => c.args.join(" ").startsWith(prefix)).length;
  if (
    count("gh pr merge") !== 1 ||
    count("bunx wrangler deploy --config") !== 1 ||
    count("bun run build") !== 2
  )
    throw Error("Retomada inesperada.");
  console.log(
    "7. Retomada concluída: merge simulado 1 vez; build/check/dry-run repetidos; deploy simulado 1 vez. Journal persistido e relido.",
  );
} finally {
  await f.cleanup();
}
