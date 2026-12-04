export type Locale = "pt" | "fr" | "en";

export const LOCALE_STORAGE_KEY = "voice_to_devis_locale";

export const COPY = {
  pt: {
    brandTag: "CV Boy Records Productions • SaaS",
    title: "Voice to Devis",
    pageTitle: "Voice to Devis — CV Boy Records Productions",
    subtitle: "Painel e fluxo de aprovação e pagamento ligado ao backend em produção.",
    apiLabel: "API configurada:",
    privacy: "Política de Privacidade",
    terms: "Termos e Condições",
    backHome: "← Voltar ao painel",
    updatedAt: "Última atualização: dezembro de 2026 • CV Boy Records Productions",
    privacyTitle: "Política de Privacidade",
    privacyLegalHeading: "1. Enquadramento Legal",
    privacyLegalBody:
      "O tratamento de dados pessoais cumpre o RGPD (Regulamento (UE) 2016/679), a Loi Informatique et Libertés (França), a legislação aplicável em Portugal e o enquadramento de proteção de dados em Cabo Verde quando aplicável, bem como normas de comércio eletrónico e segurança de pagamentos.",
    privacyDataHeading: "2. Dados Tratados e Pagamentos",
    privacyDataBody:
      "Tratamos dados necessários à criação, revisão, aprovação e pagamento de orçamentos (incluindo conteúdos submetidos para orçamento, registos técnicos e dados de transação). Os pagamentos são processados via Stripe sem guardar dados completos de cartão nos nossos servidores.",
    privacyRightsHeading: "3. Direitos dos Titulares",
    privacyRightsBody:
      "Pode solicitar acesso, retificação, apagamento, limitação, portabilidade ou oposição, bem como recorrer à autoridade competente (CNIL em França, CNPD em Cabo Verde ou autoridade nacional aplicável).",
    termsTitle: "Termos e Condições de Utilização",
    termsScopeHeading: "1. Objeto e Utilização",
    termsScopeBody:
      "A plataforma Voice to Devis disponibiliza ferramentas de gestão, aprovação e pagamento de orçamentos. O utilizador compromete-se a fornecer informações exatas e a utilizar o serviço de forma lícita.",
    termsBillingHeading: "2. Orçamentos, Pagamentos e Responsabilidade",
    termsBillingBody:
      "A aprovação de propostas e os pagamentos (incluindo Stripe e webhooks associados) seguem as condições acordadas em cada orçamento. O serviço é disponibilizado com esforços contínuos de estabilidade e segurança.",
  },
  fr: {
    brandTag: "CV Boy Records Productions • SaaS",
    title: "Voice to Devis",
    pageTitle: "Voice to Devis — CV Boy Records Productions",
    subtitle: "Tableau de bord et flux de validation et paiement connecté au backend en production.",
    apiLabel: "API configurée :",
    privacy: "Politique de Confidentialité",
    terms: "Conditions Générales",
    backHome: "← Retour au tableau de bord",
    updatedAt: "Dernière mise à jour : décembre 2026 • CV Boy Records Productions",
    privacyTitle: "Politique de Confidentialité",
    privacyLegalHeading: "1. Cadre Légal",
    privacyLegalBody:
      "Le traitement des données personnelles respecte le RGPD (Règlement (UE) 2016/679), la loi Informatique et Libertés (France), la réglementation applicable au Portugal et le cadre de protection des données au Cap-Vert lorsque pertinent, ainsi que les règles du commerce électronique et de sécurité des paiements.",
    privacyDataHeading: "2. Données Traitées et Paiements",
    privacyDataBody:
      "Nous traitons les données nécessaires à la création, la validation et le paiement des devis (contenus soumis pour devis, journaux techniques et informations de transaction). Les paiements passent par Stripe sans stockage des numéros complets de carte sur nos serveurs.",
    privacyRightsHeading: "3. Droits des Personnes Concernées",
    privacyRightsBody:
      "Vous pouvez demander l'accès, la rectification, l'effacement, la limitation, la portabilité ou vous opposer au traitement, et saisir l'autorité de contrôle compétente (notamment la CNIL en France ou la CNPD au Cap-Vert).",
    termsTitle: "Conditions Générales d'Utilisation",
    termsScopeHeading: "1. Objet et Utilisation",
    termsScopeBody:
      "Voice to Devis met à disposition des outils de gestion, validation et paiement de devis. L'utilisateur s'engage à fournir des informations exactes et à utiliser la plateforme conformément à la loi.",
    termsBillingHeading: "2. Devis, Paiements et Responsabilité",
    termsBillingBody:
      "La validation des devis et les paiements (y compris Stripe et les webhooks associés) suivent les conditions convenues pour chaque prestation, dans le cadre d'une disponibilité continue et sécurisée.",
  },
  en: {
    brandTag: "CV Boy Records Productions • SaaS",
    title: "Voice to Devis",
    pageTitle: "Voice to Devis — CV Boy Records Productions",
    subtitle: "Dashboard and approval/payment workflow connected to the production backend.",
    apiLabel: "Configured API:",
    privacy: "Privacy Policy",
    terms: "Terms & Conditions",
    backHome: "← Back to dashboard",
    updatedAt: "Last updated: December 2026 • CV Boy Records Productions",
    privacyTitle: "Privacy Policy",
    privacyLegalHeading: "1. Legal Framework",
    privacyLegalBody:
      "Personal data processing follows GDPR (Regulation (EU) 2016/679), France's Loi Informatique et Libertés, applicable Portuguese law, and Cabo Verde data protection rules where applicable, alongside e-commerce and payment security standards.",
    privacyDataHeading: "2. Processed Data & Payments",
    privacyDataBody:
      "We process data required to create, review, approve, and pay quotes (including quote inputs, technical logs, and transaction records). Payments are processed through Stripe without storing full card numbers on our servers.",
    privacyRightsHeading: "3. Your Rights",
    privacyRightsBody:
      "You may request access, rectification, erasure, restriction, portability, or object to processing, and contact the relevant supervisory authority (such as CNIL in France or CNPD in Cabo Verde).",
    termsTitle: "Terms & Conditions",
    termsScopeHeading: "1. Scope and Use",
    termsScopeBody:
      "Voice to Devis provides tools for quote management, approval, and payment. Users agree to provide accurate information and use the platform lawfully.",
    termsBillingHeading: "2. Quotes, Payments & Liability",
    termsBillingBody:
      "Quote approvals and payments (including Stripe and related webhooks) follow the terms agreed per quote, provided on a best-effort basis for reliability and security.",
  },
} as const;
