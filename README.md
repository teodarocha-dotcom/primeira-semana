# Rockpsi

Jogo 2D para celular sobre a rotina de um psicólogo recém-formado: CAPS, pacientes online, café na padaria, moto elétrica e rock.

Tem a história de duas semanas e um modo livre, sem final, com estrada aberta para viajar de moto até o mar.

No modo livre, as histórias dos pacientes continuam: novos capítulos, altas e gente nova chegando. Nas sessões, dá para ficar em silêncio ou devolver a pergunta, e certas respostas voltam dias depois, em recados e na própria cidade. Sexta tem show de rock no Porão; sábado e domingo de manhã, feira livre.

Em casa moram a Day, professora de inglês que estuda para concurso, e a Pipoca, que pede passeio de coleira. Na esquina fica o Bar do Tião, um boteco de azulejo, mesa de ferro e cerveja de garrafa (só depois do expediente, e quem bebe não pilota).

Roda direto no navegador, sem instalar nada e sem servidor: é só HTML, JavaScript e desenho em canvas. O progresso fica salvo no aparelho de quem joga.

## Estrutura

- `docs/` é o site inteiro. Qualquer hospedagem de arquivos estáticos serve esta pasta.
  - `index.html`: página, estilos e interface.
  - `gente.js`: personagens e retratos.
  - `mundo.js`: cenários (casa, rua, CAPS, café, padaria, loja de discos, boteco, bar e feira), a Pipoca, moto e trilha do mirante.
  - `conversa.js`: cena das conversas.
  - `vida.js`: efeitos visuais, encontros pela cidade e o mundo reagindo aos vínculos.
  - `estrada.js`: a viagem de moto pela estrada (desvio entre pista e acostamento) e as paradas a pé: café, mirante, eletroposto e praia.
  - `falas.js`: todos os textos e diálogos.
  - `jogo.js`: regras, minijogos, celular e laço principal.
  - `som.js`: trilha sonora de rock e efeitos, gerados na hora.
  - `sw.js` e `manifest.json`: instalar na tela inicial e jogar sem internet.
- `wrangler.jsonc`: configuração opcional, para publicar também na Cloudflare.

Não há etapa de build nem dependências.

## Onde está publicado

O GitHub Pages serve a pasta `docs/` da branch `main`. A cada push, o link é atualizado sozinho:

https://teodarocha-dotcom.github.io/primeira-semana/

## Publicar também na Cloudflare (opcional)

1. No painel da Cloudflare, abra **Workers & Pages** e crie uma aplicação importando este repositório.
2. Deixe o comando de build em branco e mantenha o comando de deploy padrão (`npx wrangler deploy`).

## Testar no computador

```sh
cd docs
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Créditos

Fontes Baloo 2 e Nunito, sob a SIL Open Font License (textos em `docs/fontes/`).
Personagens e pacientes são fictícios. O jogo simplifica a clínica e não ensina a fazer terapia.
