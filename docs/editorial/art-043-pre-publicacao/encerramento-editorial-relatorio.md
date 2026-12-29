# ART-043 — encerramento da revisão editorial

## Resultado e rastreabilidade

P1–P10 foram aplicadas conforme a decisão expressa do responsável editorial, registrada em `encerramento-editorial-decisao.json`, preservando os arquivos históricos das propostas. Dona Sebastiana é explicitamente uma personagem ilustrativa. A aprovação dos refinamentos e dos metadados não foi convertida em autorização de publicação. O artigo e o PR #60 continuam em draft/writing e draft, respectivamente.

A P10 constitui a síntese de conclusão do pacote aprovado. Substitui a frase anterior, sem acrescentar uma segunda conclusão redundante, e ocorre uma única vez:

> Defender o SUS inclui, portanto, discutir uma tributação mais justa e reconhecer que quem recebe benefícios sociais também pode contribuir por meio do consumo, sem reduzir seu direito à saúde ao saldo individual entre o que paga e o que recebe.

Os títulos e resumos EN/ES aprovados foram incluídos no catálogo de descoberta, usando literalmente a proposta aprovada. Não são traduções integrais; o draft continua excluído dos cartões públicos. Permanecem 42 cartões por idioma.

## Preservação

O título principal, subtítulo, autoria, slug/canonical, abordagem humanista, progressista e investigativa e a Nota de Transparência foram preservados. Mantidos os cinco pontos-chave, dois blocos de destaque, quatro imagens originais e derivados, 30 referências Vancouver e sua ordem, podcast após a conclusão e link https://www.youtube.com/watch?v=aU_8Qua7Aw4.

`encerramento-editorial-preservacao.json` confirma 92 arquivos históricos intactos, quatro imagens originais intactas, os hashes dos artefatos aprovados e os campos invariantes. Os 42 artigos publicados, traduções, verbetes, taxonomia e configurações não foram alterados. A taxonomia efetiva desta base contém 143 tags; nenhuma política de indexação foi modificada.

## Validações desta rodada

| Controle | Resultado |
| --- | --- |
| Testes direcionados ART-043 e navegação | 11 aprovados, 280 asserções |
| TypeScript e ESLint | Aprovados |
| Geração e build | Aprovados |
| Smoke preview | 24 endpoints e fluxo administrativo aprovados |
| Smoke multilíngue SSR | 20 respostas locais aprovadas; sem requisições externas |
| Responsividade | 1440, 768 e 390 px, claro/escuro; seis capturas; sem overflow |
| Acessibilidade da prévia | Um H1, imagens carregadas, textos alternativos e foco de teclado no cartão audiovisual; nenhum iframe |
| SEO do draft | Rota pública 404; ausente de sitemap e RSS; canonical proposto preservado |
| Suíte integral Windows | 1395 aprovados, 8 falhas, 1403 testes / 155 arquivos |
| CI Linux no SHA final | Resultado publicado no PR #60 após o push; não presumido neste documento |

As oito falhas Windows foram três timeouts de 5 s, duas expectativas de caminhos POSIX e três restrições de symlink/EPERM. Os logs completos permanecem no diretório privado `.wrangler/art043-encerramento/`. Nenhum teste não relacionado foi alterado. A validação Linux oficial determina o resultado multiplataforma.

As capturas atualizadas encontram-se em `capturas/art-043-{1440,768,390}-{light,dark}.png`; as verificações estão em `validacao-visual.json` e `verificacao-draft-seo.json`.

## Gates ainda pendentes

Não há perguntas científicas abertas no dossiê. `research:validate` continua bloqueado pela avaliação humana de conflitos ainda não documentada, pelo registro de direitos/autorização definitiva das imagens e pelo estado de pesquisa ainda não transitado oficialmente. Não foram presumidas declarações ou licenças. A aprovação atual dos refinamentos não resolve esses campos humanos.

`content:publish-check` confirma schema, slug/taxonomia, autoria e 15 fontes estruturadas, mas bloqueia corretamente o draft e o ambiente local sem contexto oficial de publicação. Os resultados integrais estão em `encerramento-editorial-research.txt` e `encerramento-editorial-publish-check.txt`.

A próxima decisão humana é a autorização definitiva, incluindo a avaliação de conflitos e o alcance de uso das imagens/derivados. As transições oficiais deverão ser executadas somente quando essa decisão existir. Nenhum merge, deploy, publicação, tradução integral ou inferência paga foi realizado.
