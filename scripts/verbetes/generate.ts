import { generateManaged } from "./store";
if (import.meta.main) {
  const entries = await generateManaged(process.cwd(), process.argv.includes("--check"));
  console.log(
    `Verbetes gerenciados: ${entries.length} aprovados; protótipos fora do cadastro público.`,
  );
}
