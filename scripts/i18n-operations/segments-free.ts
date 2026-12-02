import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { append, loadBook, locked, checkBudget, durableCheckpoints } from "./ledger";
import { fingerprint, reservation, nanos } from "./policy";
import { freeMargin, freePolicy, type FreeQuotaSource } from "./free-policy";
import { payload, request, decode } from "./translation";
import { cost } from "../i18n-real-pilot/budget";
import { models, type Transport } from "../i18n-real-pilot/adapters";
import type { Segment, Locale } from "../i18n-simulation/pipeline";

/** Content adapter only: the existing shared ledger and financial policies remain authoritative. */
export async function freeSegments(
  root: string,
  input: {
    identity: string;
    revision: string;
    locale: Locale;
    segments: Segment[];
    assertCurrent(): Promise<void>;
  },
  options: {
    credentials: { account: string; token: string };
    freeQuota: FreeQuotaSource;
    transport?: Transport;
    persist?: (directory: string) => Promise<void>;
  },
) {
  if (
    process.env.I18N_EXECUTION_MODE !== "free-only" ||
    process.env.I18N_OPERATIONS_ALLOW_PAID !== undefined ||
    process.env.I18N_AUTO_ALLOW_PAID !== undefined
  )
    throw Error("free-only-required");
  if (
    !/^[a-f0-9]{32}$/i.test(options.credentials.account) ||
    !options.credentials.token.trim() ||
    /[\r\n]/.test(options.credentials.token)
  )
    throw Error("invalid-credentials");
  if (process.env.CI === "true" && !options.persist) throw Error("durable-state-required");
  // One bounded request. Oversized entries stop at the existing input limit, never truncate.
  const body = payload(input.segments, input.locale),
    reserved = reservation(body);
  const run = fingerprint({
    purpose: "topic-translation-v1",
    source: input.revision,
    identity: input.identity,
    locale: input.locale,
    body,
    model: models.cloudflare,
  });
  const dir = join(root, "i18n/storage"),
    file = join(dir, "topic-translations", run + ".json");
  return locked(dir, () =>
    durableCheckpoints.run(options.persist ?? (async () => {}), async () => {
      await input.assertCurrent();
      let book = await loadBook(dir);
      const prior = book.runs.get(run);
      if (prior) {
        if (prior.state !== "complete") throw Error("translation-reconcile-before-retry");
        const bytes = await readFile(file, "utf8");
        if (
          book.events.find((e) => e.run === run && e.kind === "complete")?.data.checkpointHash !==
          fingerprint(bytes)
        )
          throw Error("translation-checkpoint-invalid");
        return { run, translations: decode(JSON.parse(bytes), input.segments) };
      }
      const month = new Date().toISOString().slice(0, 7);
      checkBudget(book, input.identity, month, "regular", reserved);
      const quota = freeMargin(
        book.events,
        await options.freeQuota.read(),
        1,
        fingerprint(options.credentials.account),
      );
      book = await append(dir, book, "reserve", run, {
        article: input.identity,
        month,
        pool: "regular",
        reserved,
        executionMode: "free-only",
        purpose: "topic-translation",
        sourceRevision: input.revision,
        locale: input.locale,
        model: models.cloudflare,
        payloadSha256: fingerprint(body),
      });
      const call = `${input.locale}:0`;
      try {
        await input.assertCurrent();
        book = await append(dir, book, "free-quota-reserve", run, {
          call,
          day: quota.day,
          accountHash: quota.accountHash,
          neurons: freePolicy.callNeurons,
          version: freePolicy.version,
          snapshot: quota,
        });
        book = await append(dir, book, "dispatch", run, { call });
        const result = await request(
          input.segments,
          input.locale,
          options.credentials,
          options.transport,
          true,
        );
        const calculated = nanos(
          cost("cloudflare", result.usage.prompt_tokens, result.usage.completion_tokens),
        );
        book = await append(dir, book, "usage", run, {
          call,
          calculated,
          inputTokens: result.usage.prompt_tokens,
          outputTokens: result.usage.completion_tokens,
          neurons: result.usage.neurons ?? null,
          providerReportedCost: null,
        });
        if (calculated > reserved) throw Error("usage-exceeds-reservation");
        if (result.usage.neurons !== undefined && result.usage.neurons > freePolicy.callNeurons)
          throw Error("free-usage-unverifiable");
        const translations = decode(result, input.segments);
        await input.assertCurrent();
        await mkdir(join(dir, "topic-translations"), { recursive: true });
        const bytes = JSON.stringify(result);
        await writeFile(file, bytes, { flag: "wx", mode: 0o600 });
        await append(dir, book, "complete", run, {
          checkpointHash: fingerprint(bytes),
          output: file,
        });
        return { run, translations };
      } catch (error) {
        // Retain exposure and dispatch evidence; an uncertain request is never automatically repeated.
        book = await loadBook(dir);
        if (["reserved", "running"].includes(book.runs.get(run)?.state ?? ""))
          await append(dir, book, "failed", run, {
            code: "topic-translation-failed",
            billingConfirmed: null,
          });
        throw error;
      }
    }),
  );
}
