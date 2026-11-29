# Medição de tokens e avaliação do RTK

**Status:** baseline em andamento desde 2026-11-21. RTK ainda **não** instalado.
**Objetivo:** decidir com dados se o RTK (Rust Token Killer) compensa no uso do Claude Code com a API pré-paga da DeepSeek.
**Decisão registrada:** Headroom descartado por ora; RTK fica para depois do baseline.

## Contexto

- Modelo em uso: `deepseek-flash[1m]` (DeepSeek V4.1 Flash, contexto de 1M), via Claude Code.
- Créditos pré-pagos e limitados: a prioridade é reduzir desperdício sem aumentar risco de retrabalho.
- Preços atuais (USD por 1M tokens):

| Item                 | Off-peak |  Peak |
| -------------------- | -------: | ----: |
| Input com cache hit  |    0,003 | 0,006 |
| Input com cache miss |     0,15 |  0,30 |
| Output               |     0,60 |  1,20 |

- Peak: 01:00–04:00 e 06:00–10:00 UTC, seg–sex. Em Brasília: 22:00–01:00 e 03:00–07:00. Fora disso, off-peak (metade do preço).
- **Cache hit é ~50× mais barato que cache miss.** Consequência: a taxa de acerto de cache e o número de turnos dominam a fatura; reduzir output de comando tem impacto secundário.
- Output custa 4× o input com miss. Respostas longas também pesam.
- Conclusão que motivou este documento: o ganho do RTK é real em volume de tokens, mas modesto em dólares. Medir antes de instalar.

## Fontes de dados

1. **Painel da DeepSeek** (`platform.deepseek.com` → Usage/Billing): fonte da verdade da cobrança (tokens hit/miss, output, custo).
2. **Transcrições locais do Claude Code:** `~/.claude/projects/-workspaces-clone-tabnews-ia/*.jsonl`
   - Cada mensagem de assistant com `message.usage` traz `input_tokens` (tokens novos), `cache_read_input_tokens` (cache hit) e `output_tokens`.
   - Atenção: o mesmo `usage` aparece repetido em várias linhas (streaming). Deduplicar por `message.id`.
   - Exemplo real em 2026-11-21 01:17 UTC: `input_tokens=204`, `cache_read=36.224`, `output_tokens=2.234`.
3. **`rtk discover`** (após instalar o RTK): varre esses `.jsonl` e estima quanto teria sido economizado em comandos passados. É somente leitura.
4. **`rtk gain`**: estatísticas depois de usar o RTK (estimativa por bytes/4, não em dólares).

## Passo 0 — Preservar os logs (pendente)

- [ ] Aumentar a retenção em `~/.claude/settings.json` (hoje não definido → padrão de 30 dias):

```json
{ "cleanupPeriodDays": 180 }
```

- [ ] Alternativa/complemento: arquivar os `.jsonl` a cada poucas semanas.
- [x] Data de início do baseline: **2026-11-21**.

Sem isso, o baseline pode ser apagado antes da análise.

## Passo 1 — Baseline sem RTK (em andamento)

- [x] Iniciado em 2026-11-21.
- [ ] Acumular 2–3 semanas (~15–20 sessões de desenvolvimento), até por volta de **2026-12-12**.
- Não instalar RTK nem Headroom durante o baseline.
- Manter `CLAUDE.md`, servidores MCP e modelo estáveis, para não confundir mudança na taxa de cache hit com efeito de ferramenta.

## Passo 2 — Primeira análise (antes de instalar o RTK)

### Resumo de tokens e cache

Rodar no diretório do projeto:

```bash
jq -s '
  map(select(.message.usage))
  | unique_by(.message.id)
  | {
      chamadas: length,
      tokens_novos: (map(.message.usage.input_tokens) | add),
      cache_read: (map(.message.usage.cache_read_input_tokens) | add),
      output: (map(.message.usage.output_tokens) | add)
    }
  | . + {cache_hit_pct: (100 * .cache_read / (.tokens_novos + .cache_read))}
' ~/.claude/projects/-workspaces-clone-tabnews-ia/*.jsonl
```

### Participação da saída de Bash no contexto

```bash
jq -s '
  ([ .[] | select(.message.content | type == "array") | .message.content[]?
     | select(.type == "tool_use" and .name == "Bash")
     | {key: .id, value: (.input.command // "")} ] | from_entries) as $cmd
  | [ .[] | select(.message.content | type == "array") | .message.content[]?
      | select(.type == "tool_result")
      | {is_bash: ($cmd[.tool_use_id] != null), chars: (.content | tostring | length)} ] as $r
  | ($r | map(select(.is_bash) | .chars) | add // 0) as $bash
  | ($r | map(.chars) | add // 0) as $all
  | {
      resultados_bash: ($r | map(select(.is_bash)) | length),
      chars_bash: $bash,
      chars_total: $all,
      bash_pct: (if $all > 0 then (100 * $bash / $all) else 0 end)
    }
' ~/.claude/projects/-workspaces-clone-tabnews-ia/*.jsonl
```

É uma estimativa por caracteres, suficiente para decidir. Para custo por tarefa, usar o painel da DeepSeek: o `/cost` do Claude Code pode não refletir os preços da DeepSeek.

### Critério prático

- Saída de Bash **< ~10%** do contexto: RTK provavelmente não muda a fatura.
- Saída de Bash **> ~20%** e comandos repetitivos (`npm test`, build, `git diff`): vale testar.
- Se o RTK aumentar o número de turnos (por esconder informação), descartar mesmo com tokens "economizados".

## Passo 3 — Teste do RTK (só se o passo 2 indicar)

1. Instalar uma versão fixada e revisar o hook que o `rtk init -g` grava em `~/.claude/settings.json` (fazer backup antes).
2. Rodar `rtk discover` nos logs antigos e anotar a estimativa retroativa.
3. Usar por 1–2 semanas em tarefas comparáveis às do baseline (ex.: "criar rota + testes").
4. Comparar com o baseline: custo por tarefa, cache hit %, número de turnos e `rtk gain`.
5. Manter `rtk bypass` à mão para comandos cujo output completo importa.

**Instalar se:** a saída de Bash for fatia relevante, houver ganho de custo/turnos e nenhum retrabalho.
**Não instalar se:** o ganho aparecer só nos tokens estimados, sem reflexo no painel da DeepSeek.

## Headroom — decisão registrada

Não usar por ora. Motivos:

- Coloca um proxy local no caminho de todas as requisições (mais um ponto de falha).
- O suporte a endpoints Anthropic de terceiros (DeepSeek) não está claramente documentado.
- Foi desenhado em torno do cache da Anthropic; no DeepSeek, qualquer instabilidade no prefixo custa 50× mais caro.
- Há relatos independentes de compressão gerando re-leituras e custo líquido maior.
- Dependências Python/ONNX pesadas e telemetria ligada por padrão (`HEADROOM_TELEMETRY=off`).

Reavaliar apenas se o RTK se mostrar insuficiente, testando em repositório descartável e comparando a taxa de cache hit antes/depois.

## Resultados

| Data       | Fase              | Chamadas | Tokens novos | Cache read | Output | Cache hit % | Custo (US$) | Bash % | Observações                                            |
| ---------- | ----------------- | -------: | -----------: | ---------: | -----: | ----------: | ----------: | -----: | ------------------------------------------------------ |
| 2026-11-21 | baseline iniciado |       10 |       24.248 |    262.528 | 27.712 |       91,5% |           — |  18,6% | Sessão de planejamento; não representa desenvolvimento |

## Referências

- RTK: <https://github.com/rtk-ai/rtk>
- RTK (site): <https://www.rtk-ai.app/>
- Headroom: <https://github.com/headroomlabs-ai/headroom>
- Preços DeepSeek: <https://api-docs.deepseek.com/quick_start/pricing>
- Variáveis do Claude Code: <https://code.claude.com/docs/en/env-vars>
