<?php
/**
 * Configuração do backend de formulários.
 * NUNCA coloque senhas ou tokens neste arquivo: ele vai para o repositório.
 * Valores reais ficam em variáveis de ambiente ou no arquivo BASA_CONFIG_FILE,
 * fora da pasta pública (padrão: um nível acima do public_html).
 */
declare(strict_types=1);

$external = getenv('BASA_CONFIG_FILE') ?: dirname(__DIR__, 2) . '/basa-config.php';
$file = is_readable($external) ? (array) require $external : [];
$env = static fn (string $k, $default = null) => getenv($k) !== false ? getenv($k) : ($file[$k] ?? $default);

return [
    'allowed_origins' => array_filter(array_map('trim', explode(',', (string) $env('BASA_ALLOWED_ORIGINS', 'https://basaincorporadora.com.br,https://www.basaincorporadora.com.br')))),
    'storage_dir'     => (string) $env('BASA_STORAGE_DIR', dirname(__DIR__, 2) . '/basa-data'),
    'ip_salt'         => (string) $env('BASA_IP_SALT', ''),
    'rate_limit'      => ['max' => (int) $env('BASA_RATE_MAX', 6), 'window' => (int) $env('BASA_RATE_WINDOW', 600)],
    'min_fill_ms'     => (int) $env('BASA_MIN_FILL_MS', 2500),
    'mail' => [
        'enabled' => filter_var($env('BASA_MAIL_ENABLED', 'false'), FILTER_VALIDATE_BOOL),
        'from'    => (string) $env('BASA_MAIL_FROM', ''),
        'to'      => [
            'lead'       => (string) $env('BASA_MAIL_TO_LEAD', ''),
            'investidor' => (string) $env('BASA_MAIL_TO_LEAD', ''),
            'terreno'    => (string) $env('BASA_MAIL_TO_TERRENO', ''),
            'cliente'    => (string) $env('BASA_MAIL_TO_CLIENTE', ''),
            'fornecedor' => (string) $env('BASA_MAIL_TO_FORNECEDOR', ''),
        ],
    ],
    // WINGS: desativada até a documentação oficial e as credenciais serem fornecidas.
    // Ver docs/integracoes.md. Não ativar com endpoint ou token inventados.
    'wings' => [
        'enabled'  => filter_var($env('WINGS_ENABLED', 'false'), FILTER_VALIDATE_BOOL),
        'endpoint' => (string) $env('WINGS_ENDPOINT', ''),
        'token'    => (string) $env('WINGS_TOKEN', ''),
        'timeout'  => (int) $env('WINGS_TIMEOUT', 8),
        'types'    => ['lead', 'investidor', 'terreno'], // clientes e fornecedores têm fluxo próprio
    ],
];
