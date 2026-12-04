<?php
/**
 * Recebe os formulários do site (lead, investidor, terreno, cliente, fornecedor).
 * Fluxo: validação → anti-spam → deduplicação → gravação segura → e-mail → WINGS.
 * O visitante só recebe "ok" se a solicitação foi GRAVADA com sucesso.
 */
declare(strict_types=1);
ini_set('display_errors', '0');
mb_internal_encoding('UTF-8');
require __DIR__ . '/lib.php';
require __DIR__ . '/wings.php';
$cfg = require __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'message' => 'Método não permitido.']);
}

// Mesma origem: bloqueia envios forjados a partir de outros sites
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && $cfg['allowed_origins'] && !in_array(rtrim($origin, '/'), $cfg['allowed_origins'], true)) {
    respond(403, ['ok' => false, 'message' => 'Origem não autorizada.']);
}

$dir = rtrim($cfg['storage_dir'], '/');
if (!ensure_dir($dir)) {
    error_log('[basa-forms] storage_dir sem permissão de escrita');
    respond(503, ['ok' => false, 'message' => 'Serviço temporariamente indisponível.']);
}

$p = static fn (string $k, int $max = 300) => clean($_POST[$k] ?? '', $max);
$tipo = $p('tipo', 20);
$tipos = ['lead', 'investidor', 'terreno', 'cliente', 'fornecedor'];
if (!in_array($tipo, $tipos, true)) respond(422, ['ok' => false, 'message' => 'Formulário inválido.']);

// Anti-spam silencioso: honeypot e envio rápido demais → resposta neutra, nada é gravado
$elapsed = (int) (microtime(true) * 1000) - (int) $p('t0', 20);
if ($p('website') !== '' || ($p('t0', 20) !== '' && $elapsed < $cfg['min_fill_ms'])) {
    log_tech($dir, 'spam_descartado', ['tipo' => $tipo]);
    respond(200, ['ok' => true]);
}

$ipKey = hash('sha256', client_ip() . '|' . $cfg['ip_salt']);
if (rate_limited($dir, substr($ipKey, 0, 32), $cfg['rate_limit']['max'], $cfg['rate_limit']['window'])) {
    respond(429, ['ok' => false, 'message' => 'Muitas tentativas em pouco tempo. Aguarde alguns minutos ou fale pelo WhatsApp.']);
}

// ---------- Validação ----------
$errors = [];
$lead = ['tipo' => $tipo];
$lead['nome'] = $p('nome', 120);
$lead['telefone'] = digits($p('telefone', 20));
$lead['email'] = mb_strtolower($p('email', 160));
$lead['mensagem'] = clean($_POST['mensagem'] ?? '', 2000);

if (mb_strlen($lead['nome']) < 3) $errors['nome'] = 'Informe o nome completo.';
if (strlen($lead['telefone']) < 10 || strlen($lead['telefone']) > 11) $errors['telefone'] = 'Informe DDD + número.';
if (!filter_var($lead['email'], FILTER_VALIDATE_EMAIL)) $errors['email'] = 'E-mail inválido.';
if (($_POST['privacidade'] ?? '') !== '1') $errors['privacidade'] = 'É preciso concordar com a Política de Privacidade.';
$lead['marketing'] = ($_POST['marketing'] ?? '') === '1';

switch ($tipo) {
    case 'lead':
        $lead['empreendimento'] = $p('empreendimento', 120);
        break;
    case 'investidor':
        $lead['interesse'] = $p('interesse', 80);
        break;
    case 'terreno':
        $lead['cidade'] = $p('cidade', 80);
        $lead['localizacao'] = $p('localizacao', 200);
        $lead['area'] = $p('area', 20);
        $lead['modalidade'] = $p('modalidade', 40);
        if ($lead['cidade'] === '') $errors['cidade'] = 'Selecione a cidade.';
        if ($lead['localizacao'] === '') $errors['localizacao'] = 'Informe a localização do terreno.';
        break;
    case 'cliente':
        $lead['empreendimento'] = $p('empreendimento', 120);
        $lead['unidade'] = $p('unidade', 40);
        $lead['assunto'] = $p('assunto', 80);
        if ($lead['empreendimento'] === '') $errors['empreendimento'] = 'Selecione o empreendimento.';
        if ($lead['assunto'] === '') $errors['assunto'] = 'Selecione o assunto.';
        if (mb_strlen($lead['mensagem']) < 5) $errors['mensagem'] = 'Descreva a sua solicitação.';
        break;
    case 'fornecedor':
        $lead['razao_social'] = $p('razao_social', 160);
        $lead['nome_fantasia'] = $p('nome_fantasia', 160);
        $lead['cnpj'] = digits($p('cnpj', 20));
        $lead['cidade'] = $p('cidade', 80);
        $lead['uf'] = strtoupper($p('uf', 2));
        $lead['segmento'] = $p('segmento', 80);
        $lead['produtos'] = $p('produtos', 240);
        $lead['site_portfolio'] = $p('site_portfolio', 200);
        if ($lead['razao_social'] === '') $errors['razao_social'] = 'Informe a razão social.';
        if (!valid_cnpj($lead['cnpj'])) $errors['cnpj'] = 'CNPJ inválido.';
        if ($lead['cidade'] === '') $errors['cidade'] = 'Informe a cidade.';
        if (!preg_match('/^[A-Z]{2}$/', $lead['uf'])) $errors['uf'] = 'Selecione o estado.';
        if ($lead['segmento'] === '') $errors['segmento'] = 'Selecione o segmento.';
        if ($lead['produtos'] === '') $errors['produtos'] = 'Informe produtos ou serviços.';
        if ($lead['site_portfolio'] !== '' && !filter_var($lead['site_portfolio'], FILTER_VALIDATE_URL)) $errors['site_portfolio'] = 'Endereço inválido.';
        break;
}
if ($errors) respond(422, ['ok' => false, 'message' => 'Confira os campos destacados.', 'errors' => $errors]);

// ---------- Deduplicação (mesmo envio reenviado) ----------
$sid = $p('submission_id', 40);
if (!preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i', $sid)) {
    $sid = bin2hex(random_bytes(16));
}
$idFile = $dir . '/ids/' . $sid;
if (!ensure_dir(dirname($idFile))) respond(503, ['ok' => false, 'message' => 'Serviço temporariamente indisponível.']);
if (is_file($idFile)) respond(200, ['ok' => true, 'id' => $sid, 'duplicate' => true]);

// ---------- Contexto de origem ----------
$lead['id'] = $sid;
$lead['created_at'] = date('c');
$lead['pagina'] = $p('pagina', 200);
$lead['referrer'] = $p('referrer', 300);
$lead['utm'] = [];
foreach (['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'] as $k) {
    $v = $p($k, 200);
    if ($v !== '') $lead['utm'][$k] = $v;
}
$lead['ip_hash'] = substr($ipKey, 0, 16);
$lead['user_agent'] = clean($_SERVER['HTTP_USER_AGENT'] ?? '', 200);

// ---------- Gravação (condição para responder sucesso) ----------
$stored = append_jsonl($dir . '/submissions/' . $tipo . '-' . date('Y-m') . '.jsonl', $lead);
if (!$stored || @file_put_contents($idFile, $lead['created_at'], LOCK_EX) === false) {
    log_tech($dir, 'falha_gravacao', ['id' => $sid, 'tipo' => $tipo]);
    respond(503, ['ok' => false, 'message' => 'Serviço temporariamente indisponível.']);
}

// ---------- Notificação por e-mail (não bloqueia o sucesso) ----------
$mail = $cfg['mail'];
$to = $mail['to'][$tipo] ?? '';
if ($mail['enabled'] && $to !== '' && $mail['from'] !== '') {
    $labels = ['lead' => 'Novo lead', 'investidor' => 'Investidor', 'terreno' => 'Terreno', 'cliente' => 'Solicitação de cliente', 'fornecedor' => 'Cadastro de fornecedor'];
    $subject = '[Site BASA] ' . $labels[$tipo] . (isset($lead['empreendimento']) && $lead['empreendimento'] !== '' ? ' — ' . $lead['empreendimento'] : '');
    $lines = [];
    foreach ($lead as $k => $v) {
        if (in_array($k, ['ip_hash', 'user_agent'], true)) continue;
        $lines[] = str_pad($k, 16) . ': ' . (is_array($v) ? json_encode($v, JSON_UNESCAPED_UNICODE) : (is_bool($v) ? ($v ? 'sim' : 'não') : $v));
    }
    $headers = "From: {$mail['from']}\r\nReply-To: {$lead['email']}\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    $sent = @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', implode("\n", $lines), $headers);
    log_tech($dir, $sent ? 'email_enviado' : 'email_falhou', ['id' => $sid, 'tipo' => $tipo]);
}

// ---------- WINGS (preparado; não afeta a resposta ao visitante) ----------
$w = wings_send($cfg['wings'], $lead);
log_tech($dir, 'wings_' . $w['status'], ['id' => $sid, 'tipo' => $tipo, 'http' => $w['http'] ?? null]);
if ($w['status'] === 'failed') {
    append_jsonl($dir . '/wings-queue/pending.jsonl', ['id' => $sid, 'tipo' => $tipo, 'file' => $tipo . '-' . date('Y-m') . '.jsonl', 'ts' => date('c')]);
}

respond(200, ['ok' => true, 'id' => $sid]);
