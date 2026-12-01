import type { PullRequest } from "./model";
import { releaseGate } from "./model";
import { z } from "zod";

export type Step =
  | "preflight"
  | "snapshot"
  | "merge"
  | "post-merge-ci"
  | "checkout"
  | "install"
  | "build"
  | "check"
  | "dry-run"
  | "deploy"
  | "smoke"
  | "public";
export type Event = {
  step: Step;
  state: "started" | "completed" | "failed";
  at: string;
  result?: string;
};
export const eventSchema = z
  .object({
    step: z.enum([
      "preflight",
      "snapshot",
      "merge",
      "post-merge-ci",
      "checkout",
      "install",
      "build",
      "check",
      "dry-run",
      "deploy",
      "smoke",
      "public",
    ]),
    state: z.enum(["started", "completed", "failed"]),
    at: z.string().datetime(),
    result: z.string().optional(),
  })
  .strict()
  .refine(
    (e) => e.state !== "completed" || typeof e.result === "string",
    "Etapa concluída exige resultado registrado.",
  );
export interface ReleasePorts {
  now(): Date;
  pr(): Promise<PullRequest>;
  run(
    step: Step,
    context: { mergeSha?: string; previousVersion?: string; artifact?: string },
  ): Promise<string>;
  record(event: Event): Promise<void>;
}
/** Every dependency is awaited. No cached build/check/dry-run survives a failed attempt. */
export async function runRelease(
  input: { slug: string; contentHash: string; authorization: unknown; history: Event[] },
  ports: ReleasePorts,
) {
  input.history = z.array(eventSchema).parse(input.history);
  if (input.history.some((e) => e.step === "deploy" && e.state === "started"))
    throw Error(
      "Deploy já tentado: reconciliar resultado/versão ativa; nunca repetir automaticamente.",
    );
  const merged = [...input.history]
    .reverse()
    .find((e) => e.step === "merge" && e.state === "completed")?.result;
  if (!merged && input.history.some((e) => e.step === "merge" && e.state === "started"))
    throw Error("Resultado do merge incerto; reconciliar no GitHub antes de retomar.");
  releaseGate(
    input.authorization,
    input.slug,
    input.contentHash,
    await ports.pr(),
    ports.now(),
    merged,
  );
  const context: { mergeSha?: string; previousVersion?: string; artifact?: string } = {
    mergeSha: merged,
  };
  let completed: Step | undefined;
  for (const step of [
    "preflight",
    "snapshot",
    "merge",
    "post-merge-ci",
    "checkout",
    "install",
    "build",
    "check",
    "dry-run",
    "deploy",
    "smoke",
    "public",
  ] as const) {
    if (step === "merge" && merged) {
      completed = "merge";
      continue;
    }
    if (step === "dry-run" && completed !== "check")
      throw Error("Dry-run exige build e check concluídos.");
    if (step === "deploy")
      releaseGate(
        input.authorization,
        input.slug,
        input.contentHash,
        await ports.pr(),
        ports.now(),
        context.mergeSha,
      );
    await ports.record({ step, state: "started", at: ports.now().toISOString() });
    try {
      const result = await ports.run(step, context);
      if (step === "merge") context.mergeSha = result;
      if (step === "snapshot") context.previousVersion = result;
      if (step === "build") {
        if (!/^[a-f0-9]{64}$/.test(result))
          throw Error("Build não comprovou integridade do artefato.");
        context.artifact = result;
      }
      await ports.record({ step, state: "completed", at: ports.now().toISOString(), result });
      completed = step;
    } catch (error) {
      await ports.record({ step, state: "failed", at: ports.now().toISOString() });
      throw Error(
        `Release interrompido em ${step}. ${step === "merge" || step === "deploy" ? "Resultado externo pode ser incerto; reconciliação obrigatória, sem repetição." : "Retomada repetirá build, check e dry-run."} ${(error as Error).message}`,
      );
    }
  }
  return context;
}
