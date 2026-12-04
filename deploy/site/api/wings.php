<?php
/**
 * Adaptador WINGS — preparado, NÃO ativo.
 * O contrato real da API (endpoint, autenticação, nomes de campos, idempotência,
 * resposta de sucesso) ainda não foi fornecido. Quando a equipe WINGS enviar a
 * documentação, ajustar wings_payload() e wings_is_success() ao contrato e só então
 * definir WINGS_ENABLED=true. Ver docs/integracoes.md.
 */
declare(strict_types=1);

function wings_payload(array $lead): array
{
    // Mapeamento PROVISÓRIO para os nomes internos. Substituir pelos campos oficiais.
    return [
        'nome'            => $lead['nome'],
        'telefone'        => $lead['telefone'],
        'email'           => $lead['email'],
        'empreendimento'  => $lead['empreendimento'] ?? '',
        'mensagem'        => $lead['mensagem'] ?? '',
        'origem'          => 'site',
        'tipo_formulario' => $lead['tipo'],
        'pagina_origem'   => $lead['pagina'] ?? '',
        'referrer'        => $lead['referrer'] ?? '',
        'utm_source'      => $lead['utm']['utm_source'] ?? '',
        'utm_medium'      => $lead['utm']['utm_medium'] ?? '',
        'utm_campaign'    => $lead['utm']['utm_campaign'] ?? '',
        'utm_content'     => $lead['utm']['utm_content'] ?? '',
        'utm_term'        => $lead['utm']['utm_term'] ?? '',
        'id_submissao'    => $lead['id'],
        'data_hora'       => $lead['created_at'],
        'consentimento_marketing' => $lead['marketing'] ?? false,
    ];
}

function wings_is_success(int $status, ?array $body): bool
{
    // Ajustar ao contrato oficial (ex.: id do lead retornado). Hoje: 2xx.
    return $status >= 200 && $status < 300;
}

/** @return array{status: string, http?: int, error?: string} */
function wings_send(array $cfg, array $lead): array
{
    if (!$cfg['enabled']) return ['status' => 'disabled'];
    if ($cfg['endpoint'] === '' || $cfg['token'] === '') return ['status' => 'not_configured'];
    if (!in_array($lead['tipo'], $cfg['types'], true)) return ['status' => 'not_applicable'];
    if (!function_exists('curl_init')) return ['status' => 'failed', 'error' => 'curl indisponível'];

    $ch = curl_init($cfg['endpoint']);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => max(2, $cfg['timeout']),
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $cfg['token'],
            'Idempotency-Key: ' . $lead['id'],
        ],
        CURLOPT_POSTFIELDS => json_encode(wings_payload($lead), JSON_UNESCAPED_UNICODE),
    ]);
    $raw = curl_exec($ch);
    $http = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    if ($raw === false) return ['status' => 'failed', 'error' => $err ?: 'sem resposta'];
    $body = json_decode((string) $raw, true);
    return wings_is_success($http, is_array($body) ? $body : null)
        ? ['status' => 'sent', 'http' => $http]
        : ['status' => 'failed', 'http' => $http];
}
