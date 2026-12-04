<?php
/**
 * Modelo de configuração do servidor (formulários, e-mail e WINGS).
 *
 * 1. Copie para basa-config.php UM NÍVEL ACIMA do public_html
 *    (ex.: /home/USUARIO/domains/basaincorporadora.com.br/basa-config.php).
 * 2. Preencha os valores reais lá. NUNCA versione o arquivo preenchido.
 * 3. Variáveis de ambiente com o mesmo nome têm prioridade sobre este arquivo.
 */
return [
    // Origens autorizadas a enviar formulários (separadas por vírgula).
    'BASA_ALLOWED_ORIGINS' => 'https://basaincorporadora.com.br',

    // Pasta dos registros, FORA do public_html. Precisa permitir escrita pelo PHP.
    'BASA_STORAGE_DIR' => '/home/USUARIO/domains/basaincorporadora.com.br/basa-data',

    // Texto aleatório longo, usado para anonimizar IPs no limite de envios.
    // Gere com: php -r "echo bin2hex(random_bytes(24));"
    'BASA_IP_SALT' => '',

    // Antispam: máximo de envios por IP na janela (segundos) e tempo mínimo de preenchimento (ms).
    'BASA_RATE_MAX' => 6,
    'BASA_RATE_WINDOW' => 600,
    'BASA_MIN_FILL_MS' => 2500,

    // E-mail de notificação (opcional).
    'BASA_MAIL_ENABLED' => 'false',
    'BASA_MAIL_FROM' => '',            // ex.: site@basainc.com.br (caixa do próprio domínio)
    'BASA_MAIL_TO_LEAD' => '',         // comercial (lead e investidor)
    'BASA_MAIL_TO_TERRENO' => '',
    'BASA_MAIL_TO_CLIENTE' => '',
    'BASA_MAIL_TO_FORNECEDOR' => '',

    // WINGS: manter false até receber documentação e credenciais oficiais (docs/integracoes.md).
    'WINGS_ENABLED' => 'false',
    'WINGS_ENDPOINT' => '',
    'WINGS_TOKEN' => '',
    'WINGS_TIMEOUT' => 8,
];
