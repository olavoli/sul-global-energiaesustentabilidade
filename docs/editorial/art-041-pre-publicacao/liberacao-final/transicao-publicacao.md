# ART-041 — transição oficial e regressões do catálogo

CI 49885341090, SHA 97e066802e5522e9b7c205542ebeb9a3da153ffd: quality SUCCESS e visual SUCCESS. Depois dessa confirmação, executada transição oficial approved → published, primeiro dry-run e depois --apply, sem modificar approvedAt. publishedAt gerado pelo procedimento oficial; nenhuma publicação remota realizada nesta transição local.

A publicação mantém os cinco metadados de tags aprovados. Materiais já existia na taxonomia, mas não tinha artigo publicado: agora tem o ART-041 e continua noindex. Saúde pública passa de um para dois artigos e se torna indexável pela regra histórica MIN_TAG_ARTICLES_FOR_INDEXING=2. Brasil passa de 8 para 9, indústria de 2 para 3, sustentabilidade de 3 para 4. Não foram criadas tags, exceções ou regras de indexação.

Catálogo público PT-BR: 108 temas, 41 indexáveis e 67 noindex. EN/ES continuam 107 temas associados e 39 indexáveis em cada idioma, sem tradução nova. O baseline histórico imutável não foi alterado. Testes foram ajustados para exigir exatamente o único novo tema ativo (materiais), o segundo artigo de saúde pública e os acréscimos nas quatro contagens existentes; demais hashes/metadados e as sete revisões PT-BR permanecem verificados. Em saúde pública, somente robots/sitemap e alternates PT-BR/x-default mudam pelo cruzamento do limiar, com canonical, título e descrição preservados.

Regressões direcionadas após a transição: 36 testes aprovados, zero falhas, 2.169 asserções em cinco arquivos. A suíte completa CI e visual precisam passar novamente no SHA final contendo a transição e as expectativas de catálogo atualizadas. Não se usa o CI do candidato approved como prova automática desse SHA.
