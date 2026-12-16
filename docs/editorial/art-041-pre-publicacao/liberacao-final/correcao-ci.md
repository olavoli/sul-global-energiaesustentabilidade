# ART-041 — correção mínima da expectativa de catálogo no CI

CI Linux 49884523790, SHA 8aa0a617f1b014e18b3c66c5e3f260ded0cfcde0: 1.372 testes aprovados e uma falha em `src/components/navigation/science-menu.test.ts`, teste “bibliografia manual do ART-031 conserva os 22 números e não desativa outros artigos”. O catálogo passou a conter o novo ART-041 com referencesInBody; a lista esperada era anterior à integração.

Correção: acrescentado exclusivamente o slug do ART-041, em ordem, à lista esperada. Conservadas todas as identidades anteriores, as 22 referências do ART-031 e a asserção sobre o renderizador. Nenhum componente, artigo anterior, timeout ou fixture alterado. O novo CI precisa passar no novo SHA; o resultado anterior não é tratado como aprovação.

Windows, repetição isolada da suíte completa: 1.357 aprovados e 16 falhas, incluindo a mesma expectativa desatualizada e falhas de caminho/symlink/timeouts. Logs locais preservados; não se declara suíte Windows aprovada.
