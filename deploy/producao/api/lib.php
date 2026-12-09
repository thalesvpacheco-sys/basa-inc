<?php
declare(strict_types=1);

function respond(int $status, array $body): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function clean(?string $v, int $max = 2000): string
{
    $v = (string) $v;
    $v = str_replace("\0", '', $v);
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v) ?? '';
    $v = trim(preg_replace('/[ \t]+/u', ' ', $v) ?? '');
    return mb_substr($v, 0, $max);
}

function digits(string $v): string { return preg_replace('/\D+/', '', $v) ?? ''; }

function valid_cnpj(string $v): bool
{
    $c = digits($v);
    if (strlen($c) !== 14 || preg_match('/^(\d)\1+$/', $c)) return false;
    $calc = static function (string $c, int $len): int {
        $w = $len === 12 ? [5,4,3,2,9,8,7,6,5,4,3,2] : [6,5,4,3,2,9,8,7,6,5,4,3,2];
        $s = 0; for ($i = 0; $i < $len; $i++) { $s += (int) $c[$i] * $w[$i]; }
        $r = $s % 11; return $r < 2 ? 0 : 11 - $r;
    };
    return $calc($c, 12) === (int) $c[12] && $calc($c, 13) === (int) $c[13];
}

function ensure_dir(string $dir): bool
{
    if (!is_dir($dir) && !@mkdir($dir, 0750, true) && !is_dir($dir)) return false;
    // proteção extra caso a pasta acabe dentro da área pública
    $ht = $dir . '/.htaccess';
    if (!is_file($ht)) @file_put_contents($ht, "Require all denied\nDeny from all\n");
    return is_writable($dir);
}

function client_ip(): string { return (string) ($_SERVER['REMOTE_ADDR'] ?? ''); }

function rate_limited(string $dir, string $key, int $max, int $window): bool
{
    $f = $dir . '/ratelimit/' . $key . '.json';
    if (!ensure_dir(dirname($f))) return false;
    $now = time();
    $fh = fopen($f, 'c+');
    if (!$fh) return false;
    flock($fh, LOCK_EX);
    $data = json_decode(stream_get_contents($fh) ?: '[]', true) ?: [];
    $data = array_values(array_filter($data, static fn ($t) => $t > $now - $window));
    $limited = count($data) >= $max;
    if (!$limited) { $data[] = $now; }
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode($data));
    flock($fh, LOCK_UN); fclose($fh);
    return $limited;
}

function append_jsonl(string $file, array $row): bool
{
    if (!ensure_dir(dirname($file))) return false;
    $line = json_encode($row, JSON_UNESCAPED_UNICODE) . "\n";
    $ok = file_put_contents($file, $line, FILE_APPEND | LOCK_EX);
    return $ok === strlen($line);
}

function log_tech(string $dir, string $msg, array $ctx = []): void
{
    // log técnico SEM dados pessoais (apenas ids, tipos e status)
    @append_jsonl($dir . '/logs/' . date('Y-m') . '.log', ['ts' => date('c'), 'msg' => $msg] + $ctx);
}
