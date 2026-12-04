import type { ImageMetadata } from 'astro';

import portariaPan from '../assets/media/rb-portaria-panoramica.jpg';
import portaria from '../assets/media/rb-portaria.jpg';
import ruaCasas from '../assets/media/rb-rua-casas.jpg';
import pergolado from '../assets/media/rb-pergolado.jpg';
import playground from '../assets/media/rb-playground.jpg';
import rua1 from '../assets/media/rb-rua-interna-1.jpg';
import rua2 from '../assets/media/rb-rua-interna-2.jpg';
import rua3 from '../assets/media/rb-rua-interna-3.jpg';
import rua4 from '../assets/media/rb-rua-interna-4.jpg';
import rua5 from '../assets/media/rb-rua-interna-5.jpg';
import piscina from '../assets/media/rb-piscina.jpg';
import gourmet1 from '../assets/media/rb-espaco-gourmet-1.jpg';
import gourmet2 from '../assets/media/rb-espaco-gourmet-2.jpg';
import salaIntegrada from '../assets/media/rb-sala-integrada.jpg';
import cozinha1 from '../assets/media/rb-cozinha-1.jpg';
import cozinha2 from '../assets/media/rb-cozinha-2.jpg';
import salaEstar1 from '../assets/media/rb-sala-estar-1.jpg';
import salaJantar from '../assets/media/rb-sala-jantar.jpg';
import salaEstar2 from '../assets/media/rb-sala-estar-2.jpg';
import casasFachada from '../assets/media/rb-casas-fachada.jpg';

export type GalleryCategory = 'Acesso' | 'Condomínio' | 'Lazer' | 'Interiores';
export interface GalleryImage {
  src: ImageMetadata;
  alt: string;
  category: GalleryCategory;
}

export interface Empreendimento {
  slug: string;
  nome: string;
  status: string; // estágio comercial (site original)
  obra: string | null; // estágio de obra — PENDENTE
  cidade: string;
  uf: string;
  bairro: string | null; // PENDENTE
  endereco: string | null; // PENDENTE
  coordenadas: { lat: number; lng: number } | null; // PENDENTE
  tipologia: string | null; // PENDENTE
  metragens: string | null; // PENDENTE
  unidades: number | null; // PENDENTE
  registroIncorporacao: string | null; // PENDENTE (não inventar)
  wingsId: string | null; // identificador comercial na WINGS — PENDENTE
  resumo: string;
  descricao: string[];
  representadoNasPerspectivas: string[];
  capa: ImageMetadata;
  capaVertical: ImageMetadata;
  capaAlt: string;
  galeria: GalleryImage[];
  seoTitle: string;
  seoDescription: string;
}

export const empreendimentos: Empreendimento[] = [
  {
    slug: 'reserva-das-brisas',
    nome: 'Reserva das Brisas',
    status: 'Pré-lançamento',
    obra: null,
    cidade: 'Senador Canedo',
    uf: 'GO',
    bairro: null,
    endereco: null,
    coordenadas: null,
    tipologia: null,
    metragens: null,
    unidades: null,
    registroIncorporacao: null,
    wingsId: null,
    resumo: 'Casas em condomínio fechado, em pré-lançamento, em Senador Canedo.',
    descricao: [
      'O Reserva das Brisas é o projeto da BASA Inc em pré-lançamento em Senador Canedo, na Região Metropolitana de Goiânia.',
      'As perspectivas apresentam um condomínio de casas térreas de arquitetura contemporânea, com portaria, ruas internas arborizadas e áreas de convivência ao ar livre.',
    ],
    representadoNasPerspectivas: ['Portaria', 'Ruas internas arborizadas', 'Piscina', 'Espaço gourmet', 'Playground', 'Pet park', 'Pergolado'],
    capa: portariaPan,
    capaVertical: portaria,
    capaAlt: 'Perspectiva da portaria do Reserva das Brisas, com pórtico branco e o nome do condomínio na fachada',
    galeria: [
      { src: portaria, alt: 'Portaria do Reserva das Brisas com pórtico branco e portão de acesso', category: 'Acesso' },
      { src: ruaCasas, alt: 'Rua interna com casas térreas brancas e paisagismo', category: 'Condomínio' },
      { src: rua1, alt: 'Rua interna do condomínio em perspectiva, com calçadas largas', category: 'Condomínio' },
      { src: rua2, alt: 'Esquina interna com casa e garagem', category: 'Condomínio' },
      { src: rua3, alt: 'Rua interna arborizada vista do centro da via', category: 'Condomínio' },
      { src: rua4, alt: 'Rua interna com faixa de pedestres e casas ao fundo', category: 'Condomínio' },
      { src: rua5, alt: 'Via interna do condomínio com árvores dos dois lados', category: 'Condomínio' },
      { src: piscina, alt: 'Piscina com deck de madeira e jardim', category: 'Lazer' },
      { src: gourmet1, alt: 'Espaço gourmet coberto com mesas de madeira', category: 'Lazer' },
      { src: gourmet2, alt: 'Varanda do espaço gourmet com guarda-corpo e vegetação', category: 'Lazer' },
      { src: playground, alt: 'Playground colorido em área gramada', category: 'Lazer' },
      { src: pergolado, alt: 'Pergolado de madeira em área verde do condomínio', category: 'Lazer' },
      { src: salaIntegrada, alt: 'Sala integrada à cozinha com painel de madeira', category: 'Interiores' },
      { src: salaEstar1, alt: 'Sala de estar com sofá claro e quadros', category: 'Interiores' },
      { src: salaJantar, alt: 'Sala de jantar com mesa redonda de madeira', category: 'Interiores' },
      { src: salaEstar2, alt: 'Sala de estar com cortinas e mesa de jantar', category: 'Interiores' },
      { src: cozinha1, alt: 'Cozinha com armários de madeira e bancada escura', category: 'Interiores' },
      { src: cozinha2, alt: 'Cozinha com geladeira inox e janela ampla', category: 'Interiores' },
    ],
    seoTitle: 'Reserva das Brisas · Casas em Senador Canedo | BASA Inc',
    seoDescription:
      'Reserva das Brisas, empreendimento da BASA Inc em pré-lançamento em Senador Canedo (GO): casas em condomínio fechado. Veja as perspectivas e fale com a equipe.',
  },
];

export const destaqueCasas = casasFachada;
