<h1 align="center">❤️ Spotify do Amor </h1>

<p align="center">
Um projeto web interativo e customizável desenvolvido para casais. Inspirado no formato "Spotify Wrapped" e stories de redes sociais, a aplicação permite criar uma homenagem única e inesquecível com música, fotos, mapa estelar (skyview), roleta interativa e uma contagem de tempo juntos.</p>

## 🔗 Link para acesso
[Acessar projeto](https://modernhost.com.br/spotifydoamor) (Melhor experiência no mobile)

## 🚀 Funcionalidades

- **Contador de Tempo Dinâmico:** Calcula e exibe o tempo exato de relacionamento (anos, meses, dias, horas, minutos e segundos).
- **Player de Música Customizado:** Reproduz a "música do casal" e possui controles de áudio funcionais.
- **Experiência "Stories":** Formato de navegação com barra de progresso no topo, dividindo as homenagens em diversas seções:
  - Horas totais juntos
  - Estações do ano e fases da lua com base na data
  - Roleta animada com "motivos para amar"
  - Mapa Estelar (Skyview) mostrando como estava o céu em uma data especial
  - Álbum de fotos exclusivo do casal
- **Painel Administrativo Privado:** Uma área restrita (`admin.php`) que permite customizar de forma fácil todos os conteúdos da página (nomes, datas, cores, músicas e fotos), gerando conversão automatizada de imagens para WebP visando performance.
- **Progressive Web App (PWA):** O projeto pode ser "instalado" no smartphone do usuário, ganhando um ícone na tela inicial e operando sem a barra de endereços do navegador (`manifest.json` e `sw.js`).

## 🛠️ Tecnologias Utilizadas

- **Frontend:** HTML5, CSS3, JavaScript.
- **Animações e Bibliotecas:** Lottie Web (para vetores animados) e AOS (Animate On Scroll).
- **Backend:** PHP (responsável pela lógica do painel de controle e conversão de mídias).
- **Armazenamento:** JSON (`data.json`) - eliminando a necessidade de banco de dados complexos para facilitar a hospedagem flexível.

## 🖥 Preview do projeto

- Mobile
  
  <img src="/assets/img/print1.png" alt="Versão Mobile" width="300"/>
  <img src="/assets/img/print2.png" alt="Versão Mobile" width="300"/>

## ⚙️ Como Executar o Projeto

1. Clone este repositório:
```bash
git clone https://github.com/andrefsantana/spotifydoamor.git
```
2. Mova os arquivos para o diretório público de um servidor web com suporte a **PHP** (como Apache via XAMPP, WAMP ou Nginx).
3. Certifique-se de que a extensão `GD` do PHP está habilitada para o correto upload e conversão automática de imagens (.webp).
4. Acesse o projeto pelo navegador: `http://localhost/spotifydoamor/` (ou a URL do seu servidor).
5. Para customizar os dados, acesse o painel de administração em: `http://localhost/spotifydoamor/admin.php`
   - *Nota: Na sua primeira execução ou deploy, certifique-se de atualizar o hash da senha no arquivo `admin.php` se desejar alterar o acesso padrão (Linha 7).*

💡 Importante: Não é permitido utilizar para fins comerciais.

## 📂 Visão Geral dos Arquivos

- `index.html`: Tela de boas-vindas e introdução ao "presente".
- `nossoapp.html`: Arquivo principal contendo a estrutura da homenagem, o player e os stories.
- `admin.php`: Painel de controle para gerenciar os dados do projeto.
- `get_data.php`: Endpoint utilitário para fornecer partes iniciais de dados via fetch.
- `data.json`: Arquivo gerado pelo painel para armazenar configurações, datas e caminhos.
- `sw.js` & `manifest.json`: Arquivos vitais do PWA (Service Worker e Manifest).

---
Desenvolvido com ❤️ por [André Santana](https://github.com/andrefsantana)
