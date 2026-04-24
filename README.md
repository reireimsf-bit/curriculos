# Resume Generator

Uma aplicação web fullstack para geração de currículos em PDF com alta fidelidade tipográfica, utilizando frontend moderno e backend em Node.js.

## 🚀 Pré-requisitos

- Node.js 18+ instalado
- NPM (incluso no Node.js)

## 📦 Instalação

1. Clone ou baixe este repositório.
2. Navegue até o diretório do projeto:
   ```bash
   cd resume-generator
   ```
3. Instale as dependências:
   ```bash
   npm install
   ```
   *Nota: O Puppeteer fará o download do Chromium, o que pode levar alguns minutos dependendo da sua conexão.*
4. Copie o arquivo de ambiente (opcional, mas recomendado):
   ```bash
   cp .env.example .env
   ```

## ⚙️ Executando a aplicação

Inicie o servidor Node.js:
```bash
npm start
```
Acesse a aplicação no seu navegador: `http://localhost:3000`

## 🛠️ Tecnologias Utilizadas

- **Frontend**: HTML5, CSS3 (Vanilla com variáveis CSS e Grid/Flexbox), JavaScript Vanilla (SPA architecture, fetch API, live preview).
- **Backend**: Node.js, Express.js.
- **Validação**: express-validator.
- **Geração de PDF**: Puppeteer (renderização server-side headless).
- **Armazenamento**: Persistência baseada em arquivos JSON (`fs/promises`).

## 📚 Endpoints da API REST

A API responde no prefixo `/api/resumes`.

### `GET /api/resumes`
Lista todos os currículos salvos.
- **Resposta Sucesso (200)**: Array de objetos de currículos.

### `GET /api/resumes/:id`
Retorna os dados de um currículo específico pelo ID.
- **Resposta Sucesso (200)**: Objeto do currículo.
- **Resposta Erro (404)**: `{"error": "Resume not found"}`

### `POST /api/resumes`
Cria e salva um novo currículo.
- **Body Request**:
  ```json
  {
    "name": "João da Silva",
    "email": "joao@example.com",
    "phone": "(11) 99999-9999",
    "location": "São Paulo / SP",
    "linkedin": "linkedin.com/in/joaosilva",
    "objective": "Desenvolvedor de Software...",
    "education": [...],
    "experience": [...],
    "skills": ["JavaScript", "Node.js"]
  }
  ```
- **Resposta Sucesso (201)**: Objeto do currículo criado com UUID e timestamps.

### `PUT /api/resumes/:id`
Atualiza os dados de um currículo existente.
- **Body Request**: Igual ao POST.
- **Resposta Sucesso (200)**: Objeto do currículo atualizado.

### `DELETE /api/resumes/:id`
Remove um currículo do armazenamento.
- **Resposta Sucesso (200)**: `{"message": "Resume deleted successfully"}`

### `GET /api/resumes/:id/pdf`
Gera e retorna o PDF do currículo.
- **Funcionamento**: 
  1. O serviço `pdfService` carrega o HTML de `templates/resume.html`.
  2. Injerta os dados do JSON no template através de substituições estruturadas.
  3. Lança uma instância headless do Chromium via Puppeteer.
  4. Renderiza a página em background com `printBackground: true`.
  5. Exporta para PDF em formato A4 e entrega como download.
- **Resposta Sucesso (200)**: Arquivo `.pdf` para download.
