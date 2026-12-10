# CakeWave
## Dossiê Técnico de Desenvolvimento

**Versão:** 0.1  
**Módulo:** Piano virtual + Piano Roll  
**Stack:** HTML5, CSS3 e JavaScript ES Modules

---

## 1. Objetivo

A primeira versão do CakeWave será um ambiente de composição focado exclusivamente em piano. O usuário deverá conseguir tocar notas ao vivo, criar sequências no Piano Roll, editar essas notas e reproduzir a composição.

Não fazem parte desta etapa: Playlist, Channel Rack, Mixer, bateria, outros instrumentos ou efeitos avançados.

## 2. Escopo funcional

### Piano virtual
- Teclado visual de 88 teclas, com 52 brancas e 36 pretas.
- Reprodução por mouse e teclado físico.
- Feedback visual das teclas pressionadas.
- Suporte a acordes e notas simultâneas.
- Controle de velocity e volume.
- Liberação correta das notas ao soltar as teclas.
- Sustentação de notas como evolução do instrumento.

### Piano Roll
- Grade com altura musical no eixo vertical e tempo no horizontal.
- Inserir, selecionar, mover, redimensionar e excluir notas.
- Seleção individual e múltipla.
- Snap/quantização configurável: 1/4, 1/8, 1/16 e 1/32.
- Zoom horizontal e vertical.
- Nomes das notas, divisões de compassos e indicador de reprodução.

### Transporte
- Play, Stop e retorno ao início.
- BPM configurável.
- Compasso inicial 4/4.
- Reprodução sincronizada com as posições do Piano Roll.

## 3. Arquitetura

Separar responsabilidades em três domínios:

1. **Interface:** renderização e interação.
2. **Motor de áudio:** criação, reprodução e encerramento das vozes.
3. **Modelo musical:** notas, sequências, ticks e quantização.

### Estrutura de diretórios proposta

```text
CakeWave/
├── index.html
├── README.md
├── assets/
│   └── piano/
│       └── samples/
├── src/
│   ├── main.js
│   ├── audio/
│   │   ├── audio-engine.js
│   │   ├── voice-manager.js
│   │   ├── sample-loader.js
│   │   └── transport.js
│   ├── instruments/
│   │   └── piano/
│   │       ├── piano.js
│   │       ├── piano-voice.js
│   │       ├── piano-sampler.js
│   │       └── piano-settings.js
│   ├── piano-roll/
│   │   ├── piano-roll.js
│   │   ├── piano-roll-renderer.js
│   │   ├── note-editor.js
│   │   ├── note-manager.js
│   │   ├── grid.js
│   │   └── piano-roll-input.js
│   ├── music/
│   │   ├── note.js
│   │   ├── sequence.js
│   │   ├── midi-time.js
│   │   └── quantization.js
│   ├── input/
│   │   ├── mouse-input.js
│   │   └── keyboard-input.js
│   └── utils/
│       ├── events.js
│       └── math.js
└── styles/
    ├── main.css
    ├── piano.css
    ├── piano-roll.css
    └── controls.css
```

A estrutura é uma proposta inicial. Criar arquivos conforme forem necessários, evitando módulos vazios ou abstrações prematuras.

## 4. Motor de áudio

Utilizar a **Web Audio API**. O AudioContext deve ser criado ou retomado após uma interação do usuário, respeitando as políticas de autoplay do navegador.

### Fluxo de sinal

```text
Entrada ao vivo ou Scheduler
          |
          v
     Piano Instrument
          |
          v
      Voice Manager
          |
          v
      Sample Player
          |
          v
    Envelope / Gain
          |
          v
     Instrument Bus
          |
          v
      Master Output
          |
          v
 AudioContext.destination
```

### Timbre

O piano deverá utilizar samples de piano com licença compatível com o projeto. Osciladores simples podem servir para testes técnicos, mas não serão considerados o timbre final do instrumento.

O sampler deverá:
- Carregar e armazenar buffers de áudio.
- Mapear amostras para regiões de notas.
- Selecionar a amostra mais adequada à nota solicitada.
- Ajustar a altura quando necessário.
- Aplicar envelope e controle de amplitude.
- Permitir substituir ou ampliar o conjunto de samples sem modificar o Piano Roll.

A primeira versão poderá usar um conjunto reduzido de amostras licenciadas. A qualidade final dependerá da cobertura de notas, camadas de velocity e qualidade dos arquivos.

### Vozes e polifonia

Cada voz deve manter, no mínimo:
- Identificador único.
- Nota MIDI.
- Velocity.
- Estado da voz.
- Instante de início.
- Referências aos nós de áudio utilizados.

A polifonia inicial será configurável, com limite padrão de 32 vozes. Ao atingir o limite, aplicar política previsível de reaproveitamento ou encerramento de vozes antigas. Limpar referências e recursos após o término.

### Envelope

Preparar controles ADSR:
- **Attack:** tempo de subida.
- **Decay:** transição após o pico.
- **Sustain:** nível mantido enquanto a nota está pressionada.
- **Release:** tempo de desaparecimento após note-off.

Os parâmetros devem ser configuráveis, sem exigir uma interface avançada nesta etapa.

### Frequência MIDI

A relação de referência entre número MIDI e frequência é:

`f(n) = 440 × 2^((n - 69) / 12)`

Onde 69 corresponde a A4, com frequência de referência de 440 Hz. Essa fórmula é útil para mapeamento e testes, mas o timbre final será produzido pelo sampler.

## 5. Piano virtual

O teclado visual terá 88 teclas, de A0 a C8, com 52 teclas brancas e 36 pretas.

Interações:
- Pointer down inicia a nota.
- Pointer up encerra a nota.
- Tratar pointer cancel e saída da área para evitar notas presas.
- Permitir notas simultâneas.
- Refletir visualmente as notas ativas.

O teclado físico terá mapeamento configurável. Tratar keydown e keyup, ignorar repetições indevidas e impedir que uma tecla gere múltiplas vozes acidentais. O mouse continuará disponível como alternativa.

## 6. Modelo musical e Piano Roll

O modelo interno deve ser independente de pixels, elementos DOM e resolução da tela.

Exemplo de nota:

```javascript
{
  id: "note-001",
  pitch: 60,
  start: 0,
  duration: 480,
  velocity: 100
}
```

- `id`: identificador único.
- `pitch`: número MIDI.
- `start`: posição inicial em ticks.
- `duration`: duração em ticks.
- `velocity`: intensidade MIDI, normalmente entre 1 e 127.

### Grade e edição

A grade converte coordenadas visuais em posição musical. O renderer desenha a grade e as notas; o editor modifica o modelo musical.

Operações:
- Inserir nota na posição clicada.
- Mover nota alterando pitch e start.
- Redimensionar alterando duration.
- Excluir nota.
- Selecionar uma ou várias notas.
- Aplicar Snap ao posicionar ou redimensionar.

O Snap deve alterar a precisão da edição, não reescrever automaticamente a duração de todas as notas existentes.

## 7. Tempo e agendamento

Resolução inicial: **480 ticks por semínima**. Compasso inicial: 4/4.

Duração de uma semínima:

`60 / BPM` segundos.

Duração de um tick:

`(60 / BPM) / 480` segundos.

O transporte converte posições musicais em instantes de áudio. A programação dos eventos deve usar `AudioContext.currentTime` com agendamento antecipado (lookahead scheduler).

Não usar timers visuais, como `setInterval`, como relógio principal do áudio. A interface pode atualizar o cursor de reprodução separadamente.

## 8. Integração entre entradas e sequência

O teclado ao vivo e o Piano Roll devem acionar o mesmo instrumento e o mesmo gerenciamento de vozes.

- **Entrada ao vivo:** mouse ou teclado físico envia note-on e note-off.
- **Sequência:** scheduler lê as notas armazenadas e agenda note-on e note-off nos instantes correspondentes.

O Piano Roll não deve produzir áudio diretamente. Ele representa e edita eventos musicais; o instrumento é responsável pelo som.

## 9. Interface e identidade visual

A interface inicial terá somente:
1. Barra superior com CakeWave e transporte.
2. Piano Roll como área principal.
3. Teclado virtual abaixo da grade.

Paleta:
- Amarelo: `#F2CB45`
- Branco: `#E7E7ED`
- Roxo: `#8D43D6`
- Fundo: `#0B0D14`
- Superfícies: `#191D29`
- Linhas: `#292D3A`

Diretrizes: minimalismo, contraste legível, espaçamento consistente, controles objetivos e prioridade para a área de composição. Não adicionar painéis de funcionalidades futuras nesta etapa.

## 10. Persistência

Na primeira etapa, a composição pode permanecer em memória. Depois que a edição estiver estável, implementar:
- Salvar projeto em JSON.
- Carregar projeto em JSON.
- Preservar BPM, compasso, notas, duração e velocity.
- Validar os dados carregados.

O formato de projeto deve ser independente da interface. Exportação MIDI fica para uma etapa futura.

## 11. Desempenho e compatibilidade

- JavaScript nativo e ES Modules.
- Evitar frameworks e dependências pesadas sem necessidade.
- Carregar samples sob demanda quando apropriado.
- Reutilizar recursos de áudio e liberar vozes encerradas.
- Separar atualização visual do agendamento de áudio.
- Manter a interface responsiva durante a reprodução.
- Suportar navegadores modernos com Web Audio API.

Web MIDI não é requisito inicial. O teclado do computador e o mouse devem funcionar sem dispositivos externos.

## 12. Etapas de implementação

### Etapa 1 — Motor de áudio
AudioContext, carregamento de um sample, note-on, note-off e polifonia básica.

**Aceite:** tocar notas individuais e acordes sem travamentos ou vozes presas.

### Etapa 2 — Piano visual
Teclado de 88 teclas, mouse, feedback visual e mapeamento do teclado físico.

**Aceite:** tocar o instrumento pelas duas formas de entrada.

### Etapa 3 — Piano Roll
Grade, inserção, seleção, movimento, redimensionamento, exclusão e quantização.

**Aceite:** criar e editar uma sequência sem alterar dados manualmente no código.

### Etapa 4 — Reprodução da sequência
Transporte, BPM, scheduler, conversão de ticks e cursor de reprodução.

**Aceite:** a sequência toca no tempo correto usando o mesmo instrumento do piano virtual.

### Etapa 5 — Persistência
Salvar e carregar projetos JSON com validação.

**Aceite:** reabrir um projeto e recuperar sua composição.

## 13. Critérios gerais de qualidade

O primeiro módulo será considerado funcional quando:
- O piano reproduzir samples licenciados.
- Notas simultâneas forem reproduzidas corretamente.
- Teclado físico e virtual funcionarem.
- O Piano Roll permitir criar e editar notas.
- A reprodução respeitar BPM e posição musical.
- Nenhuma nota permanecer presa após sua liberação.
- A interface continuar responsiva.
- Os módulos forem separados e testáveis.

## 14. Regras de desenvolvimento

1. Implementar uma etapa por vez.
2. Não concentrar o projeto em um único arquivo.
3. Não misturar renderização com lógica de áudio.
4. Não usar pixels como unidade de tempo musical.
5. Não duplicar o mecanismo de reprodução entre teclado e Piano Roll.
6. Não adicionar dependências sem justificativa técnica.
7. Testar cada módulo antes de integrá-lo.
8. Preservar código funcional e verificar dependências antes de substituições.
9. Criar abstrações somente quando houver necessidade concreta.
10. Registrar decisões técnicas relevantes.

## 15. Resultado esperado

Ao final da versão 0.1, o CakeWave será um ambiente independente de composição para piano: o usuário poderá tocar notas, construir melodias e acordes, editar sua composição e reproduzi-la com o instrumento virtual.

**Prioridade: qualidade e confiabilidade do piano e do Piano Roll, não quantidade de funcionalidades.**
