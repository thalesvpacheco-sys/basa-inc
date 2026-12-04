<?php
/**
 * Reenvia para a WINGS os leads que falharam (fila wings-queue/pending.jsonl).
 * Uso (SSH ou cron da Hostinger, nunca pela web):
 *   php scripts/wings-reprocessar.php /caminho/do/public_html/api
 * Seguro para rodar várias vezes: o envio leva Idempotency-Key = id do lead,
 * e cada lead sai da fila assim que a WINGS confirma o recebimento.
 * Sem WINGS_ENABLED=true e credenciais, não envia nada.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }

$apiDir = rtrim($argv[1] ?? (__DIR__ . '/../dist/api'), '/');
if (!is_file($apiDir . '/lib.php')) { fwrite(STDERR, "Pasta da API não encontrada: $apiDir\n"); exit(1); }
require $apiDir . '/lib.php';
require $apiDir . '/wings.php';
$cfg = require $apiDir . '/config.php';

$dir = $cfg['storage_dir'];
$queue = $dir . '/wings-queue/pending.jsonl';
if (!is_file($queue)) { echo "Fila vazia.\n"; exit(0); }

$fh = fopen($queue, 'c+');
if (!$fh || !flock($fh, LOCK_EX)) { fwrite(STDERR, "Fila em uso; tente de novo.\n"); exit(1); }
$items = array_values(array_filter(array_map(fn ($l) => json_decode($l, true), file($queue, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [])));

$remaining = [];
$sent = 0;
foreach ($items as $item) {
    $lead = null;
    $file = $dir . '/submissions/' . basename((string) $item['file']);
    foreach (is_file($file) ? file($file, FILE_IGNORE_NEW_LINES) : [] as $line) {
        $row = json_decode($line, true);
        if (($row['id'] ?? null) === $item['id']) { $lead = $row; break; }
    }
    if (!$lead) { log_tech($dir, 'wings_fila_lead_nao_encontrado', ['id' => $item['id']]); continue; }
    $r = wings_send($cfg['wings'], $lead);
    log_tech($dir, 'wings_reenvio_' . $r['status'], ['id' => $item['id'], 'http' => $r['http'] ?? null]);
    if ($r['status'] === 'sent') { $sent++; continue; }
    $item['tentativas'] = ($item['tentativas'] ?? 0) + 1;
    $remaining[] = $item;
}

ftruncate($fh, 0);
rewind($fh);
foreach ($remaining as $item) fwrite($fh, json_encode($item, JSON_UNESCAPED_UNICODE) . "\n");
flock($fh, LOCK_UN);
fclose($fh);
echo "Reenviados: $sent. Na fila: " . count($remaining) . ".\n";
