<?php
/**
 * Configuração dos formulários no servidor da Grifo (homologação em basa.grifo.agency, Hostinger).
 *
 * No hPanel > Gerenciador de Arquivos, crie "basa-config.php" UM NÍVEL ACIMA
 * do public_html: domains/basa.grifo.agency/basa-config.php, com este conteúdo, e troque o BASA_IP_SALT.
 * Não commite o arquivo preenchido.
 *
 * Homologação: e-mail e WINGS desligados. Os envios só ficam gravados em basa-data/.
 */
return [
    'BASA_ALLOWED_ORIGINS' => 'https://basa.grifo.agency',
    'BASA_IP_SALT'         => 'TROQUE-POR-UM-TEXTO-ALEATORIO-LONGO',
    'BASA_MAIL_ENABLED'    => 'false',
    'WINGS_ENABLED'        => 'false',
];
