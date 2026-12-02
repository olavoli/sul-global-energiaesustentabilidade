import { generateManaged } from "./store";
if (import.meta.main) {
  const entries = await generateManaged(process.cwd(), process.argv.includes("--check"));
  console.log(
    `Verbetes gerenciados: ${entries.filter((e) => e.status === "approved").length} com aprovação humana; ${entries.filter((e) => e.status === "validated-translation").length} traduções validadas automaticamente; protótipos fora do cadastro público.`,
  );
}
