# Correção de hreflang e comparação SEO das 107 tags

Base main: 9fd39c2e97d711a53ca4ac4e7f6bc0e1277740c5. Configuração: produção, https://sulglobalenergia.com.br, demos desabilitadas. Capturas feitas diretamente pelos módulos reais das duas árvores, sem escrita em produção.

Removidos o bloqueio genérico por getTopicEntry e seu import. taxonomyAlternates volta exatamente ao comportamento da main, inclusive hreflang e x-default nas 107 tags. A política anterior de equivalência editorial continua vigente; nenhum conteúdo traduzido ou versão fictícia foi criado. O caminho português que usa catálogos de resumo mantém sua proteção específica.

Somente Cobre muda elegibilidade, título, descrição e OG correspondente, mais inclusão no sitemap. Canonical e alternates de Cobre permanecem iguais à main. O caminho taxonomyHead PT tem as mesmas mudanças autorizadas de Cobre; seus demais campos e todos os metadados EN/ES são iguais à main. 40 tags indexáveis e 67 noindex.

O teste tag-seo-main-regression.test.ts compara todos esses campos contra hashes imutáveis capturados da main, além do registro completo anterior de Cobre para limitar as diferenças às chaves autorizadas. A normalização da origem localhost usada no runner de testes não altera a aplicação; a captura comparativa foi executada com a origem oficial real na configuração do build.

| Tag | Robots | Canonical | Sitemap | Título | Description | Open Graph | Hreflang HTML | taxonomyAlternates / x-default | EN/ES |
|---|---|---|---|---|---|---|---|---|---|
| agricultura | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| agrivoltaica | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| agua-e-energia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| amonia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| amonia-verde | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| armazenamento | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| armazenamento-de-energia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| armazenamento-de-longa-duracao-ldes | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| armazenamento-termico | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| arquitetura-bioclimatica | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| atencao-primaria-a-saude | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| baterias | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| baterias-de-sodio | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| biomassa | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| bombeamento-de-agua | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| brasil | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| brics | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| calor-residual | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| carneiro-hidraulico | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| carvao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| celesc | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| celulas-tandem | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| centros-de-dados | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| chamine-solar | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| china | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| ciclo-rankine-organico | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| cobre | Cobre: alteração autorizada | igual | Cobre: inclusão autorizada | Cobre: alteração autorizada | Cobre: alteração autorizada | Cobre: alteração autorizada | igual | igual | igual |
| cogeracao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| conexao-a-rede | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| conservacao-de-energia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| conversao-de-energia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| covid-19 | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| custos-do-sistema-eletrico | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| descarbonizacao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| distribuicao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| dlr | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| economia-circular | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| eficiencia-energetica | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| egs | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| eletrificacao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| eletrolise | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| emprego | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| energia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| energia-eolica | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| energia-firme | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| energia-nuclear | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| energia-solar | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| facts | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| fapesc | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| ferro-ar | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| financiamento-da-saude | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| financiamento-da-transicao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| flexibilidade-do-sistema-eletrico | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| fotovoltaica | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| fusao-nuclear | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| geotermia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| geracao-distribuida | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| gets | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| golpe-de-ariete | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| hidrogenio | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| hidrogenio-verde | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| htls | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| industria | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| inteligencia-artificial | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| iter | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| logistica-reversa | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| mineracao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| minerais-criticos | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| mmgd | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| modulos-fotovoltaicos | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| mudancas-climaticas | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| nif | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| participacao-social | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| perfuracao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| perovskita | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| portos | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| potencia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| ppges | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| processamento-mineral | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| progeo | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| reciclagem | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| redes-eletricas | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| refrigeracao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| refrigeracao-por-absorcao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| requalificacao-profissional | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| resfriamento-passivo | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| restricao-de-geracao-curtailment | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| santa-catarina | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| saude-publica | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| seguranca-energetica | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| seguranca-mineral | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| siderurgia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| silicio | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| sus | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| sustentabilidade | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| tarifas-de-energia | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| termodinamica | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| termoeletricidade | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| terras-raras | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| transicao-energetica | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| transicao-justa | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| transmissao | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| tritio | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| ufsc | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| usinas-reversiveis | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| uso-da-terra | igual | igual | igual | igual | igual | igual | igual | igual | igual |
| weg | igual | igual | igual | igual | igual | igual | igual | igual | igual |

Nenhuma alteração em ART-040, verbetes, referências, slugs, artigos, taxonomia ou configuração global. Nenhum merge/deploy nesta etapa. Resultados do CI do SHA corretivo devem ser conferidos no PR #41.
