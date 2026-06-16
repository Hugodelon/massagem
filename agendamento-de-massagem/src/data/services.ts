import { MassageService } from '../types';

export const MASSAGE_SERVICES: MassageService[] = [
  {
    id: 'relaxante',
    name: 'Massagem Relaxante',
    description: 'Promove relaxamento profundo, reduz o estresse do dia a dia, melhora a circulação e alivia dores leves usando movimentos suaves e óleos aromáticos.',
    duration: 60,
    price: 120,
    color: 'emerald'
  },
  {
    id: 'terapeutica',
    name: 'Massagem Terapêutica',
    description: 'Focada em aliviar pontos de dor crônica, liberação miofascial e recuperação de tensões acumuladas causadas por má postura ou esforços repetitivos.',
    duration: 60,
    price: 150,
    color: 'teal'
  },
  {
    id: 'pedras_quentes',
    name: 'Terapia de Pedras Quentes',
    description: 'Incrível combinação de massagem manual com pedras vulcânicas aquecidas. O calor entra profundamente no tecido muscular, promovendo um relaxamento extremo.',
    duration: 90,
    price: 180,
    color: 'amber'
  },
  {
    id: 'shiatsu',
    name: 'Shiatsu Tradicional',
    description: 'Técnica terapêutica de origem japonesa que utiliza a pressão dos dedos em pontos meridianos de energia para equilibrar o corpo físico e mental.',
    duration: 60,
    price: 140,
    color: 'indigo'
  },
  {
    id: 'drenagem',
    name: 'Drenagem Linfática',
    description: 'Drenagem suave e rítmica que reduz a retenção de líquidos nocivos do corpo, estimula o sistema imunológico, reduz o inchaço e auxilia na eliminação de toxinas.',
    duration: 60,
    price: 130,
    color: 'rose'
  }
];
