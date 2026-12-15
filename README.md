# Inventário Tijuca — Aplicativo móvel

Aplicativo multiplataforma para consultar e operar o inventário de ativos de TI da Tijuca. Desenvolvido com Expo SDK 58, React Native, TypeScript e Expo Router.

## Funcionalidades

- Login, criação de conta e restauração de sessão; tokens são armazenados com Expo SecureStore.
- Consulta de ativos, detalhes, categorias e imagens.
- Cadastro, edição e desativação de ativos, com suporte a anexar fotos.
- Registro e consulta de movimentações.
- Abertura e acompanhamento de ordens de serviço.

Novas contas recebem perfil de visualização. As permissões podem ser alteradas por um administrador. A recuperação de senha ainda não está disponível no aplicativo.

## Pré-requisitos

- Node.js e npm.
- Backend do inventário acessível pela rede do dispositivo ou emulador.
- Expo Go ou ambiente de desenvolvimento compatível com Expo para executar o aplicativo.

## Configuração

Defina `EXPO_PUBLIC_URL` com a URL base da API. Crie um arquivo `.env` na raiz do projeto:

```env
EXPO_PUBLIC_URL=http://localhost:3000
```

Em um dispositivo físico ou emulador, substitua `localhost` pelo endereço IP ou hostname do computador que executa o backend, acessível pela rede usada pelo dispositivo.

## Instalação e execução

Na raiz do projeto:

```bash
npm install
npx expo start
```

No terminal do Expo, escolha o destino ou execute diretamente:

```bash
npm run android
npm run ios
npm run web
```

## Verificações

```bash
npm run lint
npx tsc --noEmit
```

As telas e rotas ficam em `src/app/`; componentes, serviços e contextos compartilhados ficam nas pastas correspondentes dentro de `src/`.
