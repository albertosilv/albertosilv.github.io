import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  Sparkles,
  Star,
} from 'lucide-react';
import { SectionHeading } from '../components/SectionHeading';
import { SpotlightCard } from '../components/SpotlightCard';
import { buildWhatsAppUrl, sanitizeDigits } from '../demos/demoUtils';
import type { RoutePath } from '../hooks/useHashRoute';

interface ProspeccaoPageProps {
  onNavigate: (to: RoutePath, query?: Record<string, string>) => void;
}

type NicheKey =
  | 'buffet'
  | 'odonto'
  | 'vet'
  | 'barbearia'
  | 'juridico'
  | 'imobiliaria'
  | 'restaurante'
  | 'escola'
  | 'estetica'
  | 'ecommerce';
type ContactStatus = 'novo' | 'contatado' | 'respondeu' | 'fechado';
type MessageMode = 'inicial' | 'followup3' | 'followup7';

interface LeadPreset {
  id: string;
  niche: NicheKey;
  nome: string;
  bairro: string;
  cidade: string;
  nota: string;
  aval: string;
  tel: string;
  situacao: string;
  defaultStatus: ContactStatus;
}

const NICHE_META: Record<
  NicheKey,
  { label: string; route: RoutePath; hook: string }
> = {
  buffet: {
    label: 'Buffet & Eventos',
    route: '/demo/buffet',
    hook: 'com galeria dos espaços, pacotes e simulador automático de orçamento que já chega estruturado no WhatsApp',
  },
  odonto: {
    label: 'Clínica Odontológica',
    route: '/demo/odonto',
    hook: 'com agendamento online integrado, Portal do Paciente, Chat Interno e Painel Admin com Odontograma Digital (basta clicar em Entrar no topo para testar)',
  },
  vet: {
    label: 'Clínica Veterinária',
    route: '/demo/vet',
    hook: 'com Portal do Tutor, Carteirinha Digital de Vacinas, Rastreador ao Vivo do Banho & Tosa, Chat Interno e Painel Hospitalar (basta clicar em Entrar no topo para testar)',
  },
  barbearia: {
    label: 'Barbearia Premium',
    route: '/demo/barbearia',
    hook: 'com agendamento online sem fila, Clube de Assinatura mensal, Área do Cliente e Painel Admin com controle de horários e preços (basta clicar em Entrar no topo para testar)',
  },
  juridico: {
    label: 'Advocacia & Contab.',
    route: '/demo/juridico',
    hook: 'com apresentação sóbria de autoridade, áreas de atuação bem organizadas e um canal simples de triagem que gera protocolo e já envia o resumo do caso estruturado no WhatsApp',
  },
  imobiliaria: {
    label: 'Imobiliária & Obras',
    route: '/demo/imobiliaria',
    hook: 'com vitrine filtrável de imóveis e lançamentos, acompanhamento de obra, simulador de financiamento na hora e captura de leads direto para o WhatsApp dos corretores',
  },
  restaurante: {
    label: 'Restaurante & Delivery',
    route: '/demo/restaurante',
    hook: 'com cardápio digital rápido, sacola de delivery sem taxas de marketplace (pedido já chega estruturado no WhatsApp) e sistema de reserva de mesa online',
  },
  escola: {
    label: 'Escolas & Cursos',
    route: '/demo/escola',
    hook: 'com matrícula online em 2 minutos via Pix, Portal do Aluno (aulas em vídeo, progresso, boletim e certificado) e painel da secretaria com funil de matrículas',
  },
  estetica: {
    label: 'Clínica de Estética',
    route: '/demo/estetica',
    hook: 'com agendamento online por sala/equipamento, área da cliente com saldo de sessões de pacotes, ficha de anamnese digital e alertas de retorno',
  },
  ecommerce: {
    label: 'E-commerce D2C',
    route: '/demo/ecommerce',
    hook: 'com loja rápida mobile-first, barra de frete grátis, cupom, checkout Pix transparente, rastreio para o cliente e gestão de pedidos em Kanban',
  },
};

const ALL_LEADS: LeadPreset[] = [
  // ================= LOTE NOVOS NICHOS (+45 NOVOS — ESCOLAS, ESTÉTICA & E-COMMERCE — CG & JP — 100% WHATSAPP) =================
  // Clínicas de Estética & Harmonização (15)
  { id: 'est-1', niche: 'estetica', nome: 'Clínica de Estética Gadelha', bairro: 'Miramar', cidade: 'João Pessoa - PB', nota: '5.0', aval: '1.219', tel: '83996073075', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'est-2', niche: 'estetica', nome: 'Biomedicali Clínica de Estética Avançada', bairro: 'Miramar', cidade: 'João Pessoa - PB', nota: '5.0', aval: '235', tel: '83986408974', situacao: 'Só Linktree', defaultStatus: 'novo' },
  { id: 'est-3', niche: 'estetica', nome: 'Dra. Estrias Campina Grande', bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '4.8', aval: '150', tel: '83994125207', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'est-4', niche: 'estetica', nome: "D'LUMINA Estética Avançada", bairro: 'Aeroclube', cidade: 'João Pessoa - PB', nota: '4.9', aval: '132', tel: '83996770125', situacao: 'Só Linktree', defaultStatus: 'novo' },
  { id: 'est-5', niche: 'estetica', nome: 'Cia do Pelo Depilação e Estética', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '5.0', aval: '57', tel: '83987217308', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'est-6', niche: 'estetica', nome: 'Allure Harmonização Facial', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '5.0', aval: '46', tel: '83988539507', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'est-7', niche: 'estetica', nome: "Espaço D'Corpo e Face Clínica", bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '4.9', aval: '39', tel: '83988014969', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'est-8', niche: 'estetica', nome: 'Instituto Plena Harmonização Facial', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '5.0', aval: '33', tel: '83981059525', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'est-9', niche: 'estetica', nome: 'Kathyenne Morais Estética Avançada', bairro: 'Estação Velha', cidade: 'Campina Grande - PB', nota: '5.0', aval: '27', tel: '83988767413', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'est-10', niche: 'estetica', nome: 'Clínica Dra. Dafne Imperiano', bairro: 'José Pinheiro', cidade: 'Campina Grande - PB', nota: '5.0', aval: '25', tel: '83996077599', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'est-11', niche: 'estetica', nome: 'Centro Médico Estético Renove-se', bairro: 'Jardim Tavares', cidade: 'Campina Grande - PB', nota: '4.5', aval: '21', tel: '83981539880', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'est-12', niche: 'estetica', nome: 'Dra. Priscila Santtos Estética', bairro: 'Prata', cidade: 'Campina Grande - PB', nota: '5.0', aval: '19', tel: '83999320255', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'est-13', niche: 'estetica', nome: 'Dra. Luana Macêdo Harmonização', bairro: 'Torre', cidade: 'João Pessoa - PB', nota: '5.0', aval: '16', tel: '83991386767', situacao: 'Só Linktree', defaultStatus: 'novo' },
  { id: 'est-14', niche: 'estetica', nome: 'Luana Serra Estética', bairro: 'São José', cidade: 'Campina Grande - PB', nota: '5.0', aval: '12', tel: '83999643089', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'est-15', niche: 'estetica', nome: 'Dra. Carolina Bandeira Harmonização', bairro: 'Tambauzinho', cidade: 'João Pessoa - PB', nota: '5.0', aval: '9', tel: '83988382000', situacao: 'Sem site', defaultStatus: 'novo' },

  // Escolas & Cursos (15)
  { id: 'esc-1', niche: 'escola', nome: 'World Soft Cursos', bairro: 'Mangabeira', cidade: 'João Pessoa - PB', nota: '4.9', aval: '103', tel: '83987736624', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'esc-2', niche: 'escola', nome: 'Matrix Centro de Treinamento', bairro: 'Centro', cidade: 'João Pessoa - PB', nota: '5.0', aval: '102', tel: '83987068054', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'esc-3', niche: 'escola', nome: 'Instituto Técnico ITAN', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.7', aval: '66', tel: '83998940098', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'esc-4', niche: 'escola', nome: 'Luana Borborema Acompanhamento Pedagógico', bairro: 'Jardim Tavares', cidade: 'Campina Grande - PB', nota: '5.0', aval: '60', tel: '83998341537', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'esc-5', niche: 'escola', nome: 'Escola EDC - Excel das Coisas', bairro: 'Centro', cidade: 'João Pessoa - PB', nota: '4.8', aval: '59', tel: '83998004574', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'esc-6', niche: 'escola', nome: 'TEC Cursos Profissionalizantes', bairro: 'Centro', cidade: 'João Pessoa - PB', nota: '4.9', aval: '58', tel: '83991351061', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'esc-7', niche: 'escola', nome: 'SIA Idiomas - Escola de Inglês', bairro: 'Brisamar', cidade: 'João Pessoa - PB', nota: '5.0', aval: '51', tel: '83988034377', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'esc-8', niche: 'escola', nome: 'Ronaebson Matemática Criativa', bairro: 'Miramar', cidade: 'João Pessoa - PB', nota: '5.0', aval: '35', tel: '83996781613', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'esc-9', niche: 'escola', nome: 'Centro de Idiomas Mariane Telles', bairro: 'Tambauzinho', cidade: 'João Pessoa - PB', nota: '5.0', aval: '31', tel: '83991243113', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'esc-10', niche: 'escola', nome: 'IVSON Estudos Dirigidos', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.9', aval: '27', tel: '83986102162', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'esc-11', niche: 'escola', nome: 'Nave Curso', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.5', aval: '17', tel: '83998108600', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'esc-12', niche: 'escola', nome: 'RK Matemática Pré-ENEM', bairro: 'Estados', cidade: 'João Pessoa - PB', nota: '5.0', aval: '14', tel: '83988563464', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'esc-13', niche: 'escola', nome: 'Aprova Med', bairro: 'Miramar', cidade: 'João Pessoa - PB', nota: '4.6', aval: '14', tel: '83987953756', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'esc-14', niche: 'escola', nome: 'MedWay Campina Grande', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.7', aval: '12', tel: '83996540324', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'esc-15', niche: 'escola', nome: 'Reforço Escolar ACOMPEDCG', bairro: 'Itararé', cidade: 'Campina Grande - PB', nota: '5.0', aval: '6', tel: '83986329856', situacao: 'Sem site', defaultStatus: 'novo' },

  // Lojas / E-commerce D2C (15)
  { id: 'eco-1', niche: 'ecommerce', nome: 'Sua Loja Moda Feminina', bairro: 'Cristo Redentor', cidade: 'João Pessoa - PB', nota: '4.9', aval: '195', tel: '83996236245', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'eco-2', niche: 'ecommerce', nome: 'Bella Jú Concept', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '5.0', aval: '182', tel: '83999038441', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'eco-3', niche: 'ecommerce', nome: 'Bello Modas e Acessórios', bairro: 'Bessa', cidade: 'João Pessoa - PB', nota: '4.4', aval: '152', tel: '83987032068', situacao: 'Só Linktree', defaultStatus: 'novo' },
  { id: 'eco-4', niche: 'ecommerce', nome: 'Bella Moça Moda Feminina', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '4.8', aval: '68', tel: '83998169993', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'eco-5', niche: 'ecommerce', nome: 'La Bella Make e Acessórios', bairro: 'Centro', cidade: 'João Pessoa - PB', nota: '4.9', aval: '47', tel: '83999873701', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'eco-6', niche: 'ecommerce', nome: 'ZAHA Jóias Prata 925', bairro: 'Sandra Cavalcante', cidade: 'Campina Grande - PB', nota: '4.6', aval: '28', tel: '83987633925', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'eco-7', niche: 'ecommerce', nome: 'Cheia de Charme Cosméticos', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '5.0', aval: '27', tel: '83991627896', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'eco-8', niche: 'ecommerce', nome: 'Lamoriê Acessórios', bairro: 'José Pinheiro', cidade: 'Campina Grande - PB', nota: '5.0', aval: '18', tel: '83993360188', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'eco-9', niche: 'ecommerce', nome: 'Je Store Moda Feminina', bairro: 'Cuiá', cidade: 'João Pessoa - PB', nota: '5.0', aval: '16', tel: '83999849184', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'eco-10', niche: 'ecommerce', nome: 'Kauzei Moda Praia', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '4.9', aval: '16', tel: '83988994998', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'eco-11', niche: 'ecommerce', nome: 'Linda Lira Moda Feminina', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '5.0', aval: '15', tel: '83996401434', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'eco-12', niche: 'ecommerce', nome: 'LIVLA Moda Feminina', bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '4.7', aval: '12', tel: '83991737318', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'eco-13', niche: 'ecommerce', nome: 'Closet da Flora', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '5.0', aval: '10', tel: '83996397366', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'eco-14', niche: 'ecommerce', nome: 'Liz SemiJoias', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '5.0', aval: '7', tel: '83991750636', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'eco-15', niche: 'ecommerce', nome: 'Blessen Semijoias', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '5.0', aval: '7', tel: '83998651203', situacao: 'Só Instagram', defaultStatus: 'novo' },

  // ================= LOTE EXPANSÃO (+52 NOVOS — CG, JP & CABEDELO — 100% CELULAR WHATSAPP) =================
  // Restaurantes & Deliveries (10)
  { id: 'exp-r1', niche: 'restaurante', nome: 'Maria Pimenta Pizzaria', bairro: 'Aeroclube', cidade: 'João Pessoa - PB', nota: '4.4', aval: '2.027', tel: '83991190909', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'exp-r2', niche: 'restaurante', nome: "Brothers' Burger & Parrilla", bairro: 'Liberdade', cidade: 'Campina Grande - PB', nota: '4.8', aval: '1.326', tel: '83996972283', situacao: 'Só Saipos', defaultStatus: 'novo' },
  { id: 'exp-r3', niche: 'restaurante', nome: 'Açaí Tropical Geisel', bairro: 'Ernesto Geisel', cidade: 'João Pessoa - PB', nota: '4.6', aval: '437', tel: '83988299535', situacao: 'Só Anota.ai', defaultStatus: 'novo' },
  { id: 'exp-r4', niche: 'restaurante', nome: 'Full Açaí - José Américo', bairro: 'José Américo', cidade: 'João Pessoa - PB', nota: '4.7', aval: '318', tel: '83996456663', situacao: 'Só Neemo', defaultStatus: 'novo' },
  { id: 'exp-r5', niche: 'restaurante', nome: "D'Gulla Pizzaria", bairro: 'Bairro das Indústrias', cidade: 'João Pessoa - PB', nota: '5.0', aval: '200', tel: '83993931094', situacao: 'Só CardapioWeb', defaultStatus: 'novo' },
  { id: 'exp-r6', niche: 'restaurante', nome: 'Açaí Delivery', bairro: 'Torre', cidade: 'João Pessoa - PB', nota: '4.8', aval: '121', tel: '83999222536', situacao: 'Só InstaDelivery', defaultStatus: 'novo' },
  { id: 'exp-r7', niche: 'restaurante', nome: 'Burguer Brutus', bairro: 'Presidente Médici', cidade: 'Campina Grande - PB', nota: '5.0', aval: '59', tel: '83993402116', situacao: 'Só InstaDelivery', defaultStatus: 'novo' },
  { id: 'exp-r8', niche: 'restaurante', nome: 'Açai Land - Açaiteria + Luderia', bairro: 'Jaguaribe', cidade: 'João Pessoa - PB', nota: '4.8', aval: '59', tel: '83986825893', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-r9', niche: 'restaurante', nome: "Hamburguito's Delivery", bairro: 'Centenário', cidade: 'Campina Grande - PB', nota: '4.9', aval: '32', tel: '83999524612', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-r10', niche: 'restaurante', nome: 'Pizza Família Cipriano', bairro: 'Intermares', cidade: 'Cabedelo - PB', nota: '4.8', aval: '30', tel: '83981535458', situacao: 'Só Instagram', defaultStatus: 'novo' },

  // Buffets & Eventos (7)
  { id: 'exp-b1', niche: 'buffet', nome: 'Popotamus', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '4.6', aval: '812', tel: '83988587409', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'exp-b2', niche: 'buffet', nome: 'Pirlimpimpim Kids', bairro: 'Jardim Oceania', cidade: 'João Pessoa - PB', nota: '4.6', aval: '322', tel: '83991842001', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-b3', niche: 'buffet', nome: 'Pequeninos Fest', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '4.5', aval: '277', tel: '83998294555', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-b4', niche: 'buffet', nome: 'Espaço Ágape', bairro: 'Liberdade', cidade: 'Campina Grande - PB', nota: '4.8', aval: '85', tel: '83986722925', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'exp-b5', niche: 'buffet', nome: 'Boucheree Recepções', bairro: 'São José', cidade: 'Campina Grande - PB', nota: '4.4', aval: '80', tel: '83988019487', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-b6', niche: 'buffet', nome: 'Buffet Santana', bairro: 'Santa Rosa', cidade: 'Campina Grande - PB', nota: '4.9', aval: '77', tel: '83998370099', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-b7', niche: 'buffet', nome: 'Espaço Lumë e Buffet', bairro: 'Liberdade', cidade: 'Campina Grande - PB', nota: '4.8', aval: '30', tel: '83991183388', situacao: 'Sem site', defaultStatus: 'novo' },

  // Advocacia & Contabilidade (9)
  { id: 'exp-j1', niche: 'juridico', nome: 'Jhansen Dornelas Advocacia', bairro: 'Pedro Gondim', cidade: 'João Pessoa - PB', nota: '5.0', aval: '473', tel: '83998002074', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-j2', niche: 'juridico', nome: 'Ataíde Machado & Nunes Advocacia', bairro: 'Jaguaribe', cidade: 'João Pessoa - PB', nota: '4.9', aval: '309', tel: '83999715931', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-j3', niche: 'juridico', nome: 'Arthur Fernandes Advogado', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.9', aval: '157', tel: '83987481635', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'exp-j4', niche: 'juridico', nome: 'Catarina Porto Advocacia', bairro: 'Prata', cidade: 'Campina Grande - PB', nota: '5.0', aval: '60', tel: '83994052809', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-j5', niche: 'juridico', nome: 'Oliveira & Lima - Advocacia e Consultoria', bairro: 'Centro', cidade: 'João Pessoa - PB', nota: '4.9', aval: '44', tel: '83986802596', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-j6', niche: 'juridico', nome: 'Advogada Pamella Rosendo - Marcas', bairro: 'Prata', cidade: 'Campina Grande - PB', nota: '5.0', aval: '42', tel: '83996611949', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-j7', niche: 'juridico', nome: 'Contadora Ana Laura', bairro: 'São José', cidade: 'Campina Grande - PB', nota: '5.0', aval: '28', tel: '83988673961', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-j8', niche: 'juridico', nome: 'SECONT - Assessoria Contábil', bairro: 'Centro', cidade: 'João Pessoa - PB', nota: '5.0', aval: '23', tel: '83986282554', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-j9', niche: 'juridico', nome: 'Luis de Alencar Contabilidade', bairro: 'Jardim Oceania', cidade: 'João Pessoa - PB', nota: '4.8', aval: '19', tel: '83988408264', situacao: 'Sem site', defaultStatus: 'novo' },

  // Imobiliárias & Corretores (8)
  { id: 'exp-i1', niche: 'imobiliaria', nome: 'Helladio Holanda - Corretor de Imóveis', bairro: 'Bessa', cidade: 'João Pessoa - PB', nota: '5.0', aval: '53', tel: '83996033182', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-i2', niche: 'imobiliaria', nome: 'Frank Jones Negócios Imobiliários', bairro: 'Vila São João', cidade: 'Cabedelo - PB', nota: '5.0', aval: '35', tel: '83999914690', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-i3', niche: 'imobiliaria', nome: 'Leon Clerot - Corretor de Imóveis', bairro: 'Estados', cidade: 'João Pessoa - PB', nota: '5.0', aval: '31', tel: '83998409069', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-i4', niche: 'imobiliaria', nome: 'Lucas Menezes Corretor Imobiliário', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '5.0', aval: '30', tel: '83999425167', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-i5', niche: 'imobiliaria', nome: 'Corretor de Imóveis CRECI 14920', bairro: 'Cristo Redentor', cidade: 'João Pessoa - PB', nota: '5.0', aval: '24', tel: '83986397919', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-i6', niche: 'imobiliaria', nome: 'João Sérgio Corretor de Imóveis', bairro: 'Brisamar', cidade: 'João Pessoa - PB', nota: '4.9', aval: '19', tel: '83987905030', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'exp-i7', niche: 'imobiliaria', nome: 'SS Corretores de Imóveis', bairro: 'Bessa', cidade: 'João Pessoa - PB', nota: '5.0', aval: '15', tel: '83991301000', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'exp-i8', niche: 'imobiliaria', nome: 'Imobiliária Vieira & Silva', bairro: 'Bela Vista', cidade: 'Campina Grande - PB', nota: '5.0', aval: '11', tel: '83982257743', situacao: 'Só Instagram', defaultStatus: 'novo' },

  // Odontologia (6)
  { id: 'exp-o1', niche: 'odonto', nome: 'Clínica Odontológica Dentebras Centro', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.7', aval: '211', tel: '83999422929', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'exp-o2', niche: 'odonto', nome: 'Cabedelo Odonto', bairro: 'Ponta de Matos', cidade: 'Cabedelo - PB', nota: '4.9', aval: '146', tel: '83998445006', situacao: 'Só LinkZap', defaultStatus: 'novo' },
  { id: 'exp-o3', niche: 'odonto', nome: 'OdontoSorriso', bairro: 'Centenário', cidade: 'Campina Grande - PB', nota: '4.9', aval: '74', tel: '83991718576', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'exp-o4', niche: 'odonto', nome: 'OralClin Clínica Odontológica', bairro: 'Valentina', cidade: 'João Pessoa - PB', nota: '4.6', aval: '39', tel: '83999469312', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'exp-o5', niche: 'odonto', nome: 'Clínica ClariDental', bairro: 'Centenário', cidade: 'Campina Grande - PB', nota: '5.0', aval: '35', tel: '83991688894', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'exp-o6', niche: 'odonto', nome: 'Sandentes Clínica Odontológica', bairro: 'Vila São João', cidade: 'Cabedelo - PB', nota: '4.9', aval: '33', tel: '83988881397', situacao: 'Sem site', defaultStatus: 'novo' },

  // Veterinária & Pet (6)
  { id: 'exp-v1', niche: 'vet', nome: 'Hobby Bichos - Epitácio', bairro: 'Miramar', cidade: 'João Pessoa - PB', nota: '4.7', aval: '943', tel: '83999842360', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'exp-v2', niche: 'vet', nome: 'Ed Pet', bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '4.8', aval: '155', tel: '83982010112', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'exp-v3', niche: 'vet', nome: 'Coelho Vet Clínica Veterinária', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.7', aval: '154', tel: '83988042575', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-v4', niche: 'vet', nome: 'Meu Espaço Animal', bairro: 'Brisamar', cidade: 'João Pessoa - PB', nota: '4.9', aval: '149', tel: '83986591411', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'exp-v5', niche: 'vet', nome: 'Jampa Pet Shop', bairro: 'Bancários', cidade: 'João Pessoa - PB', nota: '4.7', aval: '143', tel: '83987801000', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-v6', niche: 'vet', nome: 'Campina Vet - Consultório Veterinário', bairro: 'Três Irmãs', cidade: 'Campina Grande - PB', nota: '5.0', aval: '21', tel: '83991293219', situacao: 'Sem site', defaultStatus: 'novo' },

  // Barbearias (6)
  { id: 'exp-bb1', niche: 'barbearia', nome: 'Barbearia Filipe Santos', bairro: 'Torre', cidade: 'João Pessoa - PB', nota: '5.0', aval: '382', tel: '83998896913', situacao: 'Só AppBarber', defaultStatus: 'novo' },
  { id: 'exp-bb2', niche: 'barbearia', nome: 'Estação Barbearia', bairro: 'Portal do Poço', cidade: 'Cabedelo - PB', nota: '5.0', aval: '210', tel: '83987481491', situacao: 'Só AppBarber', defaultStatus: 'novo' },
  { id: 'exp-bb3', niche: 'barbearia', nome: 'ED Barbearia João Pessoa', bairro: 'Jardim São Paulo', cidade: 'João Pessoa - PB', nota: '5.0', aval: '185', tel: '83988204428', situacao: 'Só AppBarber', defaultStatus: 'novo' },
  { id: 'exp-bb4', niche: 'barbearia', nome: "San'S Barbearia", bairro: 'Santa Rosa', cidade: 'Campina Grande - PB', nota: '5.0', aval: '125', tel: '83988746244', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-bb5', niche: 'barbearia', nome: 'Barbearia Ygor Barber Club', bairro: 'Santa Rosa', cidade: 'Campina Grande - PB', nota: '4.9', aval: '83', tel: '83986625768', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'exp-bb6', niche: 'barbearia', nome: 'Dom Cavalcante Barbearia', bairro: 'Intermares', cidade: 'Cabedelo - PB', nota: '5.0', aval: '51', tel: '83998660605', situacao: 'Só Instagram', defaultStatus: 'novo' },

  // ================= NOVOS NICHOS — ADVOCACIA/CONTAB., IMOBILIÁRIAS & RESTAURANTES (18 NOVOS) =================
  { id: 'new-j1', niche: 'juridico', nome: 'Souza Advocacia - Advogado Caio Souza', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '5.0', aval: '718', tel: '83991638160', situacao: 'Só Linktree', defaultStatus: 'novo' },
  { id: 'new-j2', niche: 'juridico', nome: 'Escritório de Advocacia Smyrna Aragão', bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '4.9', aval: '37', tel: '83996147681', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'new-j3', niche: 'juridico', nome: 'Silva e Agra Advogados Associados', bairro: 'Sandra Cavalcante', cidade: 'Campina Grande - PB', nota: '5.0', aval: '32', tel: '83996460621', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'new-j4', niche: 'juridico', nome: 'Nummus Contabilidade', bairro: 'Ernesto Geisel', cidade: 'João Pessoa - PB', nota: '5.0', aval: '75', tel: '83999410917', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'new-j5', niche: 'juridico', nome: 'FCX Contabilidade e Assessoria Empresarial', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '5.0', aval: '48', tel: '83991333610', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'new-j6', niche: 'juridico', nome: 'Averis Contabilidade João Pessoa', bairro: 'Expedicionários', cidade: 'João Pessoa - PB', nota: '5.0', aval: '42', tel: '83981560710', situacao: 'Só Instagram', defaultStatus: 'novo' },

  { id: 'new-i1', niche: 'imobiliaria', nome: 'Rafael Araújo Negócios Imobiliários', bairro: 'Itararé', cidade: 'Campina Grande - PB', nota: '5.0', aval: '53', tel: '83994004994', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'new-i2', niche: 'imobiliaria', nome: 'JS Construções e Reformas', bairro: 'Alto Branco', cidade: 'Campina Grande - PB', nota: '4.9', aval: '38', tel: '83998590923', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'new-i3', niche: 'imobiliaria', nome: 'Terra Construtora', bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '4.8', aval: '19', tel: '83999991740', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'new-i4', niche: 'imobiliaria', nome: 'Imobiliária João Pessoa Repasses', bairro: 'Gramame', cidade: 'João Pessoa - PB', nota: '5.0', aval: '40', tel: '83991506018', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'new-i5', niche: 'imobiliaria', nome: 'Lopes RM Imobiliária', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '4.6', aval: '33', tel: '83993936325', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'new-i6', niche: 'imobiliaria', nome: 'JPA Negócios Imobiliários', bairro: 'Estados', cidade: 'João Pessoa - PB', nota: '5.0', aval: '30', tel: '83999587777', situacao: 'Sem site', defaultStatus: 'novo' },

  { id: 'new-r1', niche: 'restaurante', nome: 'Usina Steak Burguer', bairro: 'Jardim Oceania', cidade: 'João Pessoa - PB', nota: '4.8', aval: '1.106', tel: '83998798484', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'new-r2', niche: 'restaurante', nome: 'MiPizza', bairro: 'Bancários', cidade: 'João Pessoa - PB', nota: '4.8', aval: '836', tel: '83988708898', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'new-r3', niche: 'restaurante', nome: 'Lo Straniero Pizzeria', bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '4.6', aval: '486', tel: '83987888911', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'new-r4', niche: 'restaurante', nome: 'Lah Burguer', bairro: 'Cruzeiro', cidade: 'Campina Grande - PB', nota: '4.7', aval: '358', tel: '83986591849', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'new-r5', niche: 'restaurante', nome: 'Pizzaria 1941', bairro: 'Mandacaru', cidade: 'João Pessoa - PB', nota: '4.9', aval: '202', tel: '83996190146', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'new-r6', niche: 'restaurante', nome: 'Flames Pizzaria Italiana', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.6', aval: '110', tel: '83982108367', situacao: 'Só Instagram', defaultStatus: 'novo' },

  // ================= JOÃO PESSOA (20 NOVOS — 100% CELULAR WHATSAPP) =================
  { id: 'jp-b1', niche: 'buffet', nome: 'O Porto | Casa de eventos', bairro: 'Jardim Oceania', cidade: 'João Pessoa - PB', nota: '4.6', aval: '577', tel: '83996700051', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'jp-b2', niche: 'buffet', nome: 'Buffet Doce Mel', bairro: 'Bancários', cidade: 'João Pessoa - PB', nota: '4.5', aval: '678', tel: '83988695122', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'jp-b3', niche: 'buffet', nome: 'Vinttage Casa de Eventos', bairro: 'Cristo Redentor', cidade: 'João Pessoa - PB', nota: '4.6', aval: '74', tel: '83988339469', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'jp-b4', niche: 'buffet', nome: 'Villa Vanna', bairro: 'Portal do Sol', cidade: 'João Pessoa - PB', nota: '4.7', aval: '127', tel: '83981806000', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'jp-b5', niche: 'buffet', nome: 'Terraço Bougainville', bairro: 'Ernesto Geisel', cidade: 'João Pessoa - PB', nota: '4.9', aval: '78', tel: '83999874345', situacao: 'Sem site', defaultStatus: 'novo' },

  { id: 'jp-o1', niche: 'odonto', nome: 'Sorria João Pessoa', bairro: 'Centro', cidade: 'João Pessoa - PB', nota: '4.7', aval: '446', tel: '83996258919', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'jp-o2', niche: 'odonto', nome: 'Marinho Odontologia', bairro: 'Ernesto Geisel', cidade: 'João Pessoa - PB', nota: '4.9', aval: '223', tel: '83998270110', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'jp-o3', niche: 'odonto', nome: 'Dental Friend', bairro: 'Estados', cidade: 'João Pessoa - PB', nota: '4.5', aval: '176', tel: '83981883045', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'jp-o4', niche: 'odonto', nome: 'Alliance Clínica Odontológica', bairro: 'Jardim Cidade Universitária', cidade: 'João Pessoa - PB', nota: '5.0', aval: '49', tel: '83999676848', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'jp-o5', niche: 'odonto', nome: 'OdontoCompany Geisel', bairro: 'Ernesto Geisel', cidade: 'João Pessoa - PB', nota: '4.7', aval: '322', tel: '83981774328', situacao: 'Só Instagram', defaultStatus: 'novo' },

  { id: 'jp-v1', niche: 'vet', nome: 'Hospital Vida', bairro: 'Jardim Oceania', cidade: 'João Pessoa - PB', nota: '4.4', aval: '206', tel: '83998523493', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'jp-v2', niche: 'vet', nome: 'PET HOME Clínica Veterinária 24 horas', bairro: 'Manaíra', cidade: 'João Pessoa - PB', nota: '4.5', aval: '193', tel: '83981167558', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'jp-v3', niche: 'vet', nome: 'Pets Clínica Veterinária e Pet Shop', bairro: 'Ernesto Geisel', cidade: 'João Pessoa - PB', nota: '4.9', aval: '539', tel: '83986828382', situacao: 'Linktree', defaultStatus: 'novo' },
  { id: 'jp-v4', niche: 'vet', nome: 'Clínica Veterinária São Francisco', bairro: 'Mangabeira', cidade: 'João Pessoa - PB', nota: '4.6', aval: '130', tel: '83996166322', situacao: 'Só Instagram', defaultStatus: 'novo' },
  { id: 'jp-v5', niche: 'vet', nome: 'Doc Vet', bairro: 'Torre', cidade: 'João Pessoa - PB', nota: '4.7', aval: '190', tel: '83998371555', situacao: 'Só Instagram', defaultStatus: 'novo' },

  { id: 'jp-bb1', niche: 'barbearia', nome: 'Alpha Barber Shop', bairro: 'Cabo Branco', cidade: 'João Pessoa - PB', nota: '5.0', aval: '1.707', tel: '83996533486', situacao: 'Só AppBarber', defaultStatus: 'novo' },
  { id: 'jp-bb2', niche: 'barbearia', nome: 'Barbearia Mr. Jésus', bairro: 'Cabo Branco', cidade: 'João Pessoa - PB', nota: '4.9', aval: '415', tel: '83988042996', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'jp-bb3', niche: 'barbearia', nome: 'Concept Barbearia', bairro: 'Jardim Oceania', cidade: 'João Pessoa - PB', nota: '4.9', aval: '154', tel: '83998671687', situacao: 'Sem site', defaultStatus: 'novo' },
  { id: 'jp-bb4', niche: 'barbearia', nome: "Charle's Barbearia", bairro: 'Mangabeira', cidade: 'João Pessoa - PB', nota: '5.0', aval: '672', tel: '83981699388', situacao: 'Só WhatsApp', defaultStatus: 'novo' },
  { id: 'jp-bb5', niche: 'barbearia', nome: 'Barba Arretada', bairro: 'Miramar', cidade: 'João Pessoa - PB', nota: '4.9', aval: '666', tel: '83991381251', situacao: 'Só AppBarber', defaultStatus: 'novo' },

  // ================= CAMPINA GRANDE (15 — PRÉ-MARCADOS COMO JÁ CONTATADOS) =================
  { id: 'cg-b1', niche: 'buffet', nome: 'Encanto Verde Buffet e Recepções', bairro: 'Alto Branco', cidade: 'Campina Grande - PB', nota: '4.5', aval: '691', tel: '83987108207', situacao: 'Sem site', defaultStatus: 'contatado' },
  { id: 'cg-b2', niche: 'buffet', nome: 'Regallier Buffet', bairro: 'Universitário', cidade: 'Campina Grande - PB', nota: '4.8', aval: '407', tel: '83991458987', situacao: 'Só link WhatsApp', defaultStatus: 'contatado' },
  { id: 'cg-b3', niche: 'buffet', nome: 'JS Recepções Buffet e Eventos', bairro: 'Cinza', cidade: 'Campina Grande - PB', nota: '4.6', aval: '184', tel: '83986612686', situacao: 'Sem site', defaultStatus: 'contatado' },
  { id: 'cg-b4', niche: 'buffet', nome: 'DJu Festas & Eventos', bairro: 'Três Irmãs', cidade: 'Campina Grande - PB', nota: '4.8', aval: '91', tel: '83988896810', situacao: 'Sem site', defaultStatus: 'contatado' },
  { id: 'cg-o1', niche: 'odonto', nome: 'OdontoDuarte', bairro: 'Estação Velha', cidade: 'Campina Grande - PB', nota: '4.9', aval: '1.459', tel: '83987572028', situacao: 'Sem site próprio', defaultStatus: 'contatado' },
  { id: 'cg-o2', niche: 'odonto', nome: 'Clínica Dr. Angelim Dentista 24h', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.8', aval: '128', tel: '8333416266', situacao: 'Sem site (fixo)', defaultStatus: 'contatado' },
  { id: 'cg-o3', niche: 'odonto', nome: 'Odontoclínica Centro Odontológico', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '5.0', aval: '114', tel: '83991980988', situacao: 'Só Instagram', defaultStatus: 'contatado' },
  { id: 'cg-o4', niche: 'odonto', nome: 'Dr. Pedro Freitas Dentista 24h', bairro: 'Prata', cidade: 'Campina Grande - PB', nota: '4.9', aval: '30', tel: '83988069696', situacao: 'Sem site', defaultStatus: 'contatado' },
  { id: 'cg-v1', niche: 'vet', nome: 'Climev Veterinários', bairro: 'São José', cidade: 'Campina Grande - PB', nota: '4.4', aval: '918', tel: '8333223556', situacao: 'Sem site (e-mail enviado)', defaultStatus: 'contatado' },
  { id: 'cg-v2', niche: 'vet', nome: 'CIVET Centro Integrado Veterinário', bairro: 'Prata', cidade: 'Campina Grande - PB', nota: '4.5', aval: '844', tel: '8333222607', situacao: 'Sem site (fixo)', defaultStatus: 'contatado' },
  { id: 'cg-v3', niche: 'vet', nome: 'Cuidar Clínica Veterinária', bairro: 'Liberdade', cidade: 'Campina Grande - PB', nota: '4.4', aval: '798', tel: '8333369925', situacao: 'Sem site (fixo)', defaultStatus: 'contatado' },
  { id: 'cg-v4', niche: 'vet', nome: 'Prontocão Consultório Veterinário', bairro: 'Centro', cidade: 'Campina Grande - PB', nota: '4.6', aval: '392', tel: '8333420971', situacao: 'Sem site (fixo)', defaultStatus: 'contatado' },
  { id: 'cg-bb1', niche: 'barbearia', nome: 'Honorato Barber Club Partage', bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '4.7', aval: '1.187', tel: '83991399084', situacao: 'Só Instagram', defaultStatus: 'contatado' },
  { id: 'cg-bb2', niche: 'barbearia', nome: 'Barbeiro das Estrelas', bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '5.0', aval: '618', tel: '83991252517', situacao: 'Só Instagram/AppBarber', defaultStatus: 'contatado' },
  { id: 'cg-bb3', niche: 'barbearia', nome: "Caio's Barbearia Catolé", bairro: 'Catolé', cidade: 'Campina Grande - PB', nota: '4.9', aval: '186', tel: '83998074276', situacao: 'Só Instagram', defaultStatus: 'contatado' },
];

const STATUS_STORAGE_KEY = 'prospeccao-lead-status-v1';

const STATUS_META: Record<ContactStatus, { label: string; cls: string }> = {
  novo: { label: 'Novo', cls: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
  contatado: { label: '✓ Já contatado', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
  respondeu: { label: 'Respondeu', cls: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
  fechado: { label: 'Fechado', cls: 'border-violet-500/40 bg-violet-500/15 text-violet-300' },
};

const NEXT_STATUS: Record<ContactStatus, ContactStatus> = {
  novo: 'contatado',
  contatado: 'respondeu',
  respondeu: 'fechado',
  fechado: 'novo',
};

export function ProspeccaoPage({ onNavigate }: ProspeccaoPageProps) {
  const [selectedLeadId, setSelectedLeadId] = useState<string>('jp-b1');
  const [niche, setNiche] = useState<NicheKey>('buffet');
  const [nome, setNome] = useState('O Porto | Casa de eventos');
  const [bairro, setBairro] = useState('Jardim Oceania');
  const [cidade, setCidade] = useState('João Pessoa - PB');
  const [nota, setNota] = useState('4.6');
  const [aval, setAval] = useState('577');
  const [tel, setTel] = useState('83996700051');

  const [filterNiche, setFilterNiche] = useState<NicheKey | 'all'>('all');
  const [filterCity, setFilterCity] = useState<'all' | 'João Pessoa - PB' | 'Campina Grande - PB' | 'Cabedelo - PB'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'novo' | 'contatado'>('all');
  const [messageMode, setMessageMode] = useState<MessageMode>('inicial');
  const [copiedField, setCopiedField] = useState<'link' | 'msg' | null>(null);

  const [statusMap, setStatusMap] = useState<Record<string, ContactStatus>>(() => {
    const initial: Record<string, ContactStatus> = {};
    for (const l of ALL_LEADS) initial[l.id] = l.defaultStatus;
    try {
      const raw = window.localStorage.getItem(STATUS_STORAGE_KEY);
      if (raw) {
        return { ...initial, ...(JSON.parse(raw) as Record<string, ContactStatus>) };
      }
    } catch {
      // ignore
    }
    return initial;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(statusMap));
    } catch {
      // ignore
    }
  }, [statusMap]);

  const meta = NICHE_META[niche];

  const queryObj = useMemo(
    () => ({
      nome: nome.trim(),
      bairro: bairro.trim(),
      cidade: cidade.trim(),
      nota: nota.trim(),
      aval: aval.trim(),
      tel: sanitizeDigits(tel),
    }),
    [nome, bairro, cidade, nota, aval, tel],
  );

  const generatedUrl = useMemo(() => {
    const base =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://albertosilv.github.io/';
    const qs = new URLSearchParams(
      Object.entries(queryObj).filter(([, v]) => v !== ''),
    ).toString();
    return `${base}#${meta.route}?${qs}`;
  }, [meta.route, queryObj]);

  const approachMessage = useMemo(() => {
    const origem = cidade.includes('Campina') ? 'aqui de Campina Grande' : 'aqui da Paraíba';
    const targetName = nome || '[Empresa]';
    if (messageMode === 'followup3') {
      return `Olá, pessoal da ${targetName}! Tudo bem?\n\nPassando rapidinho para saber se conseguiram abrir a prévia que montei para vocês:\n${generatedUrl}\n\nSe preferirem, posso mandar um áudio de 1 minuto explicando como adaptamos com as informações reais da ${targetName} e colocamos no ar.`;
    }
    if (messageMode === 'followup7') {
      return `Olá, pessoal da ${targetName}! Vou fazer uma limpeza nas prévias de demonstração essa semana, mas deixei o link de vocês salvo aqui caso queiram dar uma olhada:\n${generatedUrl}\n\nSe não for o momento agora, sem problema nenhum — fico à disposição quando precisarem!`;
    }
    return `Olá, pessoal da ${targetName}, tudo bem? Sou José Alberto, desenvolvedor ${origem}.\n\nVi o perfil de vocês no Google Maps (${nota} estrelas com ${aval} avaliações — parabéns pelo trabalho!) e notei que vocês ainda não têm um site próprio.\n\nMontei uma prévia rápida de como ficaria um site profissional para a ${targetName}, ${meta.hook}:\n${generatedUrl}\n\nSe curtirem a ideia, posso adaptar com as fotos reais de vocês e colocar no ar em poucos dias. Posso te explicar como funciona?`;
  }, [nome, cidade, nota, aval, meta.hook, generatedUrl, messageMode]);

  function copyText(text: string, type: 'link' | 'msg') {
    navigator.clipboard?.writeText(text);
    setCopiedField(type);
    setTimeout(() => setCopiedField(null), 2000);
  }

  function loadLead(lead: LeadPreset) {
    setSelectedLeadId(lead.id);
    setNiche(lead.niche);
    setNome(lead.nome);
    setBairro(lead.bairro);
    setCidade(lead.cidade);
    setNota(lead.nota);
    setAval(lead.aval);
    setTel(lead.tel);
    const st = statusMap[lead.id] ?? lead.defaultStatus;
    setMessageMode(st === 'novo' ? 'inicial' : 'followup3');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function markContacted(id: string) {
    setStatusMap((prev) => ({
      ...prev,
      [id]: prev[id] === 'novo' ? 'contatado' : prev[id],
    }));
  }

  function cycleStatus(id: string) {
    setStatusMap((prev) => ({
      ...prev,
      [id]: NEXT_STATUS[prev[id] ?? 'novo'],
    }));
  }

  const counters = useMemo(() => {
    let novos = 0;
    let contatados = 0;
    for (const l of ALL_LEADS) {
      const st = statusMap[l.id] ?? l.defaultStatus;
      if (st === 'novo') novos++;
      else contatados++;
    }
    return { novos, contatados };
  }, [statusMap]);

  const visibleLeads = useMemo(() => {
    return ALL_LEADS.filter((l) => {
      if (filterNiche !== 'all' && l.niche !== filterNiche) return false;
      if (filterCity !== 'all' && l.cidade !== filterCity) return false;
      const st = statusMap[l.id] ?? l.defaultStatus;
      if (filterStatus === 'novo' && st !== 'novo') return false;
      if (filterStatus === 'contatado' && st === 'novo') return false;
      return true;
    });
  }, [filterNiche, filterCity, filterStatus, statusMap]);

  const currentStatus = statusMap[selectedLeadId] ?? 'novo';

  return (
    <div className="animate-page-enter py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <SectionHeading
          index="LAB"
          title="Gerador de Prévias & Prospecção"
          subtitle="Ferramenta interna com controle automático de quem já foi contatado (salvo no navegador)."
        />

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Form */}
          <SpotlightCard className="space-y-4 p-5 sm:p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                Template / Nicho
              </span>
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_META[currentStatus].cls}`}>
                {STATUS_META[currentStatus].label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(NICHE_META) as NicheKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setNiche(key)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    niche === key
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {NICHE_META[key].label}
                </button>
              ))}
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                Nome da Empresa
              </label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Bairro
                </label>
                <input
                  type="text"
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Telefone / WhatsApp
                </label>
                <input
                  type="text"
                  value={tel}
                  onChange={(e) => setTel(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Nota Google
                </label>
                <input
                  type="text"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Avaliações
                </label>
                <input
                  type="text"
                  value={aval}
                  onChange={(e) => setAval(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
                  Cidade
                </label>
                <input
                  type="text"
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
          </SpotlightCard>

          {/* Output */}
          <SpotlightCard className="flex flex-col justify-between space-y-4 p-5 sm:p-6 lg:col-span-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Link Personalizado
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(generatedUrl, 'link')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    {copiedField === 'link' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar link</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="mt-1.5 break-all rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono-tech text-[11px] text-[var(--text-muted)]">
                  {generatedUrl}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        ['inicial', '1ª Abordagem'],
                        ['followup3', 'Follow-up Dia 3'],
                        ['followup7', 'Follow-up Dia 7'],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setMessageMode(mode)}
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                          messageMode === mode
                            ? 'bg-[var(--accent)] text-white'
                            : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(approachMessage, 'msg')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
                  >
                    {copiedField === 'msg' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar texto</span>
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={8}
                  value={approachMessage}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-[var(--text)] outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate(meta.route, queryObj)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-hover)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Abrir Prévia</span>
              </button>
              {niche === 'restaurante' && (
                <button
                  type="button"
                  onClick={() => onNavigate('/demo/app-delivery', queryObj)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-2.5 text-xs font-semibold text-orange-300 transition hover:bg-orange-500/20"
                >
                  <span>App Delivery</span>
                </button>
              )}
              <a
                href={buildWhatsAppUrl(tel, approachMessage)}
                target="_blank"
                rel="noreferrer"
                onClick={() => markContacted(selectedLeadId)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Enviar no WhatsApp</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </SpotlightCard>
        </div>

        {/* Leads List with Contact Tracking */}
        <div className="mt-12 border-t border-[var(--border)] pt-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text)]">
                Leads Paraíba ({ALL_LEADS.length}) ·{' '}
                <span className="text-sky-400">{counters.novos} novos</span> ·{' '}
                <span className="text-emerald-400">{counters.contatados} já contatados</span>
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Ao enviar no WhatsApp o lead é marcado automaticamente como <strong>✓ Já contatado</strong>. Clique na tag de status para alternar manualmente.
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {(
              [
                ['all', `Todas Cidades (${ALL_LEADS.length})`],
                ['João Pessoa - PB', `João Pessoa (${ALL_LEADS.filter((l) => l.cidade === 'João Pessoa - PB').length})`],
                ['Campina Grande - PB', `Campina Grande (${ALL_LEADS.filter((l) => l.cidade === 'Campina Grande - PB').length})`],
                ['Cabedelo - PB', `Cabedelo (${ALL_LEADS.filter((l) => l.cidade === 'Cabedelo - PB').length})`],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFilterCity(val)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterCity === val
                    ? 'bg-[var(--text)] text-[var(--bg)]'
                    : 'border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            ))}

            <span className="mx-1 text-[var(--border-strong)]">|</span>

            {(
              [
                ['all', 'Todos Status'],
                ['novo', 'Só Não Contatados'],
                ['contatado', 'Já Contatados'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFilterStatus(val)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterStatus === val
                    ? 'bg-emerald-600 text-white'
                    : 'border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            ))}

            <span className="mx-1 text-[var(--border-strong)]">|</span>

            {(
              [
                ['all', 'Todos Nichos'],
                ['juridico', 'Advocacia/Contab.'],
                ['imobiliaria', 'Imobiliárias'],
                ['restaurante', 'Restaurantes'],
                ['buffet', 'Buffets'],
                ['odonto', 'Odonto'],
                ['vet', 'Vet'],
                ['barbearia', 'Barbearias'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilterNiche(id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  filterNiche === id
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibleLeads.map((lead) => {
              const st = statusMap[lead.id] ?? lead.defaultStatus;
              const isSelected = selectedLeadId === lead.id;
              return (
                <div
                  key={lead.id}
                  onClick={() => loadLead(lead)}
                  className={`cursor-pointer rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : st !== 'novo'
                        ? 'border-emerald-500/25 bg-[var(--surface)] opacity-85 hover:opacity-100'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[var(--accent)]">
                      {NICHE_META[lead.niche].label}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cycleStatus(lead.id);
                      }}
                      title="Clique para alterar status"
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition hover:brightness-110 ${STATUS_META[st].cls}`}
                    >
                      {st !== 'novo' && <CheckCircle2 className="h-3 w-3" />}
                      <span>{STATUS_META[st].label}</span>
                    </button>
                  </div>

                  <div className="mt-2.5 text-sm font-semibold text-[var(--text)]">{lead.nome}</div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span className="truncate">
                      {lead.bairro} · {lead.cidade.replace(' - PB', '')}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-amber-400">
                      <Star className="h-3 w-3 fill-amber-400" />
                      {lead.nota} ({lead.aval})
                    </span>
                  </div>
                  <div className="mt-1 font-mono-tech text-[10px] text-[var(--text-subtle)]">
                    {lead.tel} · {lead.situacao}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
