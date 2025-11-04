# 💬 WhatsApp Chat Dashboard - Evolution API

Um dashboard moderno e responsivo para gerenciar conversas do WhatsApp através da Evolution API.

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Configuração](#configuração)
- [Deploy no Replit](#deploy-no-replit)
- [Uso](#uso)
- [Estrutura do Projeto](#estrutura-do-projeto)

## 🎯 Sobre o Projeto

Este projeto é um dashboard completo para gerenciar conversas do WhatsApp usando a Evolution API. Ele permite visualizar conversas, enviar mensagens e monitorar o status da conexão em tempo real.

### Principais Características:

- ✅ Interface moderna e responsiva
- ✅ Integração completa com Evolution API
- ✅ Visualização de conversas em tempo real
- ✅ Envio de mensagens
- ✅ Monitoramento de status de conexão
- ✅ Modo mock para testes sem API
- ✅ Design system com tema claro/escuro
- ✅ Armazenamento local de configurações

## 🚀 Funcionalidades

### 1. **Gerenciamento de Conversas**
- Lista todas as conversas do WhatsApp
- Busca e filtro de conversas
- Visualização de mensagens em formato de chat
- Indicadores de status (lida, enviada, recebida)

### 2. **Envio de Mensagens**
- Envio de mensagens de texto
- Verificação automática de conexão antes do envio
- Feedback visual de sucesso/erro
- Prevenção de envio quando desconectado

### 3. **Status de Conexão**
- Monitoramento em tempo real do WhatsApp
- Indicador visual no header (verde = conectado, vermelho = desconectado)
- Verificação manual de conexão
- Alertas quando o WhatsApp está desconectado

### 4. **Configurações**
- Página dedicada para configurar credenciais
- Teste de conexão antes de salvar
- Validação de URL e campos obrigatórios
- Armazenamento seguro local

### 5. **Modo Mock**
- Dados de demonstração para testes
- Funciona sem necessidade de API
- Perfeito para desenvolvimento e apresentações

## 🛠 Tecnologias

### Frontend
- **React 18** - Biblioteca UI
- **TypeScript** - Tipagem estática
- **Vite** - Build tool moderna e rápida
- **Tailwind CSS** - Framework CSS utility-first
- **Shadcn/ui** - Componentes UI de alta qualidade
- **React Router** - Navegação entre páginas
- **Sonner** - Notificações toast elegantes
- **Lucide React** - Ícones modernos

### Backend (Lovable Cloud)
- **Supabase** - Backend as a Service
- **Edge Functions** - Funções serverless para proxy de API

### Integração
- **Evolution API** - API para WhatsApp Business

## 🏗 Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐  │
│  │   Index    │  │  Settings  │  │   Components         │  │
│  │   Page     │  │    Page    │  │   - ChatArea         │  │
│  │            │  │            │  │   - ConversationList │  │
│  │            │  │            │  │   - MessageBubble    │  │
│  └────────────┘  └────────────┘  └──────────────────────┘  │
│         │              │                     │               │
│         └──────────────┴─────────────────────┘               │
│                        │                                     │
│              ┌─────────▼──────────┐                         │
│              │   evolutionApi.ts  │                         │
│              │   (API Client)     │                         │
│              └─────────┬──────────┘                         │
└────────────────────────┼──────────────────────────────────┘
                         │
                         │ HTTPS
                         │
         ┌───────────────▼────────────────┐
         │   Supabase Edge Functions      │
         │   (Proxy para Evolution API)   │
         │                                 │
         │   - evolution-proxy             │
         │   - evolution-fetch-chats       │
         │   - evolution-fetch-messages    │
         │   - evolution-send-message      │
         └───────────────┬─────────────────┘
                         │
                         │ HTTP/HTTPS
                         │
         ┌───────────────▼────────────────┐
         │      Evolution API Server       │
         │                                 │
         │   - Gerencia instâncias        │
         │   - Conecta com WhatsApp       │
         │   - Envia/Recebe mensagens     │
         └─────────────────────────────────┘
```

### Fluxo de Dados

1. **Usuário configura credenciais** → Armazenadas no localStorage
2. **Frontend faz requisição** → Edge Function (proxy)
3. **Edge Function** → Evolution API Server
4. **Resposta volta** → Edge Function → Frontend
5. **Frontend atualiza UI** → Usuário vê resultado

### Por que usar Edge Functions como Proxy?

- ✅ **Segurança**: Evita expor credenciais no frontend
- ✅ **CORS**: Resolve problemas de Mixed Content (HTTPS → HTTP)
- ✅ **Flexibilidade**: Permite adicionar lógica intermediária
- ✅ **Logs**: Facilita debug e monitoramento

## ⚙️ Configuração

### Pré-requisitos

1. **Evolution API Server** rodando
2. **Credenciais da Evolution API**:
   - URL da API (ex: `http://seu-servidor:8080`)
   - API Key (chave GLOBAL do servidor - `AUTHENTICATION_API_KEY`)
   - Nome da Instância (ex: `nexus intelligence`)

### Passos para Configurar

1. **Acesse a página de Configurações**
   - Clique no ícone de engrenagem no canto superior direito

2. **Preencha os campos obrigatórios**:
   - **URL da API**: Endereço completo do servidor Evolution
   - **API Key**: Chave de autenticação global do servidor
   - **Nome da Instância**: Nome da instância criada no Evolution

3. **Teste a conexão**:
   - Clique em "Testar Conexão"
   - Verifique se a API está acessível
   - Verifique se o WhatsApp está conectado

4. **Salve as configurações**:
   - Clique em "Salvar Configurações"
   - As credenciais serão armazenadas localmente

### Conectar o WhatsApp

Se o teste mostrar "WhatsApp desconectado":

1. Acesse o Evolution API Manager (interface web do servidor)
2. Encontre sua instância
3. Escaneie o QR Code com o WhatsApp
4. Aguarde a conexão ser estabelecida
5. Volte ao dashboard e clique no ícone de atualização

## 🚀 Deploy no Replit

### Opção 1: Import do GitHub

1. **Conecte o projeto ao GitHub** (se ainda não estiver):
   - No Lovable, clique em "GitHub" → "Connect to GitHub"
   - Crie um repositório

2. **Import no Replit**:
   - Acesse [Replit](https://replit.com)
   - Clique em "Create Repl"
   - Escolha "Import from GitHub"
   - Cole a URL do repositório
   - Clique em "Import from GitHub"

### Opção 2: Upload Manual

1. **Baixe o projeto**:
   - No Lovable, vá em Project → Export
   - Baixe o arquivo ZIP

2. **Crie um novo Repl**:
   - Acesse [Replit](https://replit.com)
   - Clique em "Create Repl"
   - Escolha "Node.js" ou "Vite"
   - Nomeie seu projeto

3. **Upload dos arquivos**:
   - Extraia o ZIP
   - Faça upload de todos os arquivos para o Repl

### Configuração no Replit

1. **Instale as dependências**:
```bash
npm install
```

2. **Configure as variáveis de ambiente** (opcional):
   - Clique em "Tools" → "Secrets"
   - Adicione as variáveis do `.env` se necessário
   - Para este projeto, as configurações são feitas via UI

3. **Execute o projeto**:
```bash
npm run dev
```

4. **Acesse a aplicação**:
   - O Replit fornecerá uma URL
   - Abra no navegador
   - Configure suas credenciais na página de Settings

### Troubleshooting no Replit

**Problema: Porta não está acessível**
```bash
# No vite.config.ts, a porta já está configurada para 8080
# Certifique-se de que o Replit está expondo a porta correta
```

**Problema: Módulos não encontrados**
```bash
npm install
npm run dev
```

**Problema: Edge Functions não funcionam**
- Edge Functions são específicas do Lovable Cloud
- No Replit, você pode adaptar para usar diretamente a Evolution API
- Ou manter as chamadas para o Lovable Cloud (se mantiver a conexão)

## 📖 Uso

### 1. Dashboard Principal (`/`)

- **Visualizar conversas**: Clique em qualquer conversa na lista à esquerda
- **Enviar mensagem**: Digite no campo de texto e clique em enviar
- **Verificar conexão**: Clique no ícone de status no header
- **Alternar modo**: Use dados reais ou mock para testes

### 2. Configurações (`/settings`)

- **Configurar API**: Preencha os campos obrigatórios
- **Testar conexão**: Valide antes de salvar
- **Limpar dados**: Remova todas as configurações
- **Ver status**: Verifique se está tudo configurado

### 3. Atalhos e Dicas

- **Enter**: Envia mensagem
- **Ícone verde/vermelho**: Status da conexão WhatsApp
- **Clique no status**: Atualiza verificação de conexão
- **Modo mock**: Use `Alt + M` (não implementado ainda, mas pode ser adicionado)

## 📁 Estrutura do Projeto

```
projeto/
├── src/
│   ├── components/          # Componentes React
│   │   ├── ChatArea.tsx            # Área de chat com mensagens
│   │   ├── ConversationItem.tsx    # Item da lista de conversas
│   │   ├── ConversationList.tsx    # Lista de conversas
│   │   ├── Header.tsx              # Cabeçalho da aplicação
│   │   ├── MessageBubble.tsx       # Bolha de mensagem
│   │   └── ui/                     # Componentes UI (shadcn)
│   │
│   ├── pages/               # Páginas da aplicação
│   │   ├── Index.tsx              # Dashboard principal
│   │   ├── Settings.tsx           # Página de configurações
│   │   └── NotFound.tsx           # Página 404
│   │
│   ├── lib/                 # Utilitários e configurações
│   │   ├── evolutionApi.ts        # Cliente da Evolution API
│   │   ├── config.ts              # Gerenciador de configurações
│   │   ├── storage.ts             # Helpers de localStorage
│   │   ├── mockData.ts            # Dados de demonstração
│   │   ├── dateUtils.ts           # Formatação de datas
│   │   └── utils.ts               # Funções auxiliares
│   │
│   ├── integrations/        # Integrações externas
│   │   └── supabase/
│   │       ├── client.ts          # Cliente Supabase
│   │       └── types.ts           # Tipos TypeScript
│   │
│   ├── App.tsx              # Componente raiz
│   ├── main.tsx             # Entry point
│   └── index.css            # Estilos globais
│
├── supabase/                # Backend (Lovable Cloud)
│   ├── functions/
│   │   ├── evolution-proxy/       # Proxy genérico
│   │   ├── evolution-fetch-chats/ # Buscar conversas
│   │   ├── evolution-fetch-messages/ # Buscar mensagens
│   │   └── evolution-send-message/ # Enviar mensagem
│   │
│   └── config.toml          # Configuração Supabase
│
├── public/                  # Arquivos estáticos
├── package.json             # Dependências
├── vite.config.ts           # Configuração Vite
├── tailwind.config.ts       # Configuração Tailwind
└── tsconfig.json            # Configuração TypeScript
```

### Arquivos Importantes

| Arquivo | Descrição |
|---------|-----------|
| `src/lib/evolutionApi.ts` | Cliente principal para comunicação com Evolution API |
| `src/lib/config.ts` | Gerencia credenciais e testa conexão |
| `src/pages/Index.tsx` | Dashboard principal com lista de conversas |
| `src/pages/Settings.tsx` | Página de configuração de credenciais |
| `src/components/ChatArea.tsx` | Componente de chat com envio de mensagens |
| `supabase/functions/evolution-proxy/` | Edge Function proxy |

## 🔐 Segurança

### Armazenamento de Credenciais

- **localStorage**: Usado para armazenar configurações localmente
- **Não expõe credenciais**: Edge Functions atuam como proxy
- **Validação**: Todas as entradas são validadas antes de salvar

### Recomendações para Produção

1. **Use HTTPS**: Sempre use conexão segura
2. **Edge Functions**: Mantenha o proxy para não expor credenciais
3. **Validação**: Implemente validação de inputs no backend
4. **Rate Limiting**: Adicione limite de requisições
5. **Logs**: Monitore acessos e erros

## 🐛 Debug e Logs

### Console do Navegador

Logs detalhados são exibidos no console:

```javascript
// Conexão
console.log('Testing connection with config:', {...})
console.log('✅ API accessible. WhatsApp state:', state)

// Envio de mensagem
console.log('Sending message:', {...})
console.log('Message sent successfully:', {...})

// Erros
console.error('❌ API KEY INCORRETA')
console.error('Connection test error:', error)
```

### Edge Functions

Acesse os logs no Lovable Cloud:
- Clique em "Backend" → "Edge Functions"
- Selecione a função desejada
- Veja logs em tempo real

## 🤝 Contribuindo

Melhorias e sugestões são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto é open source e está disponível sob a licença MIT.

## 🙏 Agradecimentos

- [Evolution API](https://github.com/EvolutionAPI/evolution-api) - API WhatsApp
- [Lovable](https://lovable.dev) - Plataforma de desenvolvimento
- [Shadcn/ui](https://ui.shadcn.com) - Componentes UI
- [Tailwind CSS](https://tailwindcss.com) - Framework CSS

## 📞 Suporte

Dúvidas ou problemas? 

- 📚 Leia a [documentação completa](./SETUP_REPLIT.md) para deploy
- 🏗 Veja a [arquitetura detalhada](./ARCHITECTURE.md) do projeto
- 💬 Abra uma issue no GitHub

---

**URL do Projeto Lovable**: https://lovable.dev/projects/482573cc-cc8f-4dd6-b966-22b18cc74dfc

Desenvolvido com ❤️ usando [Lovable](https://lovable.dev)
