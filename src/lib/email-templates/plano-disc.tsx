import * as React from 'react';
import { Html, Head, Preview, Body, Container, Heading, Text, Button } from '@react-email/components';
import type { TemplateEntry } from './registry';

interface Props { nome?: string; link?: string; validade?: string }
function PlanoDisc({ nome, link, validade }: Props) {
  return <Html lang="pt-BR"><Head /><Preview>Seu plano de ação está disponível para consulta.</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif', color: '#263545' }}>
      <Container style={{ padding: '32px 24px', maxWidth: '560px' }}>
        <Text>CRESCIMENTO DE VERDADE</Text>
        <Heading>Seu plano de ação</Heading>
        <Text>Olá{nome ? `, ${nome}` : ''}.</Text>
        <Text>O profissional responsável disponibilizou seu plano de ação. O acesso abaixo é individual e permite consultar a versão atual aprovada.</Text>
        {link && <Button href={link} style={{ backgroundColor: '#243f50', color: '#ffffff', padding: '14px 22px', borderRadius: '4px' }}>Consultar meu plano</Button>}
        {validade && <Text>Acesso disponível até {validade}.</Text>}
        <Text>Não compartilhe este link. Se precisar de um novo acesso, entre em contato com seu mentor.</Text>
      </Container>
    </Body></Html>;
}
export const template = {
  component: PlanoDisc,
  subject: 'Seu plano de ação — Crescimento de Verdade',
  displayName: 'Plano de ação DISC',
  previewData: { nome: 'Maria', validade: 'a data informada pelo mentor' },
} satisfies TemplateEntry;