# CakeWave

Instrumento virtual desenvolvido com HTML, CSS e JavaScript nativo.

## Estado desta versão

- Teclado visual completo de 88 notas (A0–C8).
- 52 teclas brancas e 36 pretas, geradas por MIDI.
- Entrada pelo mouse e pelo teclado físico do computador.
- Mapeamento cromático A–W–S–E–D–F–T–G–Y–H–U–J–K.
- Z/X alteram a oitava; Espaço aciona sustain.
- Polifonia com vozes independentes.
- Controles de volume, velocity, afinação, envelope ADSR (attack, decay, sustain e release) e reverb.
- Pedais de sustain, soft e sostenuto.
- Timbres experimentais de piano, guitarra elétrica, violão e baixo.

## Sobre os timbres

Esta versão gera som em tempo real usando Web Audio API. O piano usa síntese harmônica e as guitarras/baixo usam uma aproximação de corda dedilhada baseada em Karplus–Strong. Esses timbres são protótipos de síntese, não gravações de instrumentos reais. A arquitetura poderá receber bibliotecas de samples licenciadas em uma etapa posterior.

## Executar

Use um servidor HTTP local:

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000.

O navegador exige uma interação do usuário antes de liberar o áudio.

## Estrutura

- `src/audio/audio-engine.js`: contexto, síntese, vozes, efeitos e pedais.
- `src/instruments/instrument-engine.js`: roteamento do instrumento ativo.
- `src/midi/keyboard-input.js`: teclado físico e controles de oitava.
- `src/piano/piano-keyboard.js`: renderização e interação das 88 teclas.
- `src/main.js`: integração da interface.
- `styles/main.css`: layout e identidade visual.

## Limitações conhecidas

- Ainda não há biblioteca de samples reais.
- Velocity altera a amplitude, mas ainda não seleciona camadas de gravação.
- A entrada MIDI externa via Web MIDI API não está incluída.
- O pedal soft atua sobre amplitude e filtro, não reproduz o mecanismo físico de um piano acústico.
- O sostenuto captura as vozes que estavam ativas quando o pedal foi acionado.
