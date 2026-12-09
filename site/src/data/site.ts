/**
 * Dados institucionais da BASA Inc.
 * Fonte: basaincorporadora.com.br (auditoria de 01/12/2026). Campos `null`
 * são PENDÊNCIAS: o site não exibe o que não foi informado oficialmente.
 * Ver docs/pendencias.md.
 */
export const company = {
  name: 'BASA Inc',
  legalName: 'Basa Engenharia Ltda' as string | null, // informado pela BASA em 08/12/2026
  cnpj: '14.467.871/0001-24' as string | null,
  // Encarregado pelo tratamento de dados pessoais (art. 41 da LGPD), informado pela BASA.
  dpo: { name: 'Arlindo Joaquim Bueno Neto', email: 'arlindojbn@gmail.com' },
  tagline: 'Engenharia e incorporação imobiliária',
  regions: ['Goiás', 'Distrito Federal'],
  yearsLabel: 'Mais de 15 anos', // site original: "Há mais de uma década e meia"
  email: 'contato@basainc.com.br',
  phoneDisplay: '(62) 99902-1567',
  phoneHref: 'tel:+5562999021567',
  // Número do atendimento, conectado à WINGS (confirmado pela BASA em 08/12/2026).
  whatsapp: '5562999021567',
  office: {
    label: 'Edifício New Business',
    street: null as string | null, // PENDENTE: endereço completo, sala, CEP
    city: null as string | null,
    mapQuery: 'edificio new business', // mesma consulta do mapa do site original
  },
  hours: null as string | null, // PENDENTE
  social: {
    instagram: { handle: '@basainc', url: 'https://www.instagram.com/basainc/' },
    facebook: { label: 'Basa Inc.', url: null as string | null }, // PENDENTE: URL da página
  },
  // ISO 9001 e PBQP-H estão VENCIDOS (BASA, 08/12/2026): o site não pode exibi-los.
  // Quando houver certificado vigente, incluir aqui ({ name, detail }) e os selos voltam sozinhos.
  certifications: [] as { name: string; detail: string }[],
  qualityPolicy:
    'A Basa Inc tem o compromisso de buscar a satisfação dos clientes, executando as obras com qualidade e de forma sustentável, atendendo os requisitos legais e de gestão e buscando a melhoria contínua dos processos.',
  mission:
    'Fornecer atendimento de qualidade com o melhor custo-benefício, agregando valor e garantindo satisfação aos clientes.',
  vision:
    'Ser referência nacional como construtora, com serviços eficientes, inovadores e comprometidos com a qualidade.',
  values:
    'Atuar com responsabilidade, preservando vidas e patrimônios, e gerando credibilidade e confiança.',
  // Fonte: banner "Compramos o seu terreno" da home original (texto dentro da imagem
  // Texto-do-seu-paragrafo-scaled-1.jpg): "Venda seu terreno em Goiânia, Aparecida de Goiânia e Senador Canedo".
  landRegions: ['Goiânia', 'Aparecida de Goiânia', 'Senador Canedo'],
};

/** Integrações. IDs só entram aqui quando forem oficiais. */
export const integrations = {
  gtmId: (import.meta.env.PUBLIC_GTM_ID as string | undefined) || null, // PENDENTE
  formEndpoint: (import.meta.env.PUBLIC_FORM_ENDPOINT as string | undefined) || 'api/enviar.php',
};

export const nav = [
  { href: 'a-basa/', label: 'A BASA' },
  { href: 'empreendimentos/', label: 'Empreendimentos' },
  { href: 'engenharia/', label: 'Engenharia' },
  { href: 'investidores/', label: 'Investidores' },
  { href: 'clientes/', label: 'Clientes' },
  { href: 'contato/', label: 'Contato' },
];

export const footerNav = [
  { href: '', label: 'Início' },
  { href: 'a-basa/', label: 'A BASA' },
  { href: 'empreendimentos/', label: 'Empreendimentos' },
  { href: 'engenharia/', label: 'Engenharia' },
  { href: 'investidores/', label: 'Investidores' },
  { href: 'venda-seu-terreno/', label: 'Venda seu terreno' },
];

export const footerService = [
  { href: 'clientes/', label: 'Área do cliente' },
  { href: 'fornecedores/', label: 'Fornecedores' },
  { href: 'contato/', label: 'Contato' },
  { href: 'contato/#trabalhe-conosco', label: 'Trabalhe conosco' },
];

export const whatsappMessages = {
  default: 'Olá! Gostaria de conhecer melhor a BASA e seus empreendimentos.',
  contato: 'Olá! Gostaria de falar com a equipe da BASA.',
  investidor: 'Olá! Tenho interesse nas oportunidades para investidores da BASA.',
  terreno: 'Olá! Gostaria de apresentar um terreno para a BASA.',
  empreendimento: (nome: string) =>
    `Olá! Tenho interesse no empreendimento ${nome} e gostaria de receber mais informações.`,
};

export function waLink(message: string) {
  return `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(message)}`;
}
